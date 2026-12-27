import test from 'node:test';
import assert from 'node:assert/strict';
import {mountHubGear} from '../src/hubGear.js';
const fake=()=>{
 const attrs=()=>{const a={};return {setAttribute:(k,v)=>{a[k]=String(v);},getAttribute:k=>a[k]??null};};
 const listeners={},details=[{open:false}],nodes=[];let shown=true;
 const sheet={...attrs(),dataset:{},style:{setProperty(){}},contains:t=>t==='inside',querySelectorAll:()=>details.filter(d=>d.open),getClientRects:()=>shown?[1]:[]};
 const heading={append:n=>nodes.push(n)};
 const doc={querySelector:()=>heading,getElementById:id=>id==='hub-utilities'?sheet:nodes.find(n=>n.id===id)??null,createElement:()=>({...attrs(),contains:t=>t==='gear',addEventListener(_,f){this.click=f;},getBoundingClientRect:()=>({bottom:40,right:300}),focus(){}}),addEventListener:(k,f)=>{listeners[k]=f;}};
 return {doc,nodes,details,listeners,hide:()=>{shown=false;}};
};
const event=target=>{const e={target,stopped:false,preventDefault(){},stopPropagation(){e.stopped=true;}};return e;};
test('the gear opens the sheet, and a click elsewhere only puts it away',()=>{
 globalThis.innerWidth??=1340;const f=fake(),gear=mountHubGear(f.doc);assert.equal(mountHubGear(f.doc),null);
 f.nodes[0].click();assert.equal(gear.open(),true);f.listeners.click(event('inside'));assert.equal(gear.open(),true);
 f.details[0].open=true;const outside=event('room');f.listeners.click(outside);assert.equal(outside.stopped,true);assert.equal(gear.open(),false);assert.equal(f.details[0].open,false);
});
test('once a briefing covers the hideout, the first click there is never swallowed',()=>{
 const f=fake(),gear=mountHubGear(f.doc);f.nodes[0].click();f.hide();const click=event('briefing');f.listeners.click(click);assert.equal(click.stopped,false);assert.equal(gear.open(),false);
});
