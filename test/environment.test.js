import test from 'node:test';import assert from 'node:assert/strict';import {floorKind,tileNoise,exposedEdges,drawEnvironment,wallFaces,ambientLight,UNLIT_SHADE,bakeEnvironment,floorContactShadows,surfaceWear,floorLightGrade,wallFinish,roomSkirting} from '../src/environment.js';import {MAP,makeSim} from '../src/sim.js';
test('floor zones and grain are deterministic',()=>{assert.equal(floorKind(4,3),'concrete');assert.equal(floorKind(4,9),'service');assert.equal(floorKind(14,3),'office');assert.equal(floorKind(14,9),'archive');assert.equal(tileNoise(2,3,4),tileNoise(2,3,4));assert.ok(tileNoise(2,3,4)>=0&&tileNoise(2,3,4)<1);assert.notEqual(tileNoise(2,3,4),tileNoise(2,3,5));});
test('wall edges follow collision map, including adjacent door openings',()=>{const s=makeSim(MAP);assert.equal(exposedEdges(s.cell,10,3).south,true);assert.equal(exposedEdges(s.cell,10,2).south,false);});
test('static scene renders using graphics primitives without mutating simulation',()=>{const s=makeSim(MAP),before=JSON.stringify(s.state);let calls=0;const g=new Proxy({}, {get:()=> (...args)=>{assert.ok(args.every(Number.isFinite));calls++;}});drawEnvironment(g,s,48);assert.ok(calls>1000);assert.equal(JSON.stringify(s.state),before);});

test('slim wall faces remain inside blocked tile and only mark exposed edges',()=>{const faces=wallFaces({north:true,east:true,south:false,west:false},48);assert.equal(faces.length,2);for(const face of faces){for(const [x,y,w,h] of [face.rect,face.highlight]){assert.ok(x>=0&&y>=0&&x+w<=48&&y+h<=48);assert.ok(Math.min(w,h)<9);}}assert.deepEqual(wallFaces({},48),[]);});

test('ambient pools are bounded, room-local and fade with distance',()=>{
 const center=ambientLight(13.5,4.5),far=ambientLight(17.5,4.5),other=ambientLight(9.5,4.5);
 assert.ok(center.alpha>far.alpha&&center.alpha<=.34);
 assert.equal(far.alpha,0);assert.equal(other.alpha,0);
 assert.notEqual(center.color,ambientLight(17.5,9.5).color);
});
test('static environment bakes once into a single image and retains fallback',()=>{
 const sim=makeSim(MAP);for(const supported of [true,false]){
  let baked=0,destroyed=0,images=0;
  const g=new Proxy({}, {get:(_,key)=>key==='setDepth'?()=>g:key==='generateTexture'?()=>{baked++;if(!supported)throw Error('unsupported');}:key==='destroy'?()=>{destroyed++;}:()=>{}});
  const image={setOrigin(){return this;},setDepth(){return this;}};
  const scene={add:{graphics:()=>g,image:()=>{images++;return image;}},textures:{exists:()=>supported}};
  const result=bakeEnvironment(scene,sim,48);
  assert.equal(baked,1);assert.equal(result.baked,supported);assert.equal(destroyed,supported?1:0);assert.equal(images,supported?1:0);assert.equal(result.layer,supported?image:g);
 }
});

test('contact shadow strips stay within floor footprint and fade away from wall',()=>{
 const cell=(x,y)=>x===2&&y===1?'#':'.';
 const shadows=floorContactShadows(cell,2,2,48);
 assert.equal(shadows.length,8);
 for(const [i,s] of shadows.entries()){
  const [x,y,w,h]=s.rect;
  assert.ok(x>=0&&y>=0&&x+w<=48&&y+h<=48);
  assert.ok(s.alpha>0&&s.alpha<=.16);
  if(i)assert.ok(s.alpha<shadows[i-1].alpha);
 }
 assert.deepEqual(floorContactShadows(()=>'.',2,2,48),[]);
});
test('diagonal contact does not create a shadow strip across an open doorway',()=>{
 const cell=(x,y)=>x===1&&y===1?'#':'.';
 const shadows=floorContactShadows(cell,2,2,48);
 assert.equal(shadows.length,1);
 assert.deepEqual(shadows[0].rect,[0,0,48*.12,48*.12]);
});

test('room-specific static wear is deterministic, bounded and low contrast',()=>{
 for(const kind of ['concrete','service','office','archive','datacenter','cleanroom'])for(const S of [24,48,96])for(let x=0;x<8;x++)for(let y=0;y<8;y++){
  const marks=surfaceWear(kind,x,y,S);assert.deepEqual(marks,surfaceWear(kind,x,y,S));assert.ok(marks.length>0&&marks.length<=7);
  for(const {rect:[u,v,w,h],alpha,color} of marks){assert.ok(u>=0&&v>=0&&w>0&&h>0&&u+w<=S&&v+h<=S);assert.ok(alpha>0&&alpha<=.25);assert.ok(Number.isInteger(color));}
 }
 assert.notDeepEqual(surfaceWear('office',3,4,48),surfaceWear('service',3,4,48));
 assert.notDeepEqual(surfaceWear('concrete',3,4,48),surfaceWear('concrete',4,4,48));
});

test('baked cinematic grading enhances authored lights without creating new pools or changing simulation illumination',()=>{
 const center=ambientLight(13.5,4.5),outside=ambientLight(17.5,4.5),other=ambientLight(9.5,4.5),before=JSON.stringify(center);
 const lit=floorLightGrade(center),dark=floorLightGrade(outside);
 assert.ok(lit.glow>center.alpha&&lit.glow<=.48);assert.equal(lit.color,center.color);
 assert.ok(lit.shade<dark.shade&&dark.shade<=UNLIT_SHADE);assert.equal(dark.glow,0);
 assert.equal(floorLightGrade(other).glow,0);assert.equal(JSON.stringify(center),before);
 for(const a of [0,.01,.1,.2,.34,1,-1,NaN]){const g=floorLightGrade({alpha:a,color:123});assert.ok(g.glow>=0&&g.glow<=.48&&g.shade>=0&&g.shade<=UNLIT_SHADE);}
});

test('wall face relief stays within existing collision footprint at every orientation and scale',()=>{
 for(const S of [24,48,96])for(const face of wallFaces({north:true,east:true,south:true,west:true},S)){
  const [fx,fy,fw,fh]=face.rect,marks=wallFinish(face,3,7);
  assert.deepEqual(marks,wallFinish(face,3,7));assert.equal(marks.length,5);
  assert.deepEqual(marks[0].rect,face.rect);
  for(const {rect:[x,y,w,h],color,alpha} of marks){
   assert.ok(x>=fx&&y>=fy&&w>0&&h>0&&x+w<=fx+fw+1e-8&&y+h<=fy+fh+1e-8);
   assert.ok(Number.isInteger(color)&&alpha>0&&alpha<=1);
  }
  assert.notDeepEqual(wallFinish(face,3,7),wallFinish(face,4,7));
 }
});

test('room-specific skirting follows solid walls without crossing door openings or partitions',()=>{
 const cell=(x,y)=>x===2&&y===2?'.':x===2&&y===1?'#':x===3&&y===2?'D':x===2&&y===3?'#':'.';
 const partition=(x,y)=>x===2&&y===3;
 for(const S of [24,48,96]){
  const marks=roomSkirting(cell,2,2,S,'office',partition);
  assert.equal(marks.length,3);assert.notDeepEqual(marks,roomSkirting(cell,2,2,S,'datacenter',partition));
  for(const {rect:[x,y,w,h],alpha} of marks){assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=S+1e-8&&y+h<=S+1e-8);assert.ok(y+h<=S*.096);assert.ok(alpha>0&&alpha<=.60);}
  assert.deepEqual(roomSkirting(cell,3,2,S,'office'),[]);
  assert.deepEqual(roomSkirting(cell,2,3,S,'office',partition),[]);
  assert.deepEqual(roomSkirting(()=>'.',2,2,S,'office'),[]);
  const all=roomSkirting((x,y)=>x===2&&y===2?'.':'#',2,2,S,'cleanroom');assert.equal(all.length,12);
  for(const {rect:[x,y,w,h]} of all)assert.ok(x>=-1e-8&&y>=-1e-8&&x+w<=S+1e-8&&y+h<=S+1e-8);
 }
});
