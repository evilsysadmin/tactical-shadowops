import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPlayerNotes} from '../scripts/check-player-notes-decision.mjs';
const a={id:'earlier',kind:'fix',text:'Corrección anterior.'};
const b={id:'next',kind:'improvement',text:'Mejora del menú.'};
const journal='src/playerReleaseJournal.js';
const defaults={paths:['src/menu.js'],baseEntries:[a],entries:[a],body:''};
const review=options=>reviewPlayerNotes({...defaults,...options});

test('visible source or assets demand an explicit decision',()=>{
  for(const path of ['src/menu.js','public/art/menu.webp','index.html']){
    assert.equal(review({paths:[path]}),'missing-decision');
  }
  assert.equal(review({paths:['docs/README.md','test/menu.test.js','.github/workflows/ci.yml']}),'not-player-facing');
});
test('a stable new entry in the changed journal is required, not a recycled ID',()=>{
  assert.equal(review({paths:['src/menu.js',journal],entries:[b,a]}),'new-note');
  assert.equal(review({paths:['src/menu.js',journal],entries:[{...a,text:'Texto corregido.'}]}),'missing-decision');
  assert.equal(review({entries:[b,a]}),'missing-decision');
  assert.equal(review({paths:[journal],entries:[b,a]}),'not-player-facing');
});
test('reviewed internal change can declare a reason without weakening validation',()=>{
  assert.equal(review({body:'Player notes: none - Internal refactor; rendering is unchanged.'}),'explicitly-no-player-change');
  for(const body of ['Player notes: none','Player notes: none - no','Player notes: none - Internal change with no UI effect.\nPlayer notes: none - Other conflicting declaration.']){
    assert.equal(review({body}),'missing-decision');
  }
  assert.equal(review({paths:['src/menu.js',journal],entries:[b,a],body:'Player notes: none - Internal refactor; rendering is unchanged.'}),'conflicting-decision');
  assert.equal(review({entries:[a,a],body:'Player notes: none - Internal refactor; rendering is unchanged.'}),'invalid-journal');
});
