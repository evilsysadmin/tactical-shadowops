// Local high-resolution navigation. Explicit door crossings remain the
// responsibility of the mission planner: clearTravel excludes door tiles.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export function makeNavigator(geometry,width,height,{step=.25,radius=.28}={}){
 if(!Number.isFinite(step)||step<=0||!Number.isFinite(radius)||radius<0||!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new RangeError('Invalid navigation dimensions');
 const cols=Math.floor(width/step),rows=Math.floor(height/step);
 if((cols+1)*(rows+1)>100000)throw new RangeError('Navigation lattice exceeds budget');
 const nodes=new Map(),edges=new Map(),clear=(a,b)=>geometry.clearTravel(a,b,radius);
 const key=(x,y)=>y*(cols+1)+x;
 const point=(x,y)=>({x:x*step,y:y*step});
 function node(x,y){
  if(x<0||y<0||x>cols||y>rows)return null;
  const k=key(x,y);if(!nodes.has(k)){const p=point(x,y);nodes.set(k,clear(p,p)?{...p,ix:x,iy:y,k}:null);}
  return nodes.get(k);
 }
 function neighbors(n){
  if(!edges.has(n.k))edges.set(n.k,directions.map(([dx,dy])=>node(n.ix+dx,n.iy+dy)).filter(p=>p&&clear(n,p)));
  return edges.get(n.k);
 }
 function connections(p){
  const ix=Math.round(p.x/step),iy=Math.round(p.y/step),out=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const n=node(ix+dx,iy+dy);if(n&&clear(p,n))out.push(n);}
  return out;
 }
 function simplify(path){
  const out=[path[0]];let i=0;
  while(i<path.length-1){let j=path.length-1;while(j>i+1&&!clear(path[i],path[j]))j--;out.push(path[j]);i=j;}
  return out.filter((p,i)=>!i||distance(p,out[i-1])>1e-9);
 }
 function find(start,end){
  if(!clear(start,start)||!clear(end,end))return null;
  const a={x:start.x,y:start.y},b={x:end.x,y:end.y};
  if(clear(a,b))return [a,b];
  const entries=connections(a),exits=new Set(connections(b).map(n=>n.k));
  if(!entries.length||!exits.size)return null;
  const open=new Map(),cost=new Map(),previous=new Map(),closed=new Set();
  for(const n of entries){cost.set(n.k,distance(a,n));open.set(n.k,n);previous.set(n.k,null);}
  while(open.size){
   let n,best=Infinity;for(const p of open.values()){const score=cost.get(p.k)+distance(p,b);if(score<best){best=score;n=p;}}
   open.delete(n.k);if(closed.has(n.k))continue;closed.add(n.k);
   if(exits.has(n.k)){
    const path=[];let p=n;while(p){path.push({x:p.x,y:p.y});p=previous.get(p.k);}
    return simplify([a,...path.reverse(),b]);
   }
   for(const p of neighbors(n)){
    if(closed.has(p.k))continue;
    const next=cost.get(n.k)+distance(n,p);
    if(next<(cost.get(p.k)??Infinity)){cost.set(p.k,next);previous.set(p.k,n);open.set(p.k,p);}
   }
  }
  return null;
 }
 return {find,step};
}
