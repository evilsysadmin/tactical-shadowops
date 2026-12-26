import {MAP} from './rules.js';
import {rules} from './world.js';
const KEY='matthias-apocalypse:actions:v1', LIMIT=2000;
const el=id=>document.getElementById(id);
let log=[], state=rules.initial();
try{
 const saved=JSON.parse(localStorage.getItem(KEY)||'[]');
 if(Array.isArray(saved)&&saved.length<=LIMIT){for(const a of saved){if(a&&['move','search','repair','drink','eat','trade','talk','leave'].includes(a.type)){state=rules.act(state,a);log.push(a);}}}
}catch{log=[];state=rules.initial();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(log));}catch{/* In-memory session remains playable. */}}
function dispatch(a){if(log.length>=LIMIT){el('message').textContent='Límite del prototipo alcanzado. Inicia una nueva partida.';return;}state=rules.act(state,a);log.push(a);save();render();}
const names={'.':'Suelo','#':'Muro',S:'Suministros',G:'Generador',B:'Litera',T:'Mercader',E:'Salida'};
const cells=[];
for(let y=0;y<MAP.length;y++)for(let x=0;x<MAP[y].length;x++){
 const c=MAP[y][x],b=document.createElement('button');b.type='button';b.className='tile';b.addEventListener('click',()=>dispatch({type:'move',x,y}));el('map').append(b);cells.push({b,x,y,c});
}
function action(label,type,enabled){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!enabled;b.addEventListener('click',()=>dispatch({type}));el('actions').append(b);}
function render(){
 const s=state,active=s.hp>0&&!s.escaped;
 el('stats').textContent=`Salud ${s.hp} · Hambre ${s.hunger} · Sed ${s.thirst} · Comida ${s.food} · Agua ${s.water} · Repuestos ${s.scrap}`;
 for(const {b,x,y,c} of cells){const here=x===s.x&&y===s.y,gate=x===6&&y===3&&!s.repaired;
  b.dataset.kind=here?'player':gate?'gate':c;b.textContent=here?'M':gate?'▥':c==='.'||c==='#'?'':c;
  b.setAttribute('aria-label',(here?'Matthias':gate?'Compuerta cerrada':names[c])+' '+(x+1)+','+(y+1));b.disabled=!active||c==='#'||gate;}
 el('message').textContent=s.hp<=0?'Matthias ha caído.':s.message;
 el('actions').replaceChildren();
 action('Registrar suministros','search',active&&rules.near(s,'S')&&!s.looted);
 action('Reparar generador','repair',active&&rules.near(s,'G')&&!s.repaired&&s.scrap>=1);
 action('Beber','drink',active&&s.water>0&&s.thirst>0);
 action('Comer','eat',active&&s.food>0&&s.hunger>0);
 action('Hablar','talk',active&&rules.near(s,'T')&&s.repaired);
 action('Trueque: 1 repuesto / 2 agua','trade',active&&rules.near(s,'T')&&s.repaired&&!s.bartered&&s.scrap>=1);
 action('Salir al yermo','leave',active&&rules.near(s,'E')&&s.repaired);
}
el('reset').addEventListener('click',()=>{if(confirm('¿Comenzar de nuevo?')){log=[];state=rules.initial();save();render();}});
render();
