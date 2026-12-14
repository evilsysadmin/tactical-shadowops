import {mountMedkitArt} from './weaponArt.js';
// Screen-space routing follows actual layout geometry; it never creates loot.
// Skip stacked/mobile compartments that are not to either side of the body.
export function bodyLootConnector(layout,marker,group){
 if(!layout.width||!layout.height||!marker.width||!group.width)return null;
 const x=marker.left+marker.width/2-layout.left,y=marker.top+marker.height/2-layout.top;
 const left=group.right<=marker.left,right=group.left>=marker.right;
 if(!left&&!right)return null;
 const tx=(left?group.right:group.left)-layout.left,ty=group.top+Math.min(18,group.height/2)-layout.top;
 const mid=(tx+x)/2;
 return 'M '+x+' '+y+' H '+mid+' V '+ty+' H '+tx;
}
const glyphs={
 rounds:'M8 3h8l2 5v17H6V8z M6 20h12 M6 23h12',
 keycards:'M4 5h24v22H4z M7 9h8v6H7z M18 10h7 M18 14h7 M7 21h18',
 medkit:'M4 8h24v20H4z M11 8V4h10v4 M13 12h6v5h5v6h-5v4h-6v-4H8v-6h5z',
 jammer:'M8 7h16v21H8z M16 7V2 M12 12h8v6h-8z M12 23h8'
};
export function consumableLootIcon(doc,id){
 const host=doc.createElement('span');host.className='body-loot-consumable-icon';host.setAttribute('aria-hidden','true');
 const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 32 32');
 const path=doc.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',glyphs[id]??'');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.6');path.setAttribute('stroke-linejoin','round');svg.append(path);host.append(svg);
 if(id==='medkit')mountMedkitArt(host);
 return host;
}
