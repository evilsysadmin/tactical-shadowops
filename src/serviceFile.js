import {RANKS,SERVICE_DECORATIONS,serviceDecorations} from './career.js';
import {PERKS} from './perks.js';
import {traitById} from './traits.js';
import {SKILLS,SKILL_CAP,TRAINABLE_ATTRIBUTES,attributeTraining,attributeUpgradeQuote} from './skills.js';
import {skillBenefit} from './hud.js';
// An operative's record as the paper file it is: photo, rank stamp, aptitudes,
// what they have done and what it earned them.
const FLOOR=40;
export function serviceFile(service,identity,skills){
 const rank=RANKS.findLastIndex(row=>service.xp>=row.xp),next=RANKS[rank+1]??null,from=RANKS[rank].xp;
 const spent=attributeTraining(service).spent,earned=new Set(serviceDecorations(service).map(d=>d.id));
 return {rank:RANKS[rank].name,next:next&&{name:next.name,missing:next.xp-service.xp,share:(service.xp-from)/(next.xp-from)},
  trait:traitById(service.trait),xp:service.xp,free:Math.max(0,service.xp-spent),
  attributes:TRAINABLE_ATTRIBUTES.map(({id,name,effect})=>{
   const quote=attributeUpgradeQuote(service,id,identity),known=SKILLS.some(s=>s.id===id);
   return {id,name,value:quote.value,share:Math.max(.03,Math.min(1,(quote.value-FLOOR)/(SKILL_CAP-FLOOR))),
    effect:known?skillBenefit(id,skills).replace(/^\S+ · /,''):effect,cost:quote.cost,gain:quote.gain,fresh:quote.fresh===true,capped:quote.reason==='cap',affordable:quote.ok,spent};
  }),
  tally:[['Misiones',service.successes+'/'+service.missions],['Derribos',service.takedowns],['Hackeos',service.hacks],['Reanimaciones',service.revives],['A cuestas',service.carryExtractions],['Retiradas',service.withdrawals]],
  medals:SERVICE_DECORATIONS.map(d=>({name:d.name,earned:earned.has(d.id),description:d.description,done:Math.min(d.threshold,service[d.stat]??0),of:d.threshold})),
  perks:PERKS.map(p=>({name:p.name,effect:p.effect,earned:p.rank<=rank,at:RANKS[p.rank].name}))};
}
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=='')n.textContent=text;return n;};
export function renderServiceFile(host,{service,identity,skills,name,photo,photoKey='',story=null,allowed,buy}){
 const file=serviceFile(service,identity,skills),stamp=JSON.stringify([file,identity,name,!!allowed,photoKey]);
 if(host.dataset.stamp===stamp)return;
 const focused=host.contains(document.activeElement)?document.activeElement.dataset.train:null,note=host.dataset.identity===identity?host.querySelector('.file-status')?.textContent??'':'';
 host.dataset.stamp=stamp;host.dataset.identity=identity;
 const cover=node('div','file-cover'),frame=node('div','file-photo');frame.append(photo?.()??node('span','file-initial',name[0]));
 const xp=node('div','file-xp'),bar=node('span','file-bar'),fill=node('i');fill.style.width=(file.next?file.next.share*100:100)+'%';bar.append(fill);bar.setAttribute('aria-hidden','true');
 xp.append(node('small','',file.xp+' XP'),bar,node('small','',file.next?file.next.missing+' XP para '+file.next.name:'Rango máximo'));
 cover.append(frame,node('strong','file-rank',file.rank),xp);
 if(file.trait){const past=node('div','file-trait');past.append(node('strong','',file.trait.name),node('span','trait-pro',file.trait.pro),node('span','trait-con',file.trait.con));cover.append(past);}
 if(story?.history)cover.append(node('p','file-story',story.history));
 const body=node('div','file-body'),aptitudes=node('section','file-aptitudes'),head=node('h3','','Aptitudes'),status=node('p','file-status',note);status.setAttribute('role','status');
 head.append(status);if(file.free&&allowed)head.append(node('small','',file.free+' XP por invertir'));
 aptitudes.append(head,...file.attributes.map(a=>{
  const row=node('div','file-aptitude'),meter=node('span','file-bar'),level=node('i');level.style.width=a.share*100+'%';meter.append(level);meter.setAttribute('aria-hidden','true');row.dataset.attribute=a.id;
  const label=node('span','file-name',a.name);if(a.fresh){const mark=node('i','file-fresh','+');mark.setAttribute('aria-label','Practicada');mark.title='Practicada en el último encargo';label.append(mark);}row.append(label,meter,node('b','',String(a.value)),node('small','',a.effect));
  if(!a.capped&&allowed){
   const up=node('button','','+'+a.gain+' · '+a.cost+' XP');up.type='button';up.dataset.train=a.id;up.disabled=!a.affordable;up.setAttribute('aria-label','Mejorar '+a.name+' en '+a.gain+' por '+a.cost+' XP');
   up.onclick=()=>{const done=buy(identity,a.id,{xp:service.xp,spent:a.spent,value:a.value}),line=host.querySelector('.file-status');if(line)line.textContent=done.accepted?a.name+' sube a '+(a.value+a.gain)+'.':done.reason==='storage'?'No se pudo guardar.':done.reason==='stale'?'El expediente ha cambiado.':'Mejora no disponible.';};
   row.append(up);
  }return row;
 }));
 const tally=node('dl','file-tally');for(const [label,value] of file.tally){const cell=node('div');cell.append(node('dt','',label),node('dd','',String(value)));tally.append(cell);}
 const medals=node('div','file-medals');medals.setAttribute('role','list');medals.setAttribute('aria-label','Condecoraciones');
 medals.append(...file.medals.map(m=>{const medal=node('span','file-medal');medal.setAttribute('role','listitem');medal.dataset.earned=String(m.earned);medal.title=m.description+(m.earned?'':' · llevas '+m.done);medal.append(node('i'),node('span','',m.name),node('small','',m.earned?'Concedida':m.done+'/'+m.of));return medal;}));
 const perks=node('div','file-perks');perks.append(...file.perks.map(p=>{const card=node('div','file-perk');card.dataset.earned=String(p.earned);card.append(node('strong','',p.name),node('small','',p.earned?p.effect:'Al ascender a '+p.at));card.title=p.effect;return card;}));
 body.append(aptitudes,tally,perks,medals);host.replaceChildren(cover,body);
 if(focused)host.querySelector('[data-train="'+focused+'"]')?.focus({preventScroll:true});
}
