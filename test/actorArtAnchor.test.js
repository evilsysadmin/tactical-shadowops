import test from 'node:test';
import assert from 'node:assert/strict';
import {actorArtOriginX} from '../src/actorArtAnchor.js';
const headings=['e','se','s','sw','w','nw','n','ne'];
test('all calibrated origins are bounded and every heading uses one walk origin across phases',()=>{
 let corrected=0;
 for(const actor of ['vega','echo'])for(const state of ['idle','walk','aim'])for(const family of ['pistol','smg','rifle'])for(const dir of headings){
  const key='premium-'+state+'-'+actor+'-'+family;
  const frames=state==='walk'?[0,1,2,3].map(p=>dir+'-'+p):[dir];
  const values=frames.map(f=>actorArtOriginX(key,f));
  for(const x of values)assert.ok(Math.abs(x-.5)<=12/256);
  assert.ok(values.every(x=>x===values[0]));
  if(values[0]!==.5)corrected++;
 }
 assert.ok(corrected>0);
});
test('canonical anchors, guard art, malformed frames and legacy art remain centered',()=>{
 for(const texture of ['premium-idle-vega','premium-idle-echo','premium-idle-guard','premium-vega','__proto__',null])assert.equal(actorArtOriginX(texture,'e'),.5);
 for(const frame of ['e','e-4','xx-0',undefined])assert.equal(actorArtOriginX('premium-walk-vega-pistol',frame),.5);
 assert.equal(actorArtOriginX('premium-aim-echo-rifle','e-0'),.5);
 assert.equal(actorArtOriginX('premium-aim-echo-rifle','e'),.5+12/256);
 assert.equal(actorArtOriginX('premium-aim-echo-rifle','w'),.5-12/256);
});
