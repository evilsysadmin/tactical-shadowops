import test from 'node:test';
import assert from 'node:assert/strict';
import {CLIENT_ART_BASE,clientPortraitUrl,createClientPortrait} from '../src/clientPortraits.js';
function fakeDocument(){
 return {createElement(tag){return {tag,dataset:{},children:[],hidden:false,setAttribute(){},append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}},remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}};}};
}
test('every canonical contact resolves to its exact versioned R2 key',()=>{
 assert.match(clientPortraitUrl('Rook'),/art\/clients\/rook-portrait.*\.webp$/);
 for(const client of ['Mantis','Iris','Cipher'])assert.equal(clientPortraitUrl(client),CLIENT_ART_BASE+client.toLowerCase()+'-portrait.webp');
 for(const client of ['Unknown','__proto__','constructor',null])assert.equal(clientPortraitUrl(client),null);
});
test('local fallback is present until the portrait loads successfully',()=>{
 const frame=createClientPortrait('Rook',fakeDocument()),[mark,img]=frame.children;
 assert.equal(frame.dataset.artState,'loading');assert.equal(mark.textContent,'R');assert.equal(img.hidden,true);
 img.onload();
 assert.equal(frame.dataset.artState,'ready');assert.equal(mark.hidden,true);assert.equal(img.hidden,false);
});
test('unavailable R2 art keeps the letter and unknown clients do not request art',()=>{
 const frame=createClientPortrait('Iris',fakeDocument()),[mark,img]=frame.children;img.onerror();
 assert.equal(frame.dataset.artState,'fallback');assert.equal(frame.children.length,1);assert.equal(mark.textContent,'I');assert.equal(mark.hidden,false);
 const unknown=createClientPortrait('constructor',fakeDocument());
 assert.equal(unknown.children.length,1);assert.equal(unknown.children[0].textContent,'?');
});
