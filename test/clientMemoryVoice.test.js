import test from 'node:test';
import assert from 'node:assert/strict';
import {clientMemoryVoice} from '../src/clientMemoryVoice.js';
import {clientDossierCopy} from '../src/mercenaryDossiers.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const rook='rook-warehouse',docks='rook-docks',mantis='mantis-helix';
const entry=(id,run,success,paid=success?90:0)=>({id,run,success,paid});
const wallet=(recent=[],completed=0,attempts=recent.length)=>({issued:10,settled:10,mercenary:{reputation:100,clients:{Rook:{attempts,completed,recent}}}});
test('global reputation and other clients never manufacture a patron relationship',()=>{
 const w=wallet([entry(rook,1,true)],1);
 assert.equal(clientMemoryVoice(w,'Rook').tone,'good');
 assert.equal(clientMemoryVoice(w,'Iris').tone,'first');
 assert.equal(clientMemoryVoice(w,'Mantis').last,null);
 assert.equal(clientMemoryVoice(w,'unknown'),null);
 assert.equal(clientMemoryVoice({mercenary:{reputation:100}},'Rook').tone,'first');
});
test('tone reflects actual latest failure and lifetime track record',()=>{
 assert.equal(clientMemoryVoice(wallet([entry(docks,2,false),entry(rook,1,true)],1),'Rook').tone,'bad');
 assert.equal(clientMemoryVoice(wallet([entry(docks,2,true),entry(rook,1,true)],2),'Rook').tone,'trusted');
 assert.equal(clientMemoryVoice(wallet([entry(docks,2,false),entry(rook,1,false)],0),'Rook').tone,'strained');
 assert.equal(clientMemoryVoice(wallet([],2,2),'Rook').last,null);
 assert.equal(clientMemoryVoice(wallet([],2,2),'Rook').tone,'trusted');
});
test('invalid recent history cannot trigger a last-mission claim',()=>{
 const invalid=wallet([entry(mantis,1,true),entry(rook,99,true)],1);
 assert.equal(clientMemoryVoice(invalid,'Rook').tone,'first');
 assert.equal(clientMemoryVoice(invalid,'Rook').last,null);
});
test('persistent closure remains usable even outside the recent history window',()=>{
 const w=wallet([],1,1);
 w.mercenary.closed={[rook]:entry(rook,1,true)};
 const voice=clientMemoryVoice(w,'Rook');
 assert.equal(voice.tone,'good');
 assert.equal(voice.last.title,'Documentación extraviada');
 assert.equal(clientDossierCopy(SIDE_JOBS.find(j=>j.id===docks),w).voice,voice.message);
});
test('authored Helix consequences retain priority over ordinary client memory',()=>{
 const w={issued:5,settled:5,mercenary:{story:{helix:{run:3,choice:'cipher',completedRun:5}},clients:{Mantis:{attempts:1,completed:1,recent:[entry(mantis,3,true,300)]}}}};
 assert.match(clientDossierCopy(SIDE_JOBS.find(j=>j.id===mantis),w).voice,/no habrá anticipos ni contraofertas/);
});
