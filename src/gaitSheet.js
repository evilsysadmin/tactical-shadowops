// Steps for figures that were only drawn standing. Each leg of the drawing is
// swung from the hip and bent at the knee, so the person who walks is exactly
// the person who stood there: no second drawing, nothing else to download.
const ORDER=Object.freeze(['e','se','s','sw','w','nw','n','ne']);
export const GAIT_PHASES=6,GAIT_CELL=192;
const KINDS=Object.freeze({
 walk:Object.freeze({hip:.55,reach:.17,knee:.05,lift:.2,bob:.016,lean:.035,cycle:.8}),
 // Crouched: short steps, knees already bent, nothing of the lean.
 crouch:Object.freeze({hip:.62,reach:.11,knee:.02,lift:.14,bob:.012,lean:0,cycle:.55})});
export function gaitPhase(stride,kind='walk'){
 const cycle=KINDS[kind].cycle;
 return Number.isFinite(stride)&&stride>0?Math.floor(stride%cycle/cycle*GAIT_PHASES)%GAIT_PHASES:0;
}
// One leg in one phase. A foot goes back on the ground and comes forward in
// the air; the other leg does the same half a cycle later.
export function legStep(phase,leg){
 const a=2*Math.PI*(phase/GAIT_PHASES+leg/2);
 return {swing:Math.cos(a),lift:Math.max(0,-Math.sin(a))};
}
export const gaitFrames=()=>ORDER.flatMap((dir,row)=>Array.from({length:GAIT_PHASES},(_,col)=>({name:dir+'-'+col,x:col*GAIT_CELL,y:row*GAIT_CELL,w:GAIT_CELL,h:GAIT_CELL})));
// Where the body is in its cell and the line between the two feet.
export function measureFigure(alpha,size){
 let top=size,bottom=-1;const solid=(x,y)=>alpha[y*size+x]>90;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(solid(x,y)){if(y<top)top=y;bottom=y;break;}
 if(bottom<=top)return null;
 // The widest empty stretch between the lower legs is the line that divides them.
 const height=bottom-top+1,filled=new Array(size).fill(0);let left=size,right=-1;
 for(let y=Math.round(top+height*.74);y<=bottom;y++)for(let x=0;x<size;x++)if(solid(x,y)){filled[x]++;if(x<left)left=x;if(x>right)right=x;}
 let split=(left+right)/2,best=0;
 for(let x=left,from=-1;x<=right;x++){if(filled[x]<=height*.03){if(from<0)from=x;if(x-from+1>best){best=x-from+1;split=(from+x+1)/2;}}else from=-1;}
 return {top,height,left,right,split};
}
// Paints one heading per step, so that nobody notices it being done.
export function* paintGait(source,kind='walk',doc=globalThis.document){
 const set=KINDS[kind],from=source.width/4;if(!(from>=64)||source.height!==from*2)return null;
 const canvas=doc.createElement('canvas'),probe=doc.createElement('canvas'),shade=doc.createElement('canvas');canvas.width=GAIT_CELL*GAIT_PHASES;canvas.height=GAIT_CELL*8;probe.width=probe.height=shade.width=shade.height=GAIT_CELL;
 const g=canvas.getContext('2d'),p=probe.getContext('2d',{willReadFrequently:true}),d=shade.getContext('2d'),C=GAIT_CELL;if(!g||!p||!d)return null;
 for(const [row,dir] of ORDER.entries()){
  p.clearRect(0,0,C,C);p.drawImage(source,row%4*from,Math.floor(row/4)*from,from,from,0,0,C,C);
  const data=p.getImageData(0,0,C,C).data,alpha=new Uint8Array(C*C);for(let i=0;i<alpha.length;i++)alpha[i]=data[i*4+3];
  const body=measureFigure(alpha,C);if(!body)return null;
  // The far leg of a side view is the same leg in the shade.
  d.globalCompositeOperation='copy';d.drawImage(probe,0,0);d.globalCompositeOperation='source-atop';d.fillStyle='rgba(8,10,14,.34)';d.fillRect(0,0,C,C);
  const angle=row*Math.PI/4,hx=Math.cos(angle),hy=Math.sin(angle),{top,height:H}=body,hip=Math.round(top+H*set.hip),L=top+H-hip,side=Math.abs(hx)>.9;
  for(let phase=0;phase<GAIT_PHASES;phase++){
   const x0=phase*C,y0=row*C,sink=H*set.bob*(legStep(phase,0).swing**2);
   g.save();g.beginPath();g.rect(x0,y0,C,C);g.clip();
   const leg=k=>{
    const {swing,lift}=legStep(phase,k),ink=side&&k===1?shade:probe;
    // Seen from the side both legs share one outline, so each is the whole of it.
    const sx=side?0:k?Math.floor(body.split):0,sw=side?C:k?C-sx:Math.floor(body.split);
    for(let y=hip-2;y<top+H;y+=2){
     const t=Math.max(0,(y-hip)/L),dx=hx*H*(set.reach*swing*t+set.knee*lift*Math.sin(Math.PI*t));
     const dy=sink*(1-t)-L*t*(set.lift*lift+(side?.05*swing*swing:0))+hy*H*set.reach*.42*swing*t;
     g.drawImage(ink,sx,y,sw,2,x0+sx+dx,y0+y+dy,sw,2.6);
    }
   };
   // The leg further up the screen goes behind.
   const back=side?1:legStep(phase,0).swing*hy<=0?0:1;leg(back);leg(1-back);
   for(let y=Math.max(0,top-1);y<hip+3;y+=3)g.drawImage(probe,0,y,C,3,x0+hx*H*set.lean*(1-(y-top)/(hip-top)),y0+y+sink,C,3.4);
   g.restore();
  }
  yield row;
 }
 return canvas;
}
// Sheets are painted ahead of the first step, a little per frame.
export function createGaits(){
 const made=new Map();let painting=false;
 const nameOf=(texture,kind)=>'gait-'+kind+'-'+texture;
 function prepare(scene,texture,kind='walk'){
  const key=nameOf(texture,kind);let sheet=made.get(key);
  if(typeof sheet==='boolean'||painting)return;
  painting=true;
  try{
   if(!sheet)made.set(key,sheet=paintGait(scene.textures.get(texture).getSourceImage(),kind));
   const step=sheet.next();if(!step.done)return;
   if(step.value){const atlas=scene.textures.addCanvas(key,step.value);for(const f of gaitFrames())atlas.add(f.name,0,f.x,f.y,f.w,f.h);}
   made.set(key,!!step.value);
  }catch(error){made.set(key,false);console.warn('[gait]',texture,error);}
 }
 return {
  // One step of painting per frame, whoever is asking.
  frame(){painting=false;},prepare,
  pose(scene,texture,heading,stride,kind='walk'){
   prepare(scene,texture,kind);
   return made.get(nameOf(texture,kind))===true?{texture:nameOf(texture,kind),frame:heading+'-'+gaitPhase(stride,kind)}:null;
  }
 };
}
