// Where the selected operative can get to this turn, painted on the floor:
// green while a shot is still left after the walk, amber when it takes it all.
const NEAR=0x7fe3c4,FAR=0xf0b75e,BUDGET=4;
const id=(x,y)=>Math.floor(x)+','+Math.floor(y);
// Neighbouring tiles share no line: only the rim of each area is drawn.
export function reachRims(tiles){
 const near=new Set(tiles.filter(t=>t.reserve).map(t=>id(t.x,t.y))),all=new Set(tiles.map(t=>id(t.x,t.y))),outer=[],inner=[];
 for(const key of all){
  const [x,y]=key.split(',').map(Number),mine=near.has(key);
  for(const [dx,dy,line] of [[0,-1,[x,y,x+1,y]],[0,1,[x,y+1,x+1,y+1]],[-1,0,[x,y,x,y+1]],[1,0,[x+1,y,x+1,y+1]]]){
   const other=id(x+dx,y+dy);if(!all.has(other))outer.push({line,near:mine});else if(mine&&!near.has(other))inner.push(line);
  }
 }
 return {outer,inner};
}
// The search is spread over several frames, and starts again when `key` changes.
export function createReachField({now=()=>performance.now(),budget=BUDGET}={}){
 let key=null,work=null,tiles=[],done=null;
 return {
  update(next,start){
   if(next!==key){key=next;tiles=[];done=null;work=next===null?null:start();}
   if(!work)return done;
   const until=now()+budget;
   do{const step=work.next();if(step.done){work=null;done=tiles;break;}if(step.value)tiles.push(step.value);}while(now()<until);
   return done;
  }
 };
}
// The floor stays in sight: a breath of colour inside, and a glow that gathers
// along the rims, where the decision is.
const GLOW=Object.freeze([[.3,.07],[.17,.1],[.07,.16]]);
const SIDES=Object.freeze([[0,-1],[0,1],[-1,0],[1,0]]);
export function paintReach(g,tiles,scale){
 g.clear();if(!tiles?.length)return;
 const {outer,inner}=reachRims(tiles),kind=new Map(tiles.map(t=>[id(t.x,t.y),!!t.reserve]));
 for(const t of tiles){
  const x=Math.floor(t.x),y=Math.floor(t.y),color=t.reserve?NEAR:FAR;
  g.fillStyle(color,t.reserve?.06:.045);g.fillRect(x*scale,y*scale,scale,scale);
  for(const [dx,dy] of SIDES){
   const other=kind.get(id(x+dx,y+dy));if(other===!!t.reserve||other!==undefined&&!t.reserve)continue;
   for(const [deep,alpha] of GLOW){const d=deep*scale;g.fillStyle(color,alpha);g.fillRect((x+(dx>0?1:0))*scale-(dx>0?d:0),(y+(dy>0?1:0))*scale-(dy>0?d:0),dx?d:scale,dy?d:scale);}
  }
 }
 g.lineStyle(1.5,NEAR,.7);for(const [a,b,c,d] of inner)g.lineBetween(a*scale,b*scale,c*scale,d*scale);
 for(const {line:[a,b,c,d],near} of outer){g.lineStyle(1.5,near?NEAR:FAR,.75);g.lineBetween(a*scale,b*scale,c*scale,d*scale);}
}
