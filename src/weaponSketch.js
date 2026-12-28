import {recoilWords} from './recoil.js';
// The inspected weapon as a note from the workshop: the gun in the middle and
// what matters written beside the part it comes from.
export const conditionWords=n=>n>=95?'Impecable':n>=80?'Bien cuidada':n>=50?'Con uso':n>=30?'Muy gastada':n>=10?'Hecha polvo':'Chatarra';
export const handlingWords=n=>n>=68?'Va sola en la mano':n>=58?'Cómoda':n>=48?'Se deja llevar':'Torpe';
// A gun that jumps is told by its kick; the rest by how they sit in the hand.
export const gripWords=(handling,recoil)=>recoil>=50?recoilWords(recoil):handlingWords(handling);
export const reachWords=range=>{const n=Math.max(1,Math.round(range));return 'Fina hasta '+n+(n===1?' casilla':' casillas');};
export const roundsWords=n=>n+(n===1?' bala':' balas');
// Rough pencil strokes from each note to its part of the gun, muzzle to the right.
const STROKES=[['condition','M118 52c26-5 47 0 66 17m-9-1 9 1-2-9'],['handling','M120 140c18 5 34 3 52-8m-8-1 8 1-3 8'],['damage','M436 55c-13 1-23 6-32 16m1-9-1 9 9-1'],['range','M434 128c-24 6-49-3-68-34m-2 9 2-9 8 4'],['capacity','M262 196c-20 0-34-7-42-20m-1 9 1-9 8 4']];
export function sketchStrokes(doc=document){
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 548 222');svg.setAttribute('class','weapon-strokes');svg.setAttribute('aria-hidden','true');
 for(const [fact,d] of STROKES){const path=doc.createElementNS(ns,'path');path.setAttribute('d',d);path.setAttribute('data-stroke',fact);svg.append(path);}
 return svg;
}
// Words first, the exact figure small after them.
export function sayFact(doc,dd,words){
 const said=doc.createElement('span'),figure=doc.createElement('small');said.className='fact-said';said.textContent=words;figure.className='fact-figure';figure.append(...dd.childNodes);dd.replaceChildren(said,figure);
}
