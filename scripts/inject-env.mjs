// v0.5.0 build step: swap STREET provider placeholders for Netlify environment values.
// Runs on Netlify ([build] command in netlify.toml). Never prints, logs or commits a key value.
//   GOOGLE_MAPS_WEB_KEY     referrer-restricted Google Maps JavaScript API key (Street View)  → %%NX_GMAPS_WEB_KEY%%
//   MAPILLARY_CLIENT_TOKEN  Mapillary v4 client access token (MLY|…)                           → %%NX_MAPILLARY_TOKEN%%
// Missing or malformed value → placeholder stays → the app treats that provider as "not configured" (no crash, no fake data).
// Usage: node scripts/inject-env.mjs [outDir]   (default: in place, for Netlify's publish = ".")
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const out=process.argv[2]?path.resolve(process.argv[2]):root;
const files=['index.html','NEXUS-EYE.html'];
const vars=[['GOOGLE_MAPS_WEB_KEY','%%NX_GMAPS_WEB_KEY%%'],['MAPILLARY_CLIENT_TOKEN','%%NX_MAPILLARY_TOKEN%%']];
const ok=v=>typeof v==='string'&&/^[A-Za-z0-9_\-|.]{20,200}$/.test(v);
if(out!==root){fs.mkdirSync(out,{recursive:true});
  for(const e of fs.readdirSync(root)){if(['.git','node_modules','.netlify','scripts'].includes(e)||e===path.basename(out))continue;fs.cpSync(path.join(root,e),path.join(out,e),{recursive:true});}}
for(const f of files){const p=path.join(out,f);let s=fs.readFileSync(p,'utf8');
  for(const [name,ph] of vars){const v=(process.env[name]||'').trim();const n=s.split(ph).length-1;
    if(n!==1){console.error(f+': expected 1 '+name+' placeholder, found '+n);process.exit(1);}
    if(ok(v)){s=s.split(ph).join(v);console.log(f+': '+name+' injected (value hidden)');}
    else console.log(f+': '+name+' '+(v?'malformed, left unset':'not set')+' → provider shows "not configured"');}
  fs.writeFileSync(p,s);}
