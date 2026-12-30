import {assetUrl} from './assetUrl.js';
import {partAt} from './accessoryCatalog.js';
import {WEAPON_ANCHORS} from './weaponAnchors.js';
// What a gun wears, drawn on the gun itself: the suppressor screwed onto its
// muzzle and the sight on its rail. Any mix works without a picture of its own.
const NS='http://www.w3.org/2000/svg';
// The part inside its picture: [picture width, height, left, top, right, bottom].
const CAN=Object.freeze({suppressor:[480,96,14,6,466,90],'obsidian-9':[480,96,19,10,461,86],'mask-22':[480,96,76,24,403,73],'skorpion-can':[480,96,57,19,423,77],'rotex-46':[480,96,24,16,456,80],'pbs-1':[480,96,9,5,471,92],'socom-556':[480,96,19,10,456,86]});
const SIGHT=[200,148],THREAD=.045;
export const partPicture=id=>assetUrl((import.meta.env?.BASE_URL||'/')+'art/depot/'+id+'.webp');
// Every piece in the gun drawing's own units, and the frame that holds them all.
export function fittedLayout(model,fitted){
 const anchor=Object.hasOwn(WEAPON_ANCHORS,model)?WEAPON_ANCHORS[model]:null;if(!anchor)return null;
 const [w,h,mx,my,length,rx,ry,sight]=anchor,can=partAt(fitted,'muzzle'),optic=partAt(fitted,'sight'),parts=[],box=[0,0,w,h];
 const hold=(l,t,r,b)=>{box[0]=Math.min(box[0],l);box[1]=Math.min(box[1],t);box[2]=Math.max(box[2],r);box[3]=Math.max(box[3],b);};
 if(can){
  const [pw,ph,l,t,r,b]=CAN[can],k=length/(r-l),x=mx-length*THREAD,y=my-(b-t)*k/2;
  parts.push({id:can,x:x-l*k,y:y-t*k,width:pw*k,height:ph*k,behind:true});hold(x,y,x+length+w*.02,y+(b-t)*k);
 }
 if(optic){const k=sight/SIGHT[0],height=SIGHT[1]*k,x=rx-sight/2,y=ry-height*.93;parts.push({id:optic,x,y,width:sight,height,flip:true});hold(x,y-h*.02,x+sight,y+height);}
 return parts.length?{width:w,height:h,parts,box:[box[0],box[1],box[2]-box[0],box[3]-box[1]].map(n=>Math.round(n*10)/10)}:null;
}
export function fittedPicture(doc,model,fitted,art,filter=''){
 const layout=fittedLayout(model,fitted);if(!layout)return null;
 const svg=doc.createElementNS(NS,'svg');svg.setAttribute('class','depot-rack-cutout depot-fitted');svg.setAttribute('viewBox',layout.box.join(' '));svg.setAttribute('aria-hidden','true');svg.dataset.fitted=fitted;
 const piece=(href,p)=>{const image=doc.createElementNS(NS,'image');image.setAttribute('href',href);for(const key of ['x','y','width','height'])image.setAttribute(key,p[key]);if(p.flip)image.setAttribute('transform','translate('+(2*p.x+p.width)+' 0) scale(-1 1)');svg.append(image);return image;};
 for(const p of layout.parts.filter(p=>p.behind))piece(partPicture(p.id),p);
 const gun=piece(art,{x:0,y:0,width:layout.width,height:layout.height});if(filter)gun.style.filter=filter;
 for(const p of layout.parts.filter(p=>!p.behind))piece(partPicture(p.id),p);
 return svg;
}
