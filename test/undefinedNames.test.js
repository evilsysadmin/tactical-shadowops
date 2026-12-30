import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {parseAst} from 'rollup/parseAst';
// The bundler lets a name nobody declared or imported through, and it only
// breaks when a player opens that screen. This reads every module for them.
const PAGE=new Set('window document navigator location localStorage sessionStorage history screen self matchMedia requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback getComputedStyle alert confirm prompt innerWidth innerHeight devicePixelRatio Image Audio AudioContext OfflineAudioContext Path2D OffscreenCanvas createImageBitmap indexedDB caches HTMLElement HTMLDialogElement HTMLImageElement HTMLCanvasElement HTMLInputElement HTMLSelectElement HTMLButtonElement HTMLTextAreaElement HTMLDetailsElement Element Node DOMParser DOMRect DOMPoint FileReader File MutationObserver ResizeObserver IntersectionObserver PointerEvent MouseEvent KeyboardEvent TouchEvent CSS ImageData visualViewport scrollTo addEventListener removeEventListener dispatchEvent arguments undefined FontFace Option'.split(' '));
function undeclared(source){
 const declared=new Set(),used=new Map();
 const bind=n=>{if(!n)return;if(n.type==='Identifier')declared.add(n.name);else if(n.type==='ObjectPattern')n.properties.forEach(p=>bind(p.value??p.argument));else if(n.type==='ArrayPattern')n.elements.forEach(bind);else if(n.type==='AssignmentPattern')bind(n.left);else if(n.type==='RestElement')bind(n.argument);};
 const walk=(n,parent,key)=>{
  if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>walk(x,parent,key));return;}if(!n.type)return;
  if(n.type==='VariableDeclarator')bind(n.id);
  if(/^(Function|ArrowFunction|Class)/.test(n.type)){bind(n.id);n.params?.forEach(bind);}
  if(n.type==='CatchClause')bind(n.param);
  if(/^Import.*Specifier$/.test(n.type)){declared.add(n.local.name);return;}
  if(n.type==='ExportNamedDeclaration'&&n.source||n.type==='ExportAllDeclaration'||n.type==='MetaProperty')return;
  if(n.type==='Identifier'){
   const named=parent&&(key==='property'&&!parent.computed||key==='key'&&!parent.computed||key==='label'||key==='exported');
   if(!named)used.set(n.name,n.start);return;
  }
  for(const [k,v] of Object.entries(n))if(k!=='type'&&v&&typeof v==='object')walk(v,n,k);
 };
 walk(parseAst(source),null,null);
 return [...used].filter(([name])=>!declared.has(name)&&!PAGE.has(name)&&!(name in globalThis)).map(([name,at])=>name+' (line '+source.slice(0,at).split('\n').length+')');
}
test('it notices a missing import and nothing else',()=>{
 assert.deepEqual(undeclared("import {a} from './a.js';const {b:c,...d}=a;export const f=({x},[y=1])=>x.zz+y+c+d.q+{k:1}.k+MISSING;"),['MISSING (line 1)']);
});
test('no module uses a name it never declared or imported',()=>{
 const bad=readdirSync(new URL('../src/',import.meta.url)).filter(f=>f.endsWith('.js')&&!f.endsWith('.test.js')).flatMap(f=>undeclared(readFileSync(new URL('../src/'+f,import.meta.url),'utf8')).map(n=>f+': '+n));
 assert.deepEqual(bad,[]);
});
