import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStockCounts,STOCK_COUNT_SEPARATOR} from '../src/stockCountsView.js';

function fakeDocument(){
 const make=(tag,text='')=>({tag,className:'',children:[],_text:text,
  get textContent(){return this.tag==='#text'?this._text:this.children.map(c=>c.textContent).join('');},
  set textContent(v){this.children=[];this._text=v;if(this.tag!=='#text')this.children=[make('#text',v)];},
  append(...nodes){this.children.push(...nodes);},replaceChildren(){this.children=[];}});
 const doc={createElement:tag=>{const n=make(tag);n.ownerDocument=doc;return n;},createTextNode:t=>make('#text',t)};
 return doc;
}
test('stock counts keep the joined text and wrap only between counts',()=>{
 const doc=fakeDocument(),node=doc.createElement('small');
 node.textContent='stale';
 renderStockCounts(node,['0 en propiedad','0 asignadas','0 libres']);
 assert.equal(node.textContent,'0 en propiedad · 0 asignadas · 0 libres');
 const spans=node.children.filter(c=>c.tag==='span');
 assert.deepEqual(spans.map(s=>s.textContent),['0 en propiedad','0 asignadas','0 libres']);
 assert.ok(spans.every(s=>s.className==='stock-count'));
 assert.equal(node.children.filter(c=>c.tag==='#text').map(c=>c.textContent).join('|'),[STOCK_COUNT_SEPARATOR,STOCK_COUNT_SEPARATOR].join('|'));
});
