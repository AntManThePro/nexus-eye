# NEXUS EYE v0.5.0

Field-ops planet console by DoubleA (@AntManThePro). A photoreal globe with live public intel — quakes, weather alerts, launches, satellites, aurora, fires, volcanoes, marine buoys, public CCTV snapshots, and a White County, Arkansas safety card (rivers and lake first). Original NEXUS build, from scratch. Not perfect, just real.

**Live:** https://nexus-eye-doublea.netlify.app/

## How to use it

1. Open the live site — the globe loads, feeds start pulling.
2. Drag to spin, pinch or scroll to zoom. Tap a marker for its card.
3. Use the rail on the left to switch layers: QUAKE, ALERTS, LAUNCH, SATS, CCTV, and the rest.
4. Tap a CCTV camera, then SNAPSHOT to see the live frame. Badges tell you straight up if a feed is LIVE, STALE, or OFFLINE — never fake live.

## Layers

- QUAKE · LIVE (USGS) · STALE/OFFLINE honest fallback
- HAZ · LIVE (NASA EONET natural hazards)
- ALERTS · NWS — active alerts from api.weather.gov (no key). LIVE only when the last pull is < 10 min old AND the NWS `updated` time is present, not in the future, and not older than 60 min; only alerts still in effect are listed. A malformed pull (no good rows, or >10% bad rows) keeps last-good as STALE.
- LAUNCH · LL2 — upcoming orbital launches from The Space Devs Launch Library 2 (published schedule, not telemetry).
- SATS · SGP4 — 198 satellites from CelesTrak GP elements, positions computed in the browser with SGP4 (satellite.js 5.0.0, self-hosted in `lib/`, MIT).
- ISS · LIVE · WX · LIVE
- AIR · LIVE when `/api/air` returns a proved, fresh set from community ADS-B (adsb.lol, ODbL 1.0), Texas first of six fixed regions. A failed refresh keeps last-good positions as STALE for up to 5 minutes, then OFFLINE. Nothing is simulated. Contains information from adsb.lol, made available under the ODbL 1.0.
- FIRE · NASA FIRMS MODIS C6.1 24h thermal hotspots via `/api/fire` (off unless the rail or a deep-link turns it on). LIVE after a successful pull; STALE keeps last-good points; OFFLINE draws nothing. Thermal detections, not ground truth.
- VOLC · USGS volcano alert levels and aviation color codes via `/api/volc` (off unless the rail or a deep-link turns it on). LIVE after a successful pull; STALE keeps last-good markers; OFFLINE draws nothing. Smithsonian GVP Holocene dots are dim static context, never labelled LIVE. Official alert levels, not a forecast.
- BUOY · NOAA NDBC latest observations via `/api/buoy` (off unless the rail or a deep-link turns it on). Wind, waves, temperatures, pressure. LIVE needs a pull no more than 50 min old and a median station observation no more than 3 h old; dimmed dots are stations whose own observation is older than 3 h. Missing values stay missing. Not a forecast. Optional `?buoy=tx` or `?buoy=gulf` filter.
- TREND · opening a BUOY card loads that station's last 48 hours of measured history from NDBC realtime2 via `/api/buoyhist?id=`. Sparklines for waves, wind, pressure, and water temp when the station publishes them. Loaded only when a card opens; errors back off and never invent values.
- WHITE CO · White County, Arkansas (Searcy): Little Red River and Greers Ferry Lake first, then every public NWS alert for the county (ARC145 + ARZ033), plus upstream Cleburne flood/hydro products for Greers Ferry. Gauges from NWS NWPS (Judsonia, Georgetown, Augusta) with USGS backup; the USGS Searcy site is shown as no current data. Lake level and official dam outflow from USACE Little Rock District CWMS. Also USGS quakes in a 60 km radius, NASA FIRMS hotspots in the county bbox, a modeled AQI, and the SPC Day 1 outlook. Each source has its own LIVE/STALE/OFFLINE. Deep-link `?alerts=ar`. Via `/api/wcalert`.
- SCRUB · on a TREND sparkline, hover or arrow keys read a single measured point (click/tap pins it; Escape or the ✕ clears). The first 8 px of a touch decide the axis: sideways scrubs, vertical scrolls the card. The readout, ring and line always come from readings already drawn on the card, never a newer undrawn pull. Nothing between readings is interpolated. While a scrub is held, the TREND header age keeps counting and the header flips LIVE→STALE the moment the data is stale; the readout, ring and line stay put until release.
- WHITE CO · White County, Arkansas (Searcy) via `/api/wcalert` — rail button WHITE CO or the WHITE CO badge. River and lake first: NWS flood products for ARC145 + ARZ033 (flood watch/warning, flash flood warning, river flood warning, hydrologic outlook); NWS National Water Prediction Service stage, flood categories and forecast crest for the Little Red River at Judsonia and the White River at Georgetown; USGS readings for the Little Red near Dewey (just above Searcy, no NWS flood stage) and as backup for the NWS gauges; USACE Little Rock District Greers Ferry Lake level, flood-pool use and dam release. Then every other NWS alert for the county, the SPC Day 1 outlook over Searcy, USGS quakes within 60 km (7 days), NASA FIRMS hotspots inside the county bounding box (24 h), and modeled air quality (no keyless monitor feed). Each section has its own LIVE / STALE / OFFLINE from its own pull time; nothing is invented. Polls every 5 min in the background (2 min while open) so the badge flags a flood or warning without the card open. Includes the iDrive Arkansas "Traveler Information" link (new window, courtesy of the Arkansas Department of Transportation); no Arkansas cameras are shown, per ARDOT's camera terms.
- STREET · v0.5.0 — on any CCTV card, STREET drops to the nearest street-level view aimed at that camera (Google Street View first, Mapillary on a Google miss, 100 m max). It flies down on the globe, then the viewer fades in full-screen (the globe is hidden while it is open). The header always shows the provider, the distance from the camera and the capture date of the view on screen (STALE for 2017 or older); flat Mapillary frames say "flat photo, not a 360 view". No imagery within 100 m → STREET stays visible but greyed with "No street imagery here". No provider key on the build → "not configured", never a fake result. Mapillary viewer: MapillaryJS 4.1.2, self-hosted in `lib/` (MIT).
- BRIEF · v0.5.0 — "what am I looking at?": a plain-language card with one sourced, timestamped line per feed (camera, street imagery, NWS alerts at the point, Open-Meteo weather labeled MODEL, FIRMS and USGS when those layers are loaded) and a rule-based GO / CAUTION / AVOID verdict with its reasons. A missing feed says "not available".
- ORBIT · KEPLER
- CCTV · PUBLIC 8,334-cam catalog (4 dead TxDOT cameras removed) · `/api/cam` names failures and holds a last-good frame as STALE. "NO NEW FRAME" only if the source re-stamped identical bytes (frozen) or nothing changed for 3× cadence (min 10 min). ALERTS · NWS is LIVE only when our pull is < 10 min old AND the NWS `updated` time is present, not in the future, and not older than 60 min; otherwise STALE (or OFFLINE if we have never pulled).

## Stack

Three.js r128 (CDN) · satellite.js 5.0.0 + MapillaryJS 4.1.2 (self-hosted, `lib/`) · Google Maps JS (Street View, loaded on demand) · vanilla JS · single HTML · Netlify Functions · mobile + desktop

## Links

- Live site: https://nexus-eye-doublea.netlify.app/
- NEXUS hub: https://nexus-world-hub.netlify.app/
- Repo: https://github.com/AntManThePro/nexus-eye
- Deep-link example: `?lat=37.77&lon=-122.42&alt=3.2&layers=quake,iss,sats`

## Release

v0.4.13 — WHITE CO: all-source safety card for White County, Arkansas (Searcy, Little Red River), rivers and lake at the top, plus the iDrive Arkansas Traveler Information link. New server function `/api/wcalert` (fixed scope, keyless sources, per-source cache and last-good, bad input 400). Local function tests in docs/qa/v0.4.13-local-function-tests.md.

v0.4.12 — SCRUB: read any single measured point on a TREND sparkline (hover/click/tap/keys). Ports the staged v0.4.9.1 scrub cut. Follow-up: while a scrub is held, the TREND header age keeps counting and the header flips LIVE→STALE as soon as the data is stale; the readout, ring and line stay put (does not wait for release). See docs/qa/v0.4.9.1-antsman-findings.md — the provisional STALE-during-hold blocker is addressed in code, pending Lil Ant's live verification; Antsman never reached a verdict on the staged cut. Stacked on v0.4.11.
v0.4.11 — TREND: 48-hour measured NDBC history sparklines on a BUOY card, via `/api/buoyhist`. Stacked on v0.4.10.
v0.4.10 — BUOY: NOAA NDBC latest marine observations via `/api/buoy`. Off unless the rail or `?layers=…,buoy` turns it on. Stacked on v0.4.9.
v0.4.9 — CCTV/NWS honesty: catalog 8,338 → 8,334 (4 dead TxDOT cams removed); `/api/cam` 9s budget, named failures, last-good STALE; "NO NEW FRAME" only if frozen or 3× cadence (min 10 min); NWS LIVE uses a 60-min source-updated check in addition to the 10-min pull; hidden-layer tap filter. Stacked on v0.4.8.
v0.4.8 — VOLC: USGS Volcano Hazards Program HANS alert levels + aviation color codes, with the Smithsonian GVP Holocene catalog as dim static context, via `/api/volc`. Off unless the rail or `?layers=…,volc` turns it on. Stacked on v0.4.7.
v0.4.7 — TX LIVE: `/api/air` uses a Texas-first community ADS-B proxy (adsb.lol, ODbL 1.0) instead of OpenSky (which blocked this host's cloud IPs and 503'd). AIR is LIVE / STALE / OFFLINE only — the old PROTO simulated planes are gone. Adds `netlify/functions/fire.js` so the existing FIRE layer's `/api/fire` call has a function to hit. Built on v0.4.6 (drift fix, icons, egg, CITY tabs, PREV/nearest-NEXT).
v0.4.6 — Stop idle globe drift; firmer drag friction. Icons, README how-to, footer egg.
v0.4.5 — SUN/AURORA/FIRE plus city tabs, PREV/nearest-NEXT, CCTV LIVE VERIFIED + CCTV CITY panels.
v0.4.1-launch — LAUNCH layer (LL2 schedule), pad card, paced hourly refresh/backoff/429 handling, STALE after 6h.
v0.4.0-sats — SATS layer (CelesTrak GP + SGP4), satellite card, paced refresh/backoff, tap priority rule, 11 px badges.
v0.3.9-nws — NWS active-alerts layer (polygons, list, detail card, TX filter), touch tap tolerance, expiry/freshness rules.
v0.3.8.1-icon — home-screen icon + PWA manifest. v0.3.8-cctv — CCTV pack. v0.3.7 — HAZ layer, QUAKE honesty fix.

## STREET keys (v0.5.0)

Two browser-side keys, injected at build time by `scripts/inject-env.mjs` (the Netlify build command). Never commit them.

- `GOOGLE_MAPS_WEB_KEY` — Google Maps JavaScript API key, restricted to the site's HTTP referrers and to the Maps JavaScript API.
- `MAPILLARY_CLIENT_TOKEN` — Mapillary v4 client token.

Unset → that provider shows "not configured". `nexus-eye-server-2` is not used by the page and stays env-only on the server side.
