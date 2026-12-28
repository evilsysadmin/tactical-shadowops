import {isIron} from './weaponSchool.js';
// What neglect costs in a fight. Fictional game balance, not gunsmithing.
// From "Operativo" (80) up a gun works as designed; below, every point lost
// means a wider shot, a weaker hit and more jams, for the squad and for rivals.
export const CONDITION_COST=Object.freeze({sound:80,hit:30,damage:.3,jam:22});
// Old iron was made for mud: it holds longer and complains less.
export const IRON_COST=Object.freeze({sound:60,hit:22,damage:.25,jam:10});
const NONE=Object.freeze({hit:0,damage:1,jam:0});
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=100;
// A gun without a recorded condition (older saves) keeps working as before.
export function conditionEffects(condition,model){
 const cost=isIron(model)?IRON_COST:CONDITION_COST;
 if(!valid(condition)||condition>=cost.sound)return NONE;
 const worn=(cost.sound-condition)/cost.sound;
 return {hit:Math.round(cost.hit*worn),damage:+(1-cost.damage*worn).toFixed(3),jam:+(cost.jam*worn*worn).toFixed(1)};
}
// What a hit really does with a gun in this state, rounded as the shot is.
export const wornDamage=(damage,condition,model)=>Math.round(damage*conditionEffects(condition,model).damage);
// The designed figure struck through beside the real one, or just the figure.
export function damageFigure(damage,condition,doc=document,model){
 const real=wornDamage(damage,condition,model),out=doc.createDocumentFragment();
 if(real!==damage){const was=doc.createElement('s');was.className='worn-damage';was.textContent=String(damage);was.setAttribute('aria-label','De fábrica '+damage);out.append(was,' ');}
 out.append(String(real));return out;
}
// The gun in hand: a picked-up one brings its own condition.
export const slotCondition=slot=>slot?.lootWeapon?slot.lootWeapon.condition:slot?.condition;
export function guardGunCondition(guard){
 const inventory=guard?.inventory,item=inventory?.equipment?.find?.(e=>e?.group==='weapons'&&e.quantity>0);
 return item?inventory.weaponConditions?.[item.id]?.[0]:undefined;
}
export function conditionEffectText(condition,model){
 const fx=conditionEffects(condition,model);
 return fx===NONE||!fx.hit?'':'−'+fx.hit+' acierto · −'+Math.round((1-fx.damage)*100)+' % daño · se encasquilla '+String(fx.jam).replace('.',',')+' %';
}
// Buyers ask in the same words: the least that every accepted piece deserves.
const FLOORS=[90,70,50,25,1];
export const conditionFloor=condition=>FLOORS.find(f=>condition>=f)??1;
export const conditionWanted=min=>conditionImpression([...FLOORS].reverse().find(f=>f>=min)??90);
// Going through a body you only get an impression; the figure needs analysis.
export function conditionImpression(condition){
 if(!valid(condition))return '';
 return condition<25?'Hecha polvo':condition<50?'Muy castigada':condition<70?'Usada, pero entera':condition<90?'Bien cuidada':'Como nueva';
}
