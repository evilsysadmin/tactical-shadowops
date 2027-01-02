import test from 'node:test';
import assert from 'node:assert/strict';
import {MAX_DRAWER_CASH,createDrawers,drawerCash,drawerValuables,noteText} from '../src/rummage.js';
import {SCENARIOS,scenarioById} from '../src/scenarios.js';
const make=(id='bank-v1',seed=5)=>scenarioById(id).make({mode:'turns',encounterTier:'private',encounterSeed:seed});
const beside=(s,i)=>{const d=s.state.drawers[i],a=s.state.agents[0];for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]])if(!s.geometry.blocked(d.x+dx,d.y+dy,'navigation')){Object.assign(a,{x:d.x+dx,y:d.y+dy,route:[],ap:a.apMax});return a;}return null;};
const give=(s,find,frame)=>{const i=s.state.drawers.findIndex((d,n)=>(!frame||d.frame===frame)&&beside(s,n));const d=s.state.drawers[i];delete d.cash;delete d.find;if(find)d.find=find;return {i,d,a:beside(s,i)};};
test('the same night hides the same things, and another night others',()=>{
 const look=s=>JSON.stringify(s.state.drawers);assert.equal(look(make()),look(make()));assert.notEqual(look(make()),look(make('bank-v1',6)));
 let most=0,empty=0,all=0;for(const sc of SCENARIOS)for(let seed=1;seed<30;seed++){let s;try{s=make(sc.id,seed);}catch{continue;}for(const d of s.state.drawers??[]){all++;if(!d.cash&&!d.find)empty++;d.open=true;}most=Math.max(most,drawerCash(s.state));}
 assert.ok(all>1000);assert.ok(empty/all>.2&&empty/all<.55,String(empty/all));assert.ok(most<320,'searching never pays more than working: '+most);
});
test('a drawer is opened from beside it, once, and costs its points',()=>{
 const s=make(),i=s.state.drawers.findIndex((d,n)=>d.frame==='desk'&&beside(s,n)),a=beside(s,i),d=s.state.drawers[i];d.cash=12;delete d.find;const ap=a.ap;
 assert.equal(drawerCash(s.state),0);assert.ok(s.rummage(0,i));assert.equal(a.ap,ap-1);assert.equal(drawerCash(s.state),12);assert.equal(s.previewRummage(0,i).reason,'looted');assert.equal(s.rummage(0,i),false);assert.equal(s.previewUndo?.()?.ok??false,false,'nobody forgets what was inside');
 const far=s.state.drawers.findIndex(o=>!o.open&&Math.hypot(o.x-a.x,o.y-a.y)>3);assert.equal(s.previewRummage(0,far).reason,'none');
});
test('what is inside can be used at once',()=>{
 for(const [find,check] of [['keycard',s=>s.state.keycards===1],['routes',s=>s.state.security.patrolsRevealed===true],['watch',s=>drawerValuables(s.state)[0]==='watch']]){const s=make(),{i}=give(s,find);assert.ok(s.rummage(0,i),find);assert.ok(check(s),find);}
 for(const key of ['smoke','lure']){const s=make(),{i,a}=give(s,key),had=a[key+'s'];assert.ok(s.rummage(0,i));assert.equal(a[key+'s'],had+1);}
 const s=make(),{i,a}=give(s,'medkit');a.loadout.medkits=3;assert.ok(s.rummage(0,i));assert.equal(a.loadout.medkits,3);assert.ok(s.state.message.includes('no cabe'));
});
test('a note warns of what is coming, and a safe is not opened in silence',()=>{
 const s=make(),{i,d}=give(s,'tip');s.state.night=[{id:'storm',round:8}];assert.ok(noteText(s.state,d).includes('tormenta'));assert.ok(s.rummage(0,i));assert.ok(s.state.message.includes('tormenta'));
 s.state.night[0].began=8;assert.ok(!noteText(s.state,d).includes('tormenta'));
 const t=make(),n=t.state.drawers.findIndex((o,k)=>o.frame==='safe'&&beside(t,k));assert.ok(n>=0);beside(t,n);const noises=t.state.noiseCount;assert.equal(t.previewRummage(0,n).ap,3);assert.ok(t.rummage(0,n));assert.equal(t.state.noiseCount,noises+1);assert.ok(drawerCash(t.state)<=MAX_DRAWER_CASH);
});
test('a save keeps what was opened, an old one brings nothing, a forged one is refused',()=>{
 const s=make(),{i,d}=give(s,'watch');s.rummage(0,i);const snap=JSON.parse(JSON.stringify(s.snapshot())),b=make();assert.ok(b.restore(snap));assert.deepEqual(drawerValuables(b.state),['watch']);
 const old=JSON.parse(JSON.stringify(snap));delete old.state.drawers;const c=make();assert.ok(c.restore(old));assert.equal(drawerCash(c.state),0);assert.ok(c.state.drawers.every(o=>o.open));
 const bad=JSON.parse(JSON.stringify(snap));bad.state.drawers[0].find='bazooka';assert.equal(make().restore(bad),false);
 d.cash=99999;assert.ok(drawerCash(s.state)<=MAX_DRAWER_CASH);assert.deepEqual(createDrawers([{x:1,y:1,frame:'sofa'}],1),[]);
});
// A patrolling rival two steps from where the drawer was opened, looking at it.
function passerBy(s,d,front){
 const g=s.state.guards.find(o=>o.hp>0&&!o.dog);for(const o of s.state.guards)if(o!==g)Object.assign(o,{hp:0,mode:'down',stashed:true,discovered:true,missed:true,route:[]});
 for(const [dx,dy] of [[0,2],[2,0],[-2,0],[0,-2],[0,1],[1,0],[-1,0],[0,-1]]){const p={x:front.x+dx,y:front.y+dy};if((p.x!==d.x||p.y!==d.y)&&!s.geometry.blocked(p.x,p.y,'navigation')&&s.sight(p,front)){Object.assign(g,{...p,angle:Math.atan2(front.y-p.y,front.x-p.x),mode:'patrol',route:[],points:[[Math.floor(p.x),Math.floor(p.y)]],index:0,engaged:false});delete g.dozing;delete g.break;break;}}
 for(const a of s.state.agents)Object.assign(a,{x:1.5,y:1.5,hidden:0,route:[]});return g;
}
const pass=s=>{s.endTurn();for(let i=0;i<4&&s.state.turn.stage==='enemy';i++)s.tick(.02);};
test('whoever passes by sees the mess, unless it was left as it was',()=>{
 for(const tidy of [false,true]){
  const s=make(),{i,d,a}=give(s,'watch','desk'),front={x:a.x,y:a.y},ap=a.ap;assert.ok(s.rummage(0,i,tidy));assert.equal(a.ap,ap-(tidy?2:1));assert.equal(d.front!==undefined,!tidy);
  const g=passerBy(s,d,front);pass(s);assert.equal(!!d.noticed,!tidy);assert.equal(g.why,tidy?undefined:'drawer');if(!tidy){assert.equal(g.mode,'investigate');assert.match(s.state.message,/registrado/);assert.ok(!g.alerted);}
 }
});
test('a forced safe cannot be tidied and puts him on his guard; a save keeps it',()=>{
 const s=make(),{i,d,a}=give(s,'watch','safe'),front={x:a.x,y:a.y};assert.equal(s.previewRummage(0,i,true),null);assert.ok(s.rummage(0,i));const g=passerBy(s,d,front);pass(s);assert.equal(g.why,'safe');assert.equal(g.alerted,true);
 const snap=JSON.parse(JSON.stringify(s.snapshot()));assert.ok(make().restore(snap));snap.state.drawers[i].front={x:'a'};assert.equal(make().restore(snap),false);
});
