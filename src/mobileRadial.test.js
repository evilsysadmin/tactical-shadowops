import test from 'node:test';
import assert from 'node:assert/strict';
import {mountMobileRadial} from './mobileRadial.js';

function node(){
 return {children:[],dataset:{},attrs:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){}},append(...children){this.children.push(...children);Object.defineProperty(this.children,'at',{value:undefined,configurable:true});},replaceChildren(...children){this.children=children},setAttribute(k,v){this.attrs[k]=v},focus(){this.focused=true},addEventListener(){}};
}
function fixture(ids,disabled=false){
 const options=node(),actions=node(),title=node(),hint=node(),close=node(),dialog=node();let used=0;
 const doc={createElement:()=>node(),createElementNS:()=>node()};
 Object.assign(dialog,{ownerDocument:doc,querySelector:s=>s==='h3'?title:s==='p'?hint:close,close(){this.closed=true}});
 const buttons=ids.map(id=>Object.assign(node(),{dataset:{action:id,label:id==='door'||id==='hack-device'?'Usar':id,detail:disabled?'Cortar electricidad · AP insuficientes':'Cortar electricidad · 3 AP'},onclick(){if(!disabled)used++}}));
 actions.append(...buttons);
 mountMobileRadial(dialog,options,actions,{x:100,y:100},'Vega');
 return {actions,title,hint,close,dialog,buttons,used:()=>used};
}
test('device Use is directly accessible on root, retaining its original handler and neutral focus',()=>{
 const f=fixture(['smoke','quiet','hack-device']);
 assert.equal(f.actions.children[0],f.buttons[2]);
 assert.equal(f.hint.textContent,'Cortar electricidad · 3 AP');
 assert.equal(f.actions.children.some(b=>b.dataset.contextGroup==='interact'),false);
 assert.equal(f.used(),0);assert.equal(f.close.focused,true);
 f.actions.children[0].onclick();assert.equal(f.used(),1);
});
test('blocked Use stays visible with reason; other interactions remain in their category without duplicate Use',()=>{
 const f=fixture(['door','search','quiet'],true);
 assert.equal(f.actions.children[0],f.buttons[0]);
 assert.match(f.hint.textContent,/AP insuficientes/);
 f.actions.children[0].onclick();assert.equal(f.used(),0);
 f.actions.children.find(b=>b.dataset.contextGroup==='interact').onclick();
 assert.deepEqual(f.actions.children,[f.buttons[1]]);
 f.close.onclick();assert.equal(f.actions.children[0],f.buttons[0]);assert.equal(f.used(),0);
});
test('empty ground keeps normal category hierarchy',()=>{
 const f=fixture(['move','smoke']);
 assert.equal(f.actions.children.length,2);
 assert.ok(f.actions.children.every(b=>b.dataset.contextGroup));
 assert.equal(f.hint.textContent,'Vega');
});

test('a pointed vent promotes Use to the root without duplicating it in movement',()=>{
 const f=fixture(['smoke','vent','quiet']);
 assert.equal(f.actions.children[0],f.buttons[1]);
 assert.equal(f.buttons[1].children[f.buttons[1].children.length-1].textContent,'Usar');
 f.actions.children.find(b=>b.dataset.contextGroup==='move').onclick();
 assert.deepEqual(f.actions.children,[f.buttons[2]]);
 assert.equal(f.used(),0);
});
test('hardware takes priority when a vent and hardware action overlap',()=>{
 const f=fixture(['door','vent','quiet']);assert.equal(f.actions.children[0],f.buttons[0]);
 f.actions.children.find(b=>b.dataset.contextGroup==='move').onclick();
 assert.ok(f.actions.children.includes(f.buttons[1]));
 assert.equal(f.buttons[1].children[f.buttons[1].children.length-1].textContent,'Conducto');
});


test('camera root exposes three original commands in one tap without duplicate commands',()=>{
 const f=fixture(['hack-device','camera-shot','camera-jam','smoke','quiet','reload']);
 assert.equal(f.title.textContent,'Cámara');
 assert.deepEqual(f.actions.children.slice(0,3),f.buttons.slice(0,3));
 assert.equal(f.buttons[0].children[f.buttons[0].children.length-1].textContent,'Hackear');
 assert.equal(f.actions.children.length,4);assert.equal(f.used(),0);
 f.actions.children.find(b=>b.dataset.contextGroup==='other').onclick();
 f.actions.children.find(b=>b.dataset.contextGroup==='attack').onclick();
 assert.deepEqual(f.actions.children,[f.buttons[3]]);
 f.close.onclick();f.close.onclick();
 assert.deepEqual(f.actions.children.slice(0,3),f.buttons.slice(0,3));
 assert.equal(f.used(),0);f.buttons[2].onclick();assert.equal(f.used(),1);
});
test('blocked camera actions remain visible and keep original validation',()=>{
 const f=fixture(['hack-device','camera-shot','camera-jam'],true);
 assert.deepEqual(f.actions.children,f.buttons);assert.equal(f.close.focused,true);
 for(const b of f.actions.children)b.onclick();assert.equal(f.used(),0);
});
