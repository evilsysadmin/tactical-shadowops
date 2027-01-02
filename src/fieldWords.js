// Figures, conditions and what people say all hang over the same heads. The one
// that matters most keeps its place; the rest climb until they can be read.
const GAP=2,STEPS=12;
const touch=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom+GAP&&a.bottom>b.top-GAP;
// `words` come in order of importance, each a box and how far it had climbed
// already (`held`): nothing comes back down while it lasts, or it would shake.
// Over the top of the picture there is nothing to read, so there it goes down.
export function spreadWords(words,ceiling=-Infinity){
 const placed=[];
 return words.map(w=>{
  const at=d=>({left:w.left,right:w.right,top:w.top+d,bottom:w.bottom+d}),clash=b=>placed.filter(p=>touch(b,p));
  let d=w.fixed?0:w.held??0;
  if(!w.fixed){
   for(let i=0,hit;i<STEPS&&(hit=clash(at(d))).length;i++)d=Math.min(...hit.map(p=>p.top))-GAP-w.bottom;
   if(w.top+d<ceiling){d=Math.max(0,w.held??0);for(let i=0,hit;i<STEPS&&(hit=clash(at(d))).length;i++)d=Math.max(...hit.map(p=>p.bottom))+GAP-w.top;}
  }
  placed.push(at(d));return d;
 });
}
