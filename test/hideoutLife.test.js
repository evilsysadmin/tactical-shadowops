import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountHideoutLife} from '../src/hideoutLife.js';
test('the living hideout is one silent layer over the picture, mounted once, still for whoever asks for it',()=>{
 let placed=null;const node=()=>({children:[],attrs:{},style:{},setAttribute(k,v){this.attrs[k]=v;},append(n){this.children.push(n);}}),doc={createElement:node};
 const scene={ownerDocument:doc,querySelector:q=>q==='#hideout-art'?{after:n=>{placed=n;}}:placed};
 const box=mountHideoutLife(scene);assert.equal(placed,box);assert.equal(box.attrs['aria-hidden'],'true');assert.ok(box.children.length>20);assert.ok(box.children.every(n=>n.className.startsWith('life-')&&!/NaN|undefined/.test(n.style.cssText)));
 assert.equal(mountHideoutLife(scene),null);assert.equal(mountHideoutLife(null),null);
 const css=readFileSync(new URL('../src/hideoutLife.css',import.meta.url),'utf8');assert.match(css,/pointer-events:none/);assert.ok(css.indexOf('animation:life')>css.indexOf('prefers-reduced-motion:no-preference'));
});
