import test from 'node:test';
import assert from 'node:assert/strict';
import {bannerState,bannerEvent} from '../src/fieldBanner.js';

const field=(over={})=>bannerState({briefing:false,phase:'active',mode:'turns',round:1,stage:'player',...over});
const names={title:'Black Envelope',objective:'Recupera el expediente.'};

test('deploying a mission plays the operation caption once',()=>{
 const briefing=bannerState({briefing:true,phase:'active',mode:'turns',round:1,stage:'player'});
 assert.equal(bannerEvent(null,briefing,names),null,'no caption during the briefing');
 const intro=bannerEvent(briefing,field(),names);
 assert.deepEqual([intro.kind,intro.title,intro.detail],['intro','Black Envelope','Recupera el expediente.']);
 assert.equal(bannerEvent(null,field(),names).kind,'intro','resuming a saved mission introduces it too');
 assert.equal(bannerEvent(field(),field(),names),null,'an unchanged field stays quiet');
});
test('turn hand-over captions name the side that moves',()=>{
 const enemy=bannerEvent(field(),field({stage:'enemy'}),names);
 assert.deepEqual([enemy.tone,enemy.kicker,enemy.title],['hostile','Turno 1','Enemigo']);
 const squad=bannerEvent(field({stage:'enemy'}),field({round:2,stage:'player'}),names);
 assert.deepEqual([squad.tone,squad.kicker,squad.title],['squad','Turno 2','Escuadra']);
 assert.equal(bannerEvent(field(),field({stage:'action'}),names),null,'resolving the squad orders is not a hand-over');
 assert.equal(bannerEvent(field({stage:'action'}),field(),names),null,'finishing a move does not announce the squad again');
});
test('realtime and finished missions get no turn captions',()=>{
 assert.equal(bannerEvent(field({mode:'realtime'}),field({mode:'realtime',stage:'enemy'}),names),null);
 assert.equal(bannerEvent(field(),field({phase:'won'}),names),null);
});
