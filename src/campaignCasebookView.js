import {campaignCasebook} from './campaignCasebook.js';
import {sitePhoto} from './siteArt.js';
import './campaignCasebook.css';
// The cork board over the radio: what the crew has lived through, a photo and
// a few words by hand for each thread. Nothing it does not know is announced.
export function createCampaignCasebookView({read,launch,main,decision,focus,doc=document}){
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const dialog=make('dialog',null,'campaign-casebook'),title=make('h2','Lo que sabemos'),close=make('button','Cerrar'),body=make('div',null,'casebook-body');dialog.id='campaign-casebook';dialog.setAttribute('aria-label','Lo que sabemos');close.type='button';close.className='casebook-close';close.onclick=()=>dialog.close();dialog.append(title,close,body);doc.body.append(dialog);dialog.addEventListener('close',()=>focus?.());
 const action=(text,run)=>{const b=make('button',text);b.type='button';b.onclick=()=>{dialog.close();run();};return b;};
 let blocked=null;
 const said={complete:'Hecho: ',available:'Pendiente: ',failed:'Fallido: '};
 function card(group,i){
  const box=make('section',null,'casebook-file'),last=group.rows.at(-1),shot=sitePhoto(last?.scenario??group.rows.find(r=>r.scenario)?.scenario,doc),list=make('ol');box.dataset.tilt=String(i%3);
  if(shot){const print=make('figure',null,'casebook-photo');print.append(shot);box.append(print);}
  box.append(make('h3',group.title));if(group.text)box.append(make('p',group.text));
  for(const row of group.rows){
   const li=make('li'),name=make('strong',row.title);li.dataset.state=row.state;const told=make('div');told.append(make('span',said[row.state]??'','casebook-said'),name);if(row.text)told.append(make('small',row.text));li.append(told);
   const go=row.launch?()=>launch(row.id):row.main?()=>main(row.main):null;if(go){const b=action('Ver encargo',go);b.disabled=!!blocked&&blocked!==row.id;li.append(b);}
   list.append(li);
  }
  box.append(list);return box;
 }
 const note=(cls,...nodes)=>{const box=make('section',null,'casebook-file casebook-note '+cls);box.append(...nodes);return box;};
 function render(){
  const {campaign,wallet}=read();blocked=wallet.mercenary?.active?.id??wallet.mercenaryFinance?.advance?.id??null;
  const book=campaignCasebook(campaign,wallet),cards=[],decide=book.main.text?.startsWith('Decisión pendiente');
  if(book.main.rows.length||decide){const first=card(book.main,0);if(decide)first.append(action('Decidir entrega',decision));cards.push(first);}
  cards.push(...book.cases.map((c,i)=>card(c,i+1)),...book.fallouts.map(f=>note('casebook-grudge',make('strong',f.title),make('p',f.text))));
  if(book.aftermath)cards.push(note('casebook-aftermath',make('h3',book.aftermath.title),make('p',book.aftermath.closing),make('strong',book.aftermath.trustLabel)));
  cards.sort((a,b)=>b.querySelectorAll('li').length-a.querySelectorAll('li').length);body.replaceChildren(...(cards.length?cards:[note('',make('p','Una chincheta y nada que colgar. De momento.'))]));
 }
 return {open(){render();if(!dialog.open)dialog.showModal();},refresh(){if(dialog.open)render();}};
}
