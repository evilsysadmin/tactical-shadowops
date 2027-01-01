import {ENVIRONMENT_ATLAS_KEY,MATERIALS,atlasRect} from './environmentAtlas.js';
// Trial, local only: the same square plan seen slightly from the south. Walls
// and furniture stand up, show a front and throw a shadow. Rules never change.
export const WALL_UP=.12,FACE=.56,THING_UP=.2;
export const depthOf=y=>2+y*.01;
const R=2; // texture pixels per screen pixel
function canvas(scene,key,w,h,draw){
 if(scene.textures.exists(key))scene.textures.remove(key);
 const t=scene.textures.createCanvas(key,Math.ceil(w*R),Math.ceil(h*R)),c=t.getContext();c.scale(R,R);draw(c);t.refresh();return t;
}
// A table over six squares is one table, not six.
export function wholePieces(list){
 const left=[...list],out=[],tile=o=>[Math.floor(o.x+.01),Math.floor(o.y+.01)],next=(a,b)=>{const [x,y]=tile(a),[u,v]=tile(b);return Math.abs(x-u)+Math.abs(y-v)===1;};
 const box=g=>{const x=Math.min(...g.map(o=>o.x)),y=Math.min(...g.map(o=>o.y));return {x,y,w:Math.max(...g.map(o=>o.x+o.w))-x,h:Math.max(...g.map(o=>o.y+o.h))-y};};
 while(left.length){
  const group=[left.pop()];for(let i=0;i<group.length;i++)for(let j=left.length-1;j>=0;j--)if(next(group[i],left[j]))group.push(...left.splice(j,1));
  const b=box(group),full=Math.ceil(b.w-.01)*Math.ceil(b.h-.01)===group.length;
  if(full)out.push(b);else{const rows=Map.groupBy?.(group,o=>tile(o)[1])??group.reduce((m,o)=>m.set(tile(o)[1],[...(m.get(tile(o)[1])??[]),o]),new Map());for(const row of [...rows.keys()].sort((p,q)=>p-q).map(k=>rows.get(k))){row.sort((p,q)=>p.x-q.x);let run=[row[0]];for(const o of row.slice(1)){if(next(run.at(-1),o))run.push(o);else{out.push(box(run));run=[o];}}out.push(box(run));}}
 }
 return out.sort((p,q)=>p.y-q.y);
}
export function raiseScene(scene,sim,S){
 const wall=(x,y)=>x<0||y<0||x>=sim.w||y>=sim.h||sim.cell(x,y)==='#',up=WALL_UP*S,front=FACE*S,atlas=scene.textures.exists(ENVIRONMENT_ATLAS_KEY)?scene.textures.get(ENVIRONMENT_ATLAS_KEY).getSourceImage():null,made=[];
 const open=(x,y)=>!wall(x,y),seen=(x,y)=>[-1,0,1].some(i=>[-1,0,1].some(j=>open(x+i,y+j)));
 const things=wholePieces(sim.geometry.obstacles.filter(o=>o.kind==='furniture'));
 // Shadows on the floor first: the lamp is always behind and to the left.
 canvas(scene,'depth-shadow',sim.w*S,sim.h*S,c=>{
  for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++)if(wall(x,y)&&open(x,y+1)){const g=c.createLinearGradient(0,(y+1)*S,0,(y+1.6)*S);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x*S,(y+1)*S,S,.6*S);}
  for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++)if(wall(x,y)&&open(x+1,y)){const g=c.createLinearGradient((x+1)*S,0,(x+1.4)*S,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect((x+1)*S,y*S,.4*S,S);}
  c.fillStyle='rgba(0,0,0,.38)';c.filter='blur(5px)';for(const o of things)c.fillRect((o.x+.1)*S,(o.y+.12)*S,(o.w+.06)*S,(o.h+.12)*S);c.filter='none';
 });
 made.push(scene.add.image(0,0,'depth-shadow').setOrigin(0,0).setScale(1/R).setDepth(-.65));
 for(let y=0;y<sim.h;y++){
  const row=[];for(let x=0;x<sim.w;x++)if(wall(x,y)&&seen(x,y))row.push(x);if(!row.length)continue;
  const key='depth-wall-'+y;canvas(scene,key,sim.w*S,S+up,c=>{
   for(const x of row){
    const face=open(x,y+1),h=face?S:S+up;
    c.fillStyle='#1b2429';c.fillRect(x*S,0,S,h);
    if(atlas){c.globalAlpha=.16;c.drawImage(atlas,...atlasRect(MATERIALS.wallConcrete),x*S,0,S,S);if(!face)c.drawImage(atlas,...atlasRect(MATERIALS.wallConcrete,[0,0,1,WALL_UP]),x*S,S,S,up);c.globalAlpha=1;}
    if(face){
     // The front stays inside the wall's own square: no floor is ever hidden by it.
     const t=S+up-front,g=c.createLinearGradient(0,t,0,S+up);g.addColorStop(0,'#8f9289');g.addColorStop(.1,'#757a73');g.addColorStop(.75,'#50575a');g.addColorStop(1,'#2c3335');c.fillStyle=g;c.fillRect(x*S,t,S,front);
     if(atlas){c.globalAlpha=.25;c.drawImage(atlas,...atlasRect(MATERIALS.wallConcrete,[0,0,1,FACE]),x*S,t,S,front);c.globalAlpha=1;}
     c.fillStyle='rgba(16,22,24,.55)';c.fillRect(x*S,t+front*.78,S,1);c.fillStyle='rgba(10,14,16,.5)';c.fillRect(x*S,S+up-3,S,3);
     c.fillStyle='rgba(235,240,232,.55)';c.fillRect(x*S,t-1,S,1.5);
    }
    c.fillStyle='rgba(225,238,235,.5)';if(open(x,y-1))c.fillRect(x*S,0,S,1);if(open(x-1,y))c.fillRect(x*S,0,1.2,h);
    c.fillStyle='rgba(0,0,0,.5)';if(open(x+1,y))c.fillRect((x+1)*S-1.5,0,1.5,S+(face?up:0));
   }
  });
  made.push(scene.add.image(0,y*S-up,key).setOrigin(0,0).setScale(1/R).setDepth(depthOf(y+.5)));
 }
 const source=scene.textures.exists('painted-set')?scene.textures.get('painted-set').getSourceImage():null;
 if(source){
  const k=source.width/(sim.w*S),lift=THING_UP*S;
  things.forEach((o,i)=>{
   const x=o.x*S,y=o.y*S,w=o.w*S,h=o.h*S;
   canvas(scene,'depth-thing-'+i,w,h+lift,c=>{
    // Its own south edge, stretched down and darkened, makes the front.
    c.drawImage(source,x*k,(y+h-3)*k,w*k,3*k,0,h-1,w,lift+1);const g=c.createLinearGradient(0,h,0,h+lift);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,h,w,lift);
    c.drawImage(source,x*k,y*k,w*k,h*k,0,0,w,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,h-1,w,1);
   });
   made.push(scene.add.image(x,y-lift,'depth-thing-'+i).setOrigin(0,0).setScale(1/R).setDepth(1.4));
  });
 }
 return made;
}
