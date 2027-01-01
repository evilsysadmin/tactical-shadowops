// What can be opened in the hideout glows along its own outline when somebody
// points at it, from the room or from the dock. At rest the picture is clean.
const SVG='http://www.w3.org/2000/svg';
export const HALO_SHAPES=Object.freeze({
 'open-fixer-selection':'0,225 240,225 240,375 320,368 325,408 342,412 340,440 214,440 212,455 0,460',
 'open-stock-selection':'0,595 70,592 110,600 158,606 162,690 160,790 250,788 345,800 356,870 352,941 0,941',
 'open-contract-board':'412,545 500,500 620,470 712,446 795,440 797,402 895,400 905,420 950,408 975,412 978,440 1080,440 1175,446 1168,490 1060,572 1040,600 1040,790 912,786 905,735 590,735 585,780 500,784 497,590 440,578 414,566',
 'story-dossier':'1428,305 1498,302 1500,245 1598,240 1604,255 1672,252 1672,408 1600,406 1428,392',
 'hideout-archive':'218,425 340,412 338,610 218,642',
 'open-clinic-selection':'922,255 1060,240 1108,275 1110,335 1190,345 1190,428 1128,428 1108,402 926,402',
 'hub-echo':'455,232 500,272 530,278 560,262 528,236 524,206 552,190 590,194 604,232 640,262 646,350 650,402 628,425 622,488 545,486 542,370 515,350 496,328 486,300',
 'hub-vega':'1280,345 1310,310 1360,302 1405,318 1424,370 1420,410 1434,460 1430,520 1415,572 1380,600 1370,660 1230,690 1190,700 1165,770 1150,830 1130,895 1030,912 1022,890 1085,830 1100,775 1065,745 1068,720 1108,650 1115,600 1150,530 1200,518 1225,500 1250,430 1290,400'
});
export function mountHideoutHalo(scene){
 if(!scene||scene.querySelector('.hideout-halo'))return null;
 const doc=scene.ownerDocument,svg=doc.createElementNS(SVG,'svg');svg.setAttribute('class','hideout-halo');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('aria-hidden','true');
 const smooth=points=>{const p=points.split(' ').map(s=>s.split(',').map(Number)),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],at=i=>p[(i+p.length)%p.length];return 'M'+mid(at(-1),at(0))+p.map((q,i)=>'Q'+q+' '+mid(q,at(i+1))).join('')+'Z';};
 for(const [id,points] of Object.entries(HALO_SHAPES)){
  const spot=id==='hideout-archive'?scene.querySelector('#'+id):scene.querySelector('[data-hideout-target="'+id+'"]');if(!spot)continue;
  const g=doc.createElementNS(SVG,'g');g.dataset.halo=id;for(const cls of ['halo-wash','halo-edge']){const path=doc.createElementNS(SVG,'path');path.setAttribute('class',cls);path.setAttribute('d',smooth(points));g.append(path);}svg.append(g);
  let hover=false,focus=false;const sync=()=>g.classList.toggle('is-lit',hover||focus||spot.hasAttribute('data-dock-hover'));
  spot.addEventListener('pointerenter',()=>{hover=true;sync();});spot.addEventListener('pointerleave',()=>{hover=false;sync();});
  spot.addEventListener('focus',()=>{focus=spot.matches(':focus-visible');sync();});spot.addEventListener('blur',()=>{focus=false;sync();});
  const View=doc.defaultView?.MutationObserver;if(View)new View(sync).observe(spot,{attributes:true,attributeFilter:['data-dock-hover']});
 }
 scene.querySelector('#hideout-art').after(svg);return svg;
}
