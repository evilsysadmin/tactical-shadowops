// A room is not shown half furnished: while its pictures are on their way the
// screen stays dark with the emblem, instead of stand-in drawings that jump.
export const CURTAIN=Object.freeze({grace:120,most:6000,step:80,settle:240});
// Lazy pictures out of sight would never arrive, so nobody waits for them.
export const waitingFor=root=>[...root.querySelectorAll('img')].filter(i=>i.loading!=='lazy'&&(!i.getAttribute('src')||!i.complete));
const EMBLEM='<svg viewBox="0 0 120 120" aria-hidden="true" fill="none"><defs><linearGradient id="curtain-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3dca0"/><stop offset=".5" stop-color="#c3913f"/><stop offset="1" stop-color="#7c5420"/></linearGradient></defs><path d="M60 6 106 24v36c0 28-19 46-46 55C33 106 14 88 14 60V24z" fill="#0c1312" stroke="url(#curtain-gold)" stroke-width="3"/><path d="M60 15 98 30v30c0 23-15 37-38 46-23-9-38-23-38-46V30z" stroke="#c3913f55"/><circle cx="60" cy="58" r="21" stroke="url(#curtain-gold)" stroke-width="2.5"/><path d="M60 28v18m0 24v18M30 58h18m24 0h18" stroke="url(#curtain-gold)" stroke-width="2.5"/><circle cx="60" cy="58" r="3" fill="#f3dca0"/></svg>';
export function drawCurtain(doc,title){
 const el=doc.createElement('div');el.className='loading-curtain';el.setAttribute('role','status');
 const emblem=doc.createElement('span');emblem.className='loading-emblem';emblem.innerHTML=EMBLEM;
 const name=doc.createElement('strong'),where=doc.createElement('small'),bar=doc.createElement('i');
 name.textContent='ShadowOps';where.textContent=title;bar.append(doc.createElement('b'));el.append(emblem,name,where,bar);
 return {el,progress(part){bar.firstChild.style.transform='scaleX('+Math.max(.04,Math.min(1,part))+')';}};
}
// Once per room and visit: afterwards everything is already here.
export function mountLoadingCurtains(rooms,doc=document,win=window){
 const seen=new Set();
 for(const [id,title] of Object.entries(rooms)){
  const room=doc.getElementById(id);if(!room)continue;
  new win.MutationObserver(()=>{
   if(!room.open||seen.has(id))return;
   const began=win.performance.now();let curtain=null,total=0,calm=null;seen.add(id);
   const finish=()=>{if(!curtain)return;const {el}=curtain;el.dataset.leaving='true';win.setTimeout(()=>el.remove(),260);};
   const look=()=>{
    if(!room.open){curtain?.el.remove();return;}
    const now=win.performance.now(),left=waitingFor(room).length;total=Math.max(total,left);
    if(left)calm=null;else calm??=now;
    if(now-began>CURTAIN.most||!left&&now-calm>=(curtain?CURTAIN.settle:0)&&now-began>=CURTAIN.grace){finish();return;}
    if(left&&!curtain){curtain=drawCurtain(doc,typeof title==='function'?title(room):title);room.append(curtain.el);}
    curtain?.progress(total?(total-left)/total:1);win.setTimeout(look,CURTAIN.step);
   };
   look();
  }).observe(room,{attributes:true,attributeFilter:['open']});
 }
}
