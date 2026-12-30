// The field inventory as a person with their things around them: their own
// figure under the pocket labels, guns without a backdrop, and what the squad
// shares or carries loose in plain sight.
const SVG='http://www.w3.org/2000/svg';
export function dressFigure(svg,url){
 if(!svg||svg.dataset.figureUrl===url)return;svg.dataset.figureUrl=url??'';delete svg.dataset.figure;
 let image=svg.querySelector('.anatomy-figure');
 if(!url){image?.remove();return;}
 if(!image){
  image=svg.ownerDocument.createElementNS(SVG,'image');image.setAttribute('class','anatomy-figure');
  for(const [k,v] of Object.entries({x:4,y:2,width:170,height:297,preserveAspectRatio:'xMidYMid meet'}))image.setAttribute(k,v);
  image.addEventListener('load',()=>{svg.dataset.figure='ready';});image.addEventListener('error',()=>{delete svg.dataset.figure;});
  svg.insertBefore(image,svg.querySelector('.anatomy-storage-targets'));
 }
 image.setAttribute('href',url);
}
// What the squad holds without a pocket: access cards and rounds put aside.
export function sharedBelongings({keycards=0,aside=[]}={}){
 return [...(keycards>0?[{id:'keycard',label:'Tarjeta de acceso',count:keycards}]:[]),...aside.filter(r=>r.count>0).map(r=>({id:'rounds-'+r.caliber,label:r.name,count:r.count,art:r.art??null}))];
}
const KEYCARD='<svg viewBox="0 0 48 32" aria-hidden="true"><rect x="2" y="3" width="44" height="26" rx="3" fill="#d9d4c2" stroke="#6d675a"/><path d="M2 9h44v6H2z" fill="#2b2925"/><path d="M6 20h15M6 24h10" stroke="#8a8473" stroke-width="2"/><rect x="33" y="19" width="9" height="7" rx="1" fill="#b5533b"/></svg>';
export function renderBelongings(host,items){
 const stamp=JSON.stringify(items);if(!host||host.dataset.stamp===stamp)return;host.dataset.stamp=stamp;host.hidden=!items.length;
 const doc=host.ownerDocument;
 host.replaceChildren(...items.map(item=>{
  const chip=doc.createElement('span'),art=doc.createElement('span'),name=doc.createElement('span'),count=doc.createElement('b');
  chip.className='field-belonging';chip.dataset.belonging=item.id;art.className='field-belonging-art';name.textContent=item.label;count.textContent='×'+item.count;
  if(item.id==='keycard')art.innerHTML=KEYCARD;else if(item.art){const img=doc.createElement('img');img.alt='';img.src=item.art;art.append(img);}
  chip.append(art,name,count);return chip;
 }));
}
// The gun itself, cut out, instead of its catalogue photograph.
export function renderFieldGun(card,model,mount,fitted=null){
 const icon=card?.querySelector('.inventory-item-icon');if(!icon||icon.dataset.fieldGun===[model??'',fitted??''].join())return;
 icon.dataset.fieldGun=[model??'',fitted??''].join();icon.querySelector('.field-gun')?.remove();if(!model)return;
 const sprite=icon.ownerDocument.createElement('span');sprite.className='field-gun kit-weapon depot-rack-sprite';sprite.setAttribute('aria-hidden','true');mount(sprite,model);icon.append(sprite);
}
