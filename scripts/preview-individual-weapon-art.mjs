import {writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {individualWeaponSprite,INDIVIDUAL_ART_MODELS} from '../src/individualWeaponArt.js';
import {weaponPatina} from '../src/weaponPatinaProfile.js';
// Dependency-free contact sheet; isolated images prevent clipPath ID collisions.
const seeds=[];
for(let seed=1;seed<100&&seeds.length<4;seed++){
 const {grip}=weaponPatina(seed);if(!seeds.some(row=>row.grip===grip))seeds.push({seed,grip});
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rows=INDIVIDUAL_ART_MODELS.map(model=>'<section><h2>'+esc(model)+'</h2><div class="grid">'+[...seeds.map(({seed})=>({seed,uses:0})),{seed:seeds[0].seed,uses:500}].map(({seed,uses})=>{
 const sprite=individualWeaponSprite(model,seed,uses);
 return '<figure><img alt="" src="'+esc(sprite.url)+'"><figcaption>#'+seed+' · '+uses+' usos<br>'+esc(sprite.label)+'</figcaption></figure>';
}).join('')+'</div></section>').join('');
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tactical · revisión de sprites</title><style>body{background:#1e2926;color:#e8dfc8;font:16px system-ui;margin:24px}h1{font-size:26px}h2{font-size:17px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}figure{margin:0;padding:10px;border:1px solid #657062;background:#303c35;border-radius:4px}img{width:100%;aspect-ratio:120/64}figcaption{font-size:13px;overflow-wrap:anywhere;color:#d9d4c2}</style><h1>Tactical ShadowOps · piloto SVG</h1><p>Cuatro acabados iniciales y el primer ejemplar con 500 usos registrados. Revisión artística; no captura del juego.</p>'+rows+'</html>';
const out=resolve(process.argv[2]??'artifacts/individual-weapon-preview.html');mkdirSync(dirname(out),{recursive:true});writeFileSync(out,html);console.log(out);
