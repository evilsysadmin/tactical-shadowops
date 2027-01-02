import {weaponDefinition} from './loadout.js';
import {applyWeaponTraits} from './weaponTraits.js';
import {unitTraits} from './weaponSchool.js';
import {conditionEffects} from './weaponConditionEffects.js';
import {isWeaponIdentified} from './weaponInstances.js';
import {ARMORS,armorFactor,armorOf} from './armor.js';
import {NOISE,caliberNoise} from './noise.js';
import {accessoryFits,fittedDefinition,isSuppressor} from './accessoryCatalog.js';
import {characterOf} from './pistolCharacter.js';
import {concealmentOf} from './concealment.js';
import {ammoGlance} from './ammoGlance.js';
import {STREET_ENEMY_PROFILES} from './enemyProfiles.js';
import {isBrute} from './companyFame.js';
import {isGhostly} from './companyRate.js';
import {POLICE_GANG} from './police.js';
// What the two who are going in would take, out of what there is on the shelf,
// once somebody has paid to know what waits inside. The first one thinks of
// leaving unseen, the second one of whoever gets in the way.
const STREET=new Set(STREET_ENEMY_PROFILES.map(p=>p.id));
const TASTE=Object.freeze([Object.freeze({power:.85,quiet:1.45}),Object.freeze({power:1.25,quiet:.65})]);
// The dossier's first level counts heads; only the second one tells who wears what.
export function expectations(state,tier){
 const guards=(state?.guards??[]).filter(g=>!g.dog),all=state?.police?guards.slice(0,Math.max(0,guards.length-POLICE_GANG)):guards;
 const armored=tier>=2?all.filter(g=>armorOf(g)):[],worst=armored.some(g=>armorOf(g)===ARMORS.plates)?ARMORS.plates:armored.length?ARMORS.vest:null;
 return {many:all.length>=6||state?.eliminateAll===true,few:all.length<=3&&!state?.eliminateAll,war:state?.eliminateAll===true,police:!!state?.police,weak:all.length>0&&all.every(g=>STREET.has(g.profile?.id)),armor:armored.length*3>=all.length?worst:null};
}
const BY=Object.freeze({pistols:1,smgs:NOISE.smg/NOISE.pistol,rifles:NOISE.rifle/NOISE.pistol,shotguns:NOISE.shotgun/NOISE.pistol});
export function gunFacts(unit,{armor=null,accessories=[]}={}){
 const base=weaponDefinition(unit?.model);if(!base||!isWeaponIdentified(unit)||base.category==='none')return null;
 const gun=applyWeaponTraits(base,unitTraits(unit)),wear=conditionEffects(unit.condition,unit.model),can=accessories.filter(id=>isSuppressor(id)&&accessoryFits(base,id)).map(id=>fittedDefinition(id).noiseScale).sort((a,b)=>a-b)[0]??1;
 const bare=(BY[gun.category]??1)*caliberNoise(gun);
 return {unit,name:base.name,caliber:gun.caliber,pistol:gun.category==='pistols',capacity:gun.capacity,power:gun.damage*wear.damage*armorFactor(armor,gun.caliber,'standard'),through:armorFactor(armor,gun.caliber,'standard'),noise:bare*can,canned:can<1,kick:(gun.recoil??40)*characterOf(unit.model).kick,jam:wear.jam??0};
}
export function gunScore(facts,want,taste,trail=false){
 const power=(want.war?1.8:want.many?1.35:want.few&&!want.hush?.6:1)*taste.power*(want.loud?1.2:1),quiet=want.war?0:(want.police?1.5:1)*(want.few?1.3:want.many?.65:1)*taste.quiet*(want.hush?.45:want.loud?.75:1);
 const hides=want.war?0:(concealmentOf(facts.unit.model)-50)*.12*taste.quiet;
 // Past what it takes to drop a man, more power is only more noise and a sorer wrist.
 // A crew that never fires carries its gun as insurance, for the night the
 // client counted wrong: there the noise hardly matters and the power does.
 const enough=want.war?70:want.hush?56:want.armor||want.many?52:want.few?(want.weak?18:36):want.weak?34:44,open=want.war&&!facts.pistol?22:0;
 return Math.min(facts.power,enough)*power+Math.min(facts.capacity,24)*(want.many?1.6:.5)+open-facts.noise*24*quiet+hides-facts.jam*1.4-facts.kick*(want.many?.35:.25)-(trail?18:0)-(facts.pistol||want.war?0:want.armor?12:30)-(want.armor?(1-facts.through)*(want.hush?30:60):0);
}
const LINES=Object.freeze([
 Object.freeze({armor:'Van protegidos, y esto lo atraviesa.',quiet:'Con la policía tan cerca, que nadie nos oiga.',war:'Allí no hay vecinos. Yo llevaría esto.',many:'Son muchos. Esto no nos deja tirados.',poor:'Dos desgraciados y poco más. Con esto basta, y en silencio.',few:'Son pocos. Algo discreto y a casa.',spare:'Para este trabajo los reducimos y ya: no debería hacer falta. Pero si hay más gente de la que dicen, prefiero ir sobrados.',least:'Es lo menos malo que tenemos para esa gente.',plain:'Sin lucirse, hace su trabajo.'}),
 Object.freeze({armor:'¿Chalequito? Con esto, como si llevaran camiseta.',quiet:'Me gustaría algo más gordo, pero en la esquina hay una comisaría.',war:'Nos pagan por no dejar a nadie. Pues eso.',many:'Hay cola para recibir. Quiero balas de sobra.',poor:'Para esa tropa, con esto sobra. Y ni despertamos al perro.',few:'Cuatro gatos. Con esto sobra.',spare:'No vamos a disparar, ya lo sé. Esto es por si el cliente no sabe contar.',least:'Con lo que hay en el armario, esto o una silla.',plain:'Me entra bien en la mano. ¿Qué más quieres?'})
]);
const reason=(f,want)=>want.war?(want.armor&&f.through>=.8?'armor':'war'):want.hush?'spare':want.armor&&f.through>=.8?'armor':want.armor&&f.through<=.65?'least':want.police&&f.noise<.65?'quiet':want.many?'many':want.few?(want.weak&&f.noise<.9?'poor':'few'):'plain';
const but=(f,want,trail)=>trail?' Aunque esa ya dejó casquillos en esa ciudad.':want.armor&&f.through<=.65?' Pero al pecho, cosquillas: habrá que apuntar a la cabeza.':f.jam>=5?' Eso sí, está para el arrastre.':'';
// A gun they own that would be the one, if somebody had looked after it.
const WRECKED=6,WORTH_IT=4;
const WISHES=Object.freeze([
 g=>'Usaría esta '+g+', pero está hecha polvo. Si la arreglamos, vale. En ese estado, mejor no.',
 g=>'Ojo, que tenemos esta '+g+' muerta de asco. Arreglada, me la llevaba de cabeza. Así, ni para clavar clavos.'
]);
const gunAdviceWrecked=jam=>jam>=WRECKED;
export function gunAdvice({state,tier,wallet,city=null}){
 if(!(tier>=1)||!state)return [];
 const want={...expectations(state,tier),loud:isBrute(wallet?.mercenary?.conduct),hush:isGhostly(wallet?.mercenary)},units=wallet?.weaponInstances?.items??[],rounds=new Map(ammoGlance(wallet?.ammoStock).map(r=>[r.caliber,r.rounds]));
 // Whatever is already in a magazine or on a belt counts as well.
 const worn=(state.agents??[]).flatMap(a=>Object.values(a.loadout?.slots??{})).filter(s=>s?.weapon&&(s.magazine??0)+(s.reserve??0)>0).map(s=>weaponDefinition(s.weapon)?.caliber);
 const trail=new Set((wallet?.ballisticEvidence??[]).filter(r=>r.city===city).map(r=>r.serial));
 const guns=units.map(u=>gunFacts(u,{armor:want.armor,accessories:wallet?.ownedAccessories??[]})).filter(f=>f&&((rounds.get(f.caliber)??0)>=f.capacity||worn.includes(f.caliber)));
 const fixed=new Map(guns.filter(f=>gunAdviceWrecked(f.jam)).map(f=>[f.unit.serial,gunFacts({...f.unit,condition:100},{armor:want.armor,accessories:wallet?.ownedAccessories??[]})]));
 const taken=new Set(),wished=new Set();
 return (state.agents??[]).slice(0,2).map((agent,i)=>{
  const rate=f=>gunScore(f,want,TASTE[i],trail.has(f.unit.serial)),first=list=>list.map(f=>({f,score:rate(f)})).sort((a,b)=>b.score-a.score||a.f.unit.serial-b.f.unit.serial)[0];
  // A wreck is only taken when there is nothing else on the shelf.
  const free=guns.filter(f=>!taken.has(f.unit.serial)),sound=free.filter(f=>!fixed.has(f.unit.serial)),pick=first(sound.length?sound:free),best=pick?.f;
  if(!best)return null;taken.add(best.unit.serial);
  const dream=first([...fixed.values()].filter(f=>!taken.has(f.unit.serial)&&!wished.has(f.unit.serial))),wish=dream&&dream.score>pick.score+WORTH_IT?dream.f:null;if(wish)wished.add(wish.unit.serial);
  return {name:agent.name,serial:best.unit.serial,model:best.unit.model,gun:best.name,text:LINES[i][reason(best,want)]+but(best,want,trail.has(best.unit.serial)),...(wish?{wish:{serial:wish.unit.serial,model:wish.unit.model,text:WISHES[i](wish.name)}}:{})};
 }).filter(Boolean);
}
