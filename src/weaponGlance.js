import {rackInspectionFacts,rackCatalogueFacts} from './squadStockView.js';
import {damageFigure,wornDamage} from './weaponConditionEffects.js';
import {conditionWords} from './weaponSketch.js';
import {concealmentOf} from './concealment.js';
import {weaponSchool} from './weaponSchool.js';
import {characterOf} from './pistolCharacter.js';
import {takesMagazines} from './magazines.js';
// A look at a gun without leaving the table: its figures, and how each one
// compares with the gun this person has in hand.
const num=n=>String(Math.round(n*10)/10).replace('.',',');
export function glanceRows(unit,held=null,wallet=null){
 const own=rackInspectionFacts(unit,wallet),seen=own??rackCatalogueFacts(unit);if(!seen)return null;
 const other=held&&held.serial!==unit.serial?rackInspectionFacts(held,wallet):null,rows=[];
 const add=(id,label,text,value,base)=>rows.push({id,label,text,...(other&&value!==undefined&&base!==undefined&&num(value)!==num(base)?{better:value>base,by:num(Math.abs(value-base))}:{})});
 if(own){const hit=wornDamage(own.damage,own.condition,unit.model);add('damage','Daño',num(hit),hit,other&&wornDamage(other.damage,other.condition,held.model));}
 else rows.push({id:'damage',label:'Daño',text:'?'});
 add('range','Alcance óptimo',num(seen.range)+' cas.',seen.range,other?.range);
 add('capacity',takesMagazines(unit.model)?'Cargador':'Cartuchos',seen.capacity+' balas',seen.capacity,other?.capacity);
 if(own)add('handling','Manejo',String(own.handling),own.handling,other?.handling);
 if(own)add('recoil','Retroceso',String(own.recoil),-own.recoil,other&&-other.recoil);
 add('conceal','Ocultabilidad',String(concealmentOf(unit.model)),concealmentOf(unit.model),other?concealmentOf(held.model):undefined);
 return {rows,character:characterOf(unit.model).label,school:weaponSchool(unit.model).label,caliber:seen.caliber,modes:seen.modes,state:own?conditionWords(own.condition)+' · '+own.condition+' %':'Sin analizar',parts:own?own.traits.map(t=>({name:t.name??t.label,good:t.good})):[],damage:own?{base:own.damage,condition:own.condition,model:unit.model}:null};
}
export function createWeaponGlance(host,doc=host.ownerDocument){
 const card=doc.createElement('div');card.className='weapon-glance';card.setAttribute('role','tooltip');card.hidden=true;host.append(card);
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 let shown=null;
 function hide(){card.hidden=true;shown=null;}
 function show(anchor,name,unit,held,wallet){
  const facts=glanceRows(unit,held,wallet);if(!facts)return hide();shown=anchor;
  const head=make('header'),list=make('dl');head.append(make('strong','',name),make('small','',[facts.caliber,facts.school,facts.character].filter(Boolean).join(' · ')));
  for(const r of facts.rows){
   const row=make('div'),dd=make('dd','',r.text);row.dataset.fact=r.id;if(r.id==='damage'&&facts.damage)dd.replaceChildren(damageFigure(facts.damage.base,facts.damage.condition,doc,facts.damage.model));
   if(r.by){const mark=make('i','',(r.better?'▲ ':'▼ ')+r.by);mark.dataset.better=String(r.better);mark.setAttribute('aria-label',(r.better?'mejor por ':'peor por ')+r.by);dd.append(mark);}
   row.append(make('dt','',r.label),dd);list.append(row);
  }
  const foot=make('p','weapon-glance-foot',facts.modes.join(' · ')),state=make('p','weapon-glance-state',facts.state);
  card.replaceChildren(head,state,list,foot);
  if(facts.parts.length){const parts=make('p','weapon-glance-parts');for(const t of facts.parts){const b=make('b','',t.name);b.dataset.good=String(t.good);parts.append(b);}card.append(parts);}
  card.hidden=false;
  // Beside what is pointed at, always whole inside the table.
  const box=host.getBoundingClientRect(),at=anchor.getBoundingClientRect(),size=card.getBoundingClientRect(),right=at.right+8+size.width<=box.right;
  card.style.left=Math.max(4,(right?at.right+8:at.left-8-size.width)-box.left)+'px';card.style.top=Math.max(4,Math.min(at.top-box.top,box.height-size.height-4))+'px';
 }
 return {show,hide,anchor:()=>shown,watch(n,name,unit,held,wallet){const open=()=>show(n,name,unit,held(),wallet);n.addEventListener('mouseenter',open);n.addEventListener('focus',()=>{if(n.matches(':focus-visible'))open();});for(const e of ['mouseleave','blur','dragstart','click'])n.addEventListener(e,hide);}};
}
