// Walk or run, on one key. The button says how they go now and what it costs.
export const GAITS=Object.freeze({run:Object.freeze({name:'Correr',tip:'Corriendo: más lejos por AP, se oye a distancia'}),walk:Object.freeze({name:'Andar',tip:'Andando: menos lejos por AP, solo se oye de cerca'})});
export const gaitOf=agents=>agents.length&&agents.every(a=>a.gait==='walk')?'walk':'run';
export function paintGaitButton(button,agents){
 const now=gaitOf(agents);if(button.dataset.gait===now)return;const other=now==='run'?'walk':'run',tip=GAITS[now].tip+' · Z: '+GAITS[other].name.toLowerCase();
 button.dataset.gait=now;button.querySelector('.action-name').textContent=GAITS[now].name;button.dataset.tip=button.title=tip;button.setAttribute('aria-label',tip);
}
