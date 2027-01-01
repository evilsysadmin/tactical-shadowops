import test from 'node:test';
import assert from 'node:assert/strict';
import {RIVALS,rivalMessages,rivalTonight,rivalsKnown,rivalsLeft,whoElse} from '../src/rivalCrew.js';
import {faceById,faceTonight,faceLine} from '../src/oldFaces.js';
const base=(extra={})=>({version:1,issued:9,settled:9,clock:0,mercenary:{reputation:40},...extra});
const gone=[{id:'rook-warehouse',run:7},{id:'iris-hotel-guest',run:9}],title=id=>({'rook-warehouse':'La carpeta','iris-hotel-guest':'Late check-out'})[id];
test('nobody has heard of them until they get somewhere first',()=>{
 assert.equal(rivalsKnown(base()),false);assert.equal(whoElse(base()),'otra gente');assert.deepEqual(rivalMessages(base(),title),[]);
 const r=base({rush:{gone}});assert.ok(rivalsKnown(r));assert.equal(whoElse(r),RIVALS.name);
});
test('each job taken is gloated about once, in order, and never rewritten',()=>{
 const r=base({rush:{gone}}),said=rivalMessages(r,title);assert.equal(said.length,2);assert.match(said[0].text,/La carpeta/);assert.match(said[1].text,/Late check-out/);assert.deepEqual(said,rivalMessages(r,title));
 assert.equal(rivalMessages(r,()=>null).length,0,'an unknown job says nothing');
});
test('one may be inside on a job in a hurry, and only then',()=>{
 const job={id:'rook-warehouse-mark',scenario:'warehouse-v1',client:'Rook'},hurry={id:job.id,since:0,hours:20,gone};let seen=0;
 for(let run=10;run<60;run++){
  assert.equal(rivalTonight(base({rush:{gone}}),job,run),null);assert.equal(rivalTonight(base({rush:{id:job.id,since:0,hours:20}}),job,run),null,'they have not met the crew yet');
  const who=rivalTonight(base({rush:hurry}),job,run);if(who){seen++;assert.ok(faceById(who));assert.equal(faceTonight(base({rush:hurry}),job,run).id,who);}
 }
 assert.ok(seen>12&&seen<45,String(seen));
});
test('they remember, they mourn, and the dead neither write nor turn up',()=>{
 const met=(mirlo,salitre)=>base({rush:{gone},mercenary:{reputation:40,faces:{...(mirlo?{mirlo:{run:8,end:mirlo}}:{}),...(salitre?{salitre:{run:9,end:salitre}}:{})}}});
 assert.ok(rivalMessages(met('down'),title).some(m=>m.from==='mirlo'&&/alias/.test(m.text)));
 const one=met('dead');assert.deepEqual(rivalsLeft(one),['salitre']);assert.ok(rivalMessages(one,title).some(m=>m.from==='salitre'&&/Mirlo/.test(m.text)));assert.ok(rivalMessages(one,title).filter(m=>m.run>8).every(m=>m.from!=='mirlo'));
 const none=met('dead','dead');assert.equal(whoElse(none),'otra gente');
 for(let run=12;run<40;run++)assert.notEqual(rivalTonight({...one,rush:{id:'x-job',since:0,hours:9,gone}},{id:'x-job'},run),'mirlo');
 assert.match(faceLine({face:{id:'mirlo',last:'up'}}),/tarde/);
});
