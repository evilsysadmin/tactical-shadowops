import {AIM_ZONES} from './aimedShot.js';
import {aimTargetReadout,aimEffectReadout,aimOutcomeBreakdown} from './aimTargetReadout.js';
import {attackBlockLabel} from './weaponDisplay.js';
// The aimed shot, taken on the rival's own figure: point at a part to read the
// odds, click it to fire. Presentation only: `quote` and `fire` belong to the
// simulation. Shapes are percentages of the figure's outline.
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
export const AIM_SHAPES=Object.freeze({head:[box(22,0,78,16)],torso:[box(26,16,74,52)],arms:[box(0,16,26,62),box(74,16,100,62)],legs:[box(26,52,74,62),box(0,62,100,100)]});
// The light on a part fades out at its edges instead of cutting a rectangle.
export const aimMask=zone=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4 1.8"/></filter><g filter="url(#f)">'+AIM_SHAPES[zone].map(b=>'<polygon points="'+b.map(([x,y])=>(x===0?-12:x===100?112:x)+','+(y===0?-8:y===100?108:y)).join(' ')+'"/>').join('')+'</g></svg>')+'")';
export function aimZoneAt(x,y){
 return Object.keys(AIM_SHAPES).find(zone=>AIM_SHAPES[zone].some(b=>x>=b[0][0]&&x<=b[2][0]&&y>=b[0][1]&&y<=b[2][1]))??null;
}
// Cuts one drawing out of its sheet and trims the empty border, so the shapes
// land on the same parts whatever the sheet.
export function figureImage(source,cell,doc=document){
 try{
  const canvas=doc.createElement('canvas');canvas.width=cell.w;canvas.height=cell.h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,cell.x,cell.y,cell.w,cell.h,0,0,cell.w,cell.h);
  const {data}=ctx.getImageData(0,0,cell.w,cell.h);let x0=cell.w,y0=cell.h,x1=-1,y1=-1;
  for(let y=0;y<cell.h;y++)for(let x=0;x<cell.w;x++)if(data[(y*cell.w+x)*4+3]>70){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(x1<x0)return null;
  const w=x1-x0+1,h=y1-y0+1,out=doc.createElement('canvas');out.width=w*2;out.height=h*2;
  const to=out.getContext('2d');to.imageSmoothingQuality='high';to.drawImage(canvas,x0,y0,w,h,0,0,w*2,h*2);
  return {url:out.toDataURL(),ratio:w/h,box:{x:x0/cell.w,y:y0/cell.h,w:w/cell.w,h:h/cell.h}};
 }catch{return null;}
}
export function aimHint(plan,{unknown=false,disrupted=false}={}){
 if(!plan)return {line:'Lo has perdido de vista',effect:''};
 if(!plan.ok)return {line:attackBlockLabel(plan.reason),effect:''};
 const damage=unknown?'Arma sin analizar: no sabes qué hará':Math.min(plan.hp,plan.normalDamage)+' de daño · '+Math.min(plan.hp,plan.criticalDamage)+' si es crítico';
 return {line:plan.label+' · '+damage,effect:aimEffectReadout(plan,{unknown,disrupted})};
}
// Where the big figure stands: feet where the rival stands on the field, never
// off the window. The reading goes under it, or above when he is too low.
export function aimPlace(at,size,window,margin=8){
 const above=at.y+size.foot+margin>window.height,left=at.x-size.width/2,top=above?at.y-size.height:at.y+size.foot-size.height;
 const keep=(v,most)=>Math.round(Math.max(margin,Math.min(most-margin,v)));
 return {left:keep(left,window.width-size.width),top:keep(top,window.height-size.height),above};
}
export function createAimView(doc=document){
 const dialog=doc.createElement('dialog');dialog.id='aimed-shot-dialog';dialog.setAttribute('aria-labelledby','aimed-shot-title');
 dialog.innerHTML='<header><div><h2 id="aimed-shot-title">Disparo localizado</h2></div><form method="dialog"><button aria-label="Cancelar apuntado">×</button></form></header>'
  +'<div class="aim-stage" data-aim-zones role="group" aria-label="Zona de impacto"><div class="aim-figure"><div class="aim-body"></div></div></div>'
  +'<footer><div class="aim-odds" data-aim-outcomes hidden><i class="miss"></i><i class="hit"></i><i class="crit"></i></div><p data-aim-target role="status"></p><p data-aim-summary role="status"></p><p data-aim-effect></p><p data-aim-caption></p></footer>';
 const $=s=>dialog.querySelector(s),stage=$('.aim-stage'),figure=$('.aim-figure'),body=$('.aim-body'),odds=$('[data-aim-outcomes]');
 let now=null,zone=null;
 const parts=AIM_ZONES.map(({id})=>{const part=doc.createElement('div');part.className='aim-part';part.dataset.part=id;part.style.maskImage=part.style.webkitMaskImage=aimMask(id);part.style.maskSize=part.style.webkitMaskSize='100% 100%';figure.append(part);return part;});
 const tags=AIM_ZONES.map(({id,label})=>{
  const tag=doc.createElement('button');tag.type='button';tag.dataset.aimZone=id;
  const name=doc.createElement('span'),chance=doc.createElement('b');name.textContent=label;tag.append(name,chance);
  tag.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')select(id);});tag.addEventListener('focus',()=>select(id));
  tag.addEventListener('click',()=>fire(id));stage.append(tag);return tag;
 });
 function select(id){
  if(!now||zone===id)return;
  zone=id;render();
 }
 function render(){
  const {quote,unknown,disrupted}=now,plan=zone?quote(zone):null,hint=aimHint(plan,{unknown,disrupted}),share=aimOutcomeBreakdown(plan,{unknown});
  $('[data-aim-target]').textContent=aimTargetReadout(plan??quote('torso'),disrupted);
  $('[data-aim-summary]').textContent=hint.line;$('[data-aim-effect]').textContent=hint.effect;
  $('[data-aim-caption]').textContent=now.caption+(plan?.ok?' · '+plan.ap+' AP, te quedan '+(plan.available-plan.ap):'');
  odds.hidden=!share;
  if(share){[...odds.children].forEach((bar,i)=>{const n=[share.miss,share.normal,share.critical][i];bar.style.flexGrow=n;bar.textContent=n>=9?n+' % '+['fallo','impacto','crítico'][i]:'';});odds.setAttribute('aria-label',share.miss+'% fallo · '+share.normal+'% impacto · '+share.critical+'% crítico');}
  for(const part of parts)part.classList.toggle('lit',part.dataset.part===zone);
  for(const tag of tags){
   const q=quote(tag.dataset.aimZone);tag.setAttribute('aria-pressed',String(tag.dataset.aimZone===zone));tag.setAttribute('aria-disabled',String(!q?.ok));
   tag.lastChild.textContent=q?.ok?(unknown?'?':q.hitChance+' %'):'—';
  }
 }
 function fire(id){
  if(!now)return;
  select(id);
  if(now.quote(id)?.ok&&now.fire(id)){now=null;dialog.close();}else if(now)render();
 }
 const under=e=>{const r=figure.getBoundingClientRect();return aimZoneAt((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);};
 figure.addEventListener('pointermove',e=>{const id=under(e);if(id)select(id);});
 // A finger cannot hover: its first tap measures the shot, the second fires.
 let armed=false,measured=null;
 figure.addEventListener('pointerdown',e=>{const id=under(e);armed=e.pointerType!=='touch'||measured===id;measured=id;});
 figure.addEventListener('click',e=>{const id=under(e);if(id&&armed)fire(id);else if(id)select(id);});
 // Anywhere else on the field puts the gun down.
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===stage)dialog.close();});
 dialog.addEventListener('contextmenu',e=>{e.preventDefault();dialog.close();});
 dialog.addEventListener('close',()=>{now=null;});
 return {dialog,repaint(art){if(now&&art)for(const layer of [body,...parts])layer.style.backgroundImage='url('+art.url+')';},open({art=null,at=null,over=null,flip=false,...shot}){
  now=shot;dialog.classList.toggle('on-field',!!over);figure.style.width=over?over.w+'px':'';figure.style.height=over?over.h+'px':'';for(const layer of [body,...parts])layer.style.transform=flip?'scaleX(-1)':'';zone='torso';measured=null;
  figure.classList.toggle('bare',!art);figure.style.aspectRatio=String(art?.ratio??.42);
  for(const layer of [body,...parts])layer.style.backgroundImage=art?'url('+art.url+')':'';
  render();dialog.classList.remove('above');dialog.showModal();
  if(at){
   const view=doc.defaultView,place=aimPlace(at,{width:dialog.offsetWidth,height:dialog.offsetHeight,foot:$('footer').offsetHeight},{width:view.innerWidth,height:view.innerHeight});
   dialog.classList.toggle('above',place.above);dialog.style.left=place.left+'px';dialog.style.top=place.top+'px';
  }
  // On the field the figure is the rival itself: everything hangs from where he stands.
  if(over){
   const view=doc.defaultView,foot=$('footer').offsetHeight,above=over.y+over.h+foot+12>view.innerHeight,pad=6;dialog.classList.toggle('above',above);
   dialog.style.left=Math.round(over.x+over.w/2-dialog.offsetWidth/2)+'px';dialog.style.top=Math.round(above?over.y-pad-foot:over.y-pad)+'px';
   dialog.style.setProperty('--ax',Math.round(over.x+over.w/2)+'px');dialog.style.setProperty('--ay',Math.round(over.y+over.h/2)+'px');
  }
  $('form button').blur();
 }};
}
