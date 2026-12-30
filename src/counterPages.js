// A counter that never scrolls: what does not fit waits on the next page.
export function pageStarts(heights,fits){
 // fits(from) -> how many pieces fit starting there; always at least one.
 const starts=[0];
 for(let at=0;at<heights;){at+=Math.max(1,fits(at));if(at<heights)starts.push(at);}
 return starts;
}
export function pageCounter(list,nav,state,doc=document){
 // What the counter itself hides (nothing to trade) never takes a place.
 const items=[...list.children].filter(n=>!n.hidden||n.dataset.paged==='true'),show=(from,to=items.length)=>items.forEach((n,i)=>{n.hidden=i<from||i>=to;n.dataset.paged=String(n.hidden);});
 const limit=state.limit??(()=>list.getBoundingClientRect().bottom-parseFloat(getComputedStyle(list).paddingBottom)-parseFloat(getComputedStyle(list).borderBottomWidth));
 const starts=pageStarts(items.length,from=>{show(from);const edge=limit()+2,i=items.findIndex((n,k)=>k>=from&&n.getBoundingClientRect().bottom>edge);return i<0?items.length-from:i-from;});
 const page=Math.max(0,Math.min(state.page??0,starts.length-1));state.page=page;show(starts[page],starts[page+1]);
 nav.replaceChildren();nav.hidden=starts.length<2;if(nav.hidden)return;
 const step=(text,label,by)=>{const b=doc.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.disabled=!starts[page+by]&&page+by!==0;b.onclick=()=>{state.page=page+by;pageCounter(list,nav,state,doc);nav.querySelector(by<0?'button:first-child:enabled':'button:last-child:enabled')?.focus({preventScroll:true});};return b;};
 const count=doc.createElement('span');count.textContent=(page+1)+' / '+starts.length;nav.append(step('‹','Página anterior',-1),count,step('›','Página siguiente',1));
}
// Small screens scroll as usual: every piece comes back.
export function unpageCounter(list,nav){for(const n of list.children)if(n.dataset.paged==='true'){n.hidden=false;delete n.dataset.paged;}nav.hidden=true;}
