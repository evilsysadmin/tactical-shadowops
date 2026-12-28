import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitiativeStrip} from '../src/initiativeStrip.js';
const css=readFileSync(new URL('../src/fieldPaper.css',import.meta.url),'utf8');
test('the line over the field stays on one row however long the news is',()=>{
 assert.match(css,/#status\{min-width:0;white-space:nowrap;\}/);
 assert.match(css,/\.status-message\{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;/);
});
test('the order of the turns is placed under the cards and at the edge of the field',()=>{
 const vars={},rects={'squad-hud':{height:160,bottom:174},game:{width:900,left:273}};
 const node=()=>({dataset:{},style:{setProperty:(k,v)=>{vars[k]=v;}},setAttribute(){},append(){},replaceChildren(){}});
 const doc={createElement:node,getElementById:id=>({getBoundingClientRect:()=>rects[id]})};
 const host={ownerDocument:doc,append(){},getBoundingClientRect:()=>({top:4,left:4})};
 const strip=createInitiativeStrip(host);strip.update([]);assert.deepEqual(vars,{});
 const entry=[{side:'squad',index:0,state:'now',name:'Vega',speed:6,art:null}];
 strip.update(entry);assert.deepEqual(vars,{'--under-squad':'178px','--field-edge':'273px'});
 rects['squad-hud'].bottom=200;strip.update(entry);assert.equal(vars['--under-squad'],'204px');
});
