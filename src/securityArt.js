// Cosmetic hardware silhouettes and integrated status lights, using only
// the same device states already rendered on the tactical board.
const cyan=0x8fd3ff,green=0x6bd69a,amber=0xe6c578,red=0xff6b6b,off=0x637078;
export function securityArtState(kind,device){
 if(kind==='sensor')return device.destroyed?{state:'destroyed',color:off}:!device.active?{state:'off',color:off}:device.jamRounds>0?{state:'jammed',color:amber}:device.alerted?{state:'alert',color:red}:{state:'active',color:cyan};
 if(device.hacked)return {state:'disabled',color:kind==='breaker'?off:green};
 return {state:'active',color:kind==='alarm'||kind==='lock'?red:kind==='terminal'?cyan:amber};
}
export function drawSecurityHardware(g,kind,device,S,pulse=.5){
 const x=device.x*S,y=device.y*S,k=S/48,{state,color}=securityArtState(kind,device);
 const rect=(u,v,w,h,c,alpha=1)=>{g.fillStyle(c,alpha);g.fillRect(x+u*k,y+v*k,w*k,h*k);};
 const dot=(u,v,r,c,alpha=1)=>{g.fillStyle(c,alpha);g.fillCircle(x+u*k,y+v*k,r*k);};
 const casing=(w,h)=>{rect(-w/2,-h/2,w,h,0x10191f);rect(-w/2+1,-h/2+1,w-2,2,0x81949a,.8);rect(-w/2+1,h/2-3,w-2,2,0x080f14);};
 const p=Math.max(0,Math.min(1,Number.isFinite(pulse)?pulse:.5));
 if(kind==='sensor'){
  casing(16,12);rect(-5,-4,10,8,0x394b54);dot(0,0,3.8,color,.95);dot(0,-1,1.3,0xe1e9e9,.6);
  rect(-7,4,3,2,0x98a4a7);rect(4,4,3,2,0x98a4a7);
  if(state==='jammed'){const remaining=Math.min(3,Math.max(0,Math.floor(device.jamRounds)));for(let i=0;i<3;i++)rect(-7+5*i,-11,4,2,i<remaining?amber:off,.95);}
  if(state==='destroyed'){g.lineStyle(1.5*k,0x181b1c,1);g.lineBetween(x-5*k,y-4*k,x+5*k,y+4*k);g.lineBetween(x+5*k,y-4*k,x-5*k,y+4*k);}
 }else if(kind==='terminal'){
  casing(24,20);rect(-9,-7,18,11,0x233d48);rect(-8,-6,16,9,color,state==='disabled'?.6:.35+p*.3);
  rect(-6,-3,10,1,0xc0e8df,.8);rect(-6,0,6,1,0xc0e8df,.7);
  for(const u of [-7,-2,3])rect(u,5,4,2,0x8c9da1,.8);
  dot(9,7,1.5,color);
 }else if(kind==='computer'){
  casing(22,16);rect(-8,-5,16,8,color,state==='disabled'?.65:.35+p*.25);
  rect(-6,-3,12,1,0xdbe2d2,.6);rect(-2,8,4,3,0x72838a);rect(-7,11,14,2,0x53646d);
 }else if(kind==='alarm'){
  casing(18,22);dot(0,-3,6,0x37434a);dot(0,-3,4.5,color,.85);
  for(const v of [4,7])rect(-5,v,10,1,0x89979b,.8);
 }else if(kind==='breaker'){
  casing(18,20);rect(-5,-6,10,12,0x47535a);rect(-3,state==='disabled'?1:-5,6,4,color,.9);rect(-5,7,10,1,0x8c9797,.8);
 }else if(kind==='cup'){
  // A saucer and a cup from above; once it is done there is nothing to see.
  dot(0,0,9,0xd9d2c0,.95);dot(0,0,6,0xf3eee2);dot(0,0,4.6,0x3a2317);g.lineStyle(2*k,0xf3eee2,.95);g.strokeCircle(x+8*k,y,2.6*k);if(state!=='disabled'){g.lineStyle(1.5*k,amber,.35+p*.35);g.strokeCircle(x,y,12*k);}
 }else if(kind==='haul'){
  // A case on the ground; an empty outline once it is gone.
  if(state==='disabled'){g.lineStyle(1.5*k,0x8fd6ae,.4);g.strokeRect(x-9*k,y-6*k,18*k,12*k);}
  else{rect(-10,-7,20,14,0x1d1a16,.9);rect(-9,-6,18,12,0x6a4a2c);rect(-9,-1,18,2,0x3b2817);rect(-3,-9,6,3,0xc9b27c);rect(-6,-2,3,4,0xd8c48c);rect(3,-2,3,4,0xd8c48c);g.lineStyle(1.5*k,amber,.35+p*.4);g.strokeRect(x-12*k,y-10*k,24*k,19*k);}
 }else if(kind==='deed'){
  // A chalk ring where the hand has to go, a tick once it has been.
  g.lineStyle(2*k,state==='disabled'?0x8fd6ae:amber,state==='disabled'?.55:.5+p*.4);g.strokeCircle(x,y,9*k);if(state==='disabled'){g.lineBetween(x-4*k,y,x-1*k,y+4*k);g.lineBetween(x-1*k,y+4*k,x+5*k,y-4*k);}else dot(0,0,2,amber,.5+p*.4);
 }else if(kind==='charge'){
  // Empty spot: a chalk square. Set: two sticks, a wire and a lamp.
  if(state!=='disabled'){g.lineStyle(2*k,amber,.55+p*.4);g.strokeRect(x-11*k,y-9*k,22*k,18*k);g.lineBetween(x-5*k,y,x+5*k,y);g.lineBetween(x,y-5*k,x,y+5*k);}
  else{rect(-10,-6,20,5,0xa8452f);rect(-10,1,20,5,0xa8452f);rect(-3,-8,6,16,0x22282b);dot(0,0,2.4,red,.5+p*.5);}
 }else if(kind==='lock'){
  casing(14,14);rect(-4,-4,8,3,0x687a80);rect(-4,-1,8,5,color,.8);dot(0,1.5,1.4,0x182127);
 }
}
