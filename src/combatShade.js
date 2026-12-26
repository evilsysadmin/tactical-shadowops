// Presentation only: a restrained, non-overlapping feather around the
// existing combat frame. No visibility queries and no simulation writes.
export function combatShadeBands(bounds,w,h){
 if(!bounds||![bounds.left,bounds.top,bounds.right,bounds.bottom,w,h].every(Number.isFinite)||w<=0||h<=0)return [];
 const expand=(n)=>({left:Math.max(0,Math.min(w,bounds.left-n)),top:Math.max(0,Math.min(h,bounds.top-n)),right:Math.max(0,Math.min(w,bounds.right+n)),bottom:Math.max(0,Math.min(h,bounds.bottom+n))});
 const inner=expand(0);
 if(inner.right<=inner.left||inner.bottom<=inner.top)return [];
 const bands=[];
 const add=(x,y,w,h,alpha)=>{if(w>0&&h>0)bands.push({x,y,w,h,alpha});};
 function ring(i,o,alpha){
  add(o.left,o.top,o.right-o.left,i.top-o.top,alpha);
  add(o.left,i.bottom,o.right-o.left,o.bottom-i.bottom,alpha);
  add(o.left,i.top,i.left-o.left,i.bottom-i.top,alpha);
  add(i.right,i.top,o.right-i.right,i.bottom-i.top,alpha);
 }
 const near=expand(.45),far=expand(1.15);
 ring(inner,near,.055);ring(near,far,.12);ring(far,{left:0,top:0,right:w,bottom:h},.20);
 return bands;
}
export function stepShadeOpacity(value,active,ms,reduced=false){
 if(reduced)return active?1:0;
 const delta=Math.max(0,Math.min(50,Number.isFinite(ms)?ms:0))/200;
 return active?Math.min(1,value+delta):Math.max(0,value-delta);
}
