// The map's own drawings weigh more than everything in the hideout. They wait
// until a job is being prepared, or until the player has been idle at the base
// for a while with nothing open, so the room in front always loads first.
export const FIELD_ART=Object.freeze({rest:15000,again:5000});
export function fieldArtTurn(load,{doc=globalThis.document,later=(run,ms)=>setTimeout(run,ms)}={}){
 let started=false;
 const start=()=>{if(started)return;started=true;load();};
 const away=()=>doc.body.dataset.deployment!==undefined&&doc.body.dataset.deployment!=='selection';
 const rest=()=>{if(started)return;if(doc.querySelector('dialog[open]'))later(rest,FIELD_ART.again);else start();};
 later(rest,FIELD_ART.rest);
 return ()=>{if(!started&&away())start();};
}
