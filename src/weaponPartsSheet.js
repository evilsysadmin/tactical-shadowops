import {weaponDefinition} from './loadout.js';
import {WEAPON_TRAITS,traitLabel} from './weaponTraits.js';
import {unitTraits} from './weaponSchool.js';
import {weaponPatina} from './weaponPatinaProfile.js';
import {ownedAppearanceSeed} from './lootAppearance.js';
// The parts sheet of one identified unit: what is factory and what is not.
// Trigger, barrel and magazine follow the unit's traits; the grips follow its
// cosmetic patina (graphite is the factory finish, others are replacements
// with no effect). Fictional game inventory, not gunsmithing information.
const PARTS=Object.freeze({
 pistols:[['trigger','Gatillo y muelle'],['action','Corredera'],['barrel','Cañón'],['grip','Cachas'],['magazine','Cargador']],
 smgs:[['trigger','Gatillo y muelle'],['action','Cerrojo'],['barrel','Cañón'],['grip','Empuñadura'],['magazine','Cargador']],
 shotguns:[['trigger','Gatillo y muelle'],['action','Báscula y cierre'],['barrel','Cañón'],['grip','Culata'],['magazine','Recámara']],
 rifles:[['trigger','Gatillo y muelle'],['action','Cerrojo'],['barrel','Cañón'],['grip','Culata y guardamanos'],['magazine','Cargador']]
});
const FACTORY_GRIP='graphite';
export function weaponPartsSheet(unit){
 const model=weaponDefinition(unit?.model);if(!model)return null;
 const traits=unitTraits(unit).map(id=>WEAPON_TRAITS[id]).filter(Boolean);
 const parts=[...(PARTS[model.category]??PARTS.pistols),...[['chamber','Recámara'],['bond','En la mano']].filter(([part])=>traits.some(t=>t.part===part))];
 const patina=weaponPatina(ownedAppearanceSeed(unit));
 const rows=parts.map(([part,label])=>{
  const trait=traits.find(t=>t.part===part);
  if(part==='grip'&&!trait){
   const swapped=patina&&patina.grip!==FACTORY_GRIP;
   const finish=patina?patina.gripLabel.replace(/^Cachas /,''):'';
   return {part,label,state:swapped?'Cambiadas · '+finish:'De serie'+(finish?' · '+finish:''),stock:!swapped,good:null,effect:swapped?'Estético':''};
  }
  return trait?{part,label,state:traitLabel(trait,model.category),stock:false,good:trait.good,effect:trait.effect}:{part,label,state:'De serie',stock:true,good:null,effect:''};
 });
 const changed=rows.filter(r=>!r.stock&&r.part!=='bond').length;
 return {summary:changed?changed+(changed===1?' pieza no original':' piezas no originales'):'Todo de serie',allStock:!changed,rows};
}
