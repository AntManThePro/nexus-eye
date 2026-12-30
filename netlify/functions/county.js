/**
 * NEXUS EYE — /api/county (BRIEF v2 OUTAGE row, staged Dec 27, 2026)
 * Lat/lon → US county FIPS via the Census geocoder (keyless). Census sends
 * no CORS header, so this lookup must run server-side; the page never
 * fetches Census direct. Returns only {fips, county, state_fips}; ocean /
 * INTL spots return 200 {fips:null} so the page renders its honest na row.
 * Upstream failure → 502, never a guessed county.
 */
export const config = { path: "/api/county" };

const CACHE_MS = 24 * 60 * 60 * 1000;
const cache = new Map();

function json(status, body, extra) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      "X-Nexus-Eye": "county-brief-v2",
      ...(extra || {}),
    },
  });
}

export default async (req) => {
  const url = new URL(req.url);
  const latRaw = (url.searchParams.get("lat") || "").trim();
  const lonRaw = (url.searchParams.get("lon") || "").trim();
  const lat = Number(latRaw);
  const lon = Number(lonRaw);
  if (
    !latRaw ||
    !lonRaw ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return json(400, { error: "bad coordinates" }, { "Cache-Control": "no-store" });
  }

  const key = lat.toFixed(3) + "," + lon.toFixed(3);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return json(200, hit.body);

  const upstream =
    "https://geocoding.geo.census.gov/geocoder/geographies/coordinates" +
    "?x=" + lon.toFixed(5) +
    "&y=" + lat.toFixed(5) +
    "&benchmark=Public_AR_Current&vintage=Current_Current" +
    "&layers=Counties&format=json";

  let body;
  try {
    const r = await fetch(upstream, {
      headers: { "User-Agent": "NEXUS-Eye/0.5 (county lookup)", Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    const counties =
      j && j.result && j.result.geographies && j.result.geographies.Counties;
    if (Array.isArray(counties) && counties.length && counties[0].GEOID) {
      body = {
        fips: String(counties[0].GEOID),
        county: counties[0].NAME || null,
        state_fips: counties[0].STATE || null,
      };
    } else {
      body = { fips: null };
    }
  } catch (e) {
    return json(
      502,
      { error: "county lookup unavailable" },
      { "Cache-Control": "no-store" }
    );
  }

  cache.set(key, { at: Date.now(), body });
  return json(200, body);
};
