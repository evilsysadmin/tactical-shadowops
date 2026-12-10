// Optional secondary intelligence in the authored Helix lab is the evidence
// source. The dossier is a copy; the original contract's fee is not reopened.
export const HELIX_CHAIN='mantis-helix';
export const HELIX_CHOICES=Object.freeze([
 {id:'deliver',label:'Entregar la copia a Mantis',detail:'Cumplir el acuerdo y mantener abierto el canal de Mantis.'},
 {id:'negotiate',label:'Retener la copia',detail:'Pedir nuevas condiciones antes de compartir la inteligencia adicional.'},
 {id:'cipher',label:'Contactar con Cipher',detail:'Buscar una segunda versión de los hechos fuera del canal de Mantis.'}
].map(Object.freeze));
export function normalizeMercenaryStory(raw,settled){
 const helix=raw?.helix;
 if(!Number.isSafeInteger(helix?.run)||helix.run<1||helix.run>settled)return {};
 return {helix:{run:helix.run,...(HELIX_CHOICES.some(c=>c.id===helix.choice)?{choice:helix.choice}:{})}};
}
export function discoverMercenaryStory(state,job,run,report){
 const story=state.story??{};
 if(story.helix||job.id!==HELIX_CHAIN||job.scenario!=='lab-v1'||
    report.success!==true||report.intelSecured!==true)return story;
 return {...story,helix:{run}};
}
export function helixDossier(record){
 const helix=normalizeMercenaryStory(record?.mercenary?.story,record?.settled).helix;
 if(!helix)return null;
 return {run:helix.run,choice:helix.choice??null,title:'El expediente Helix',
  message:'La copia de inteligencia recuperada en Biolab documenta una transferencia no autorizada. No encaja con la recuperación rutinaria descrita por Mantis.',
  choices:helix.choice?[]:HELIX_CHOICES};
}
export function chooseHelix(record,expectedRun,choice){
 const story=normalizeMercenaryStory(record?.mercenary?.story,record?.settled);
 if(!story.helix||story.helix.choice||story.helix.run!==expectedRun||
    !HELIX_CHOICES.some(c=>c.id===choice))return null;
 return {...record,mercenary:{...record.mercenary,story:{...story,helix:{...story.helix,choice}}}};
}
