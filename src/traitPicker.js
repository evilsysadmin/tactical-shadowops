import {FOUNDER_IDS,TRAITS,traitById} from './traits.js';
// The first evening: who these two were before all this. Ten pasts on the table,
// one each. Both sides of every card are in plain sight before it is taken.
const make=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
export function openTraitPicker({photo=()=>null,onDone,onCancel=()=>{}}){
 const dialog=make('dialog','trait-picker'),chosen={};let who=FOUNDER_IDS[0];dialog.id='trait-picker';dialog.setAttribute('aria-labelledby','trait-title');
 const title=make('h1','','¿Quiénes erais antes?');title.id='trait-title';
 const people=FOUNDER_IDS.map(name=>{
  const b=make('button','trait-person');b.type='button';b.dataset.person=name;const shot=make('span','trait-photo'),url=photo(name);
  if(url){const img=make('img');img.alt='';img.src=url;img.onerror=()=>img.remove();shot.append(img);}
  b.append(shot,make('strong','',name),make('em'),make('span','trait-pro'),make('span','trait-con'));b.onclick=()=>{who=name;draw();};return b;
 });
 const table=make('div','trait-table');table.setAttribute('role','group');table.setAttribute('aria-label','Pasados');
 const cards=TRAITS.map(t=>{
  const b=make('button','trait-card');b.type='button';b.dataset.trait=t.id;
  b.append(make('strong','',t.name),make('small','',t.story),make('span','trait-pro',t.pro),make('span','trait-con',t.con),make('i','trait-owner'));
  b.onclick=()=>{
   const holder=FOUNDER_IDS.find(n=>chosen[n]===t.id);
   if(holder===who)delete chosen[who];else{if(holder)delete chosen[holder];chosen[who]=t.id;const next=FOUNDER_IDS.find(n=>!chosen[n]);if(next)who=next;}
   draw();
  };return b;
 });
 table.append(...cards);
 const go=make('button','trait-go','Empezar');go.type='button';go.dataset.traitsDone='';go.onclick=()=>{dialog.close();dialog.remove();onDone({...chosen},guide.checked);};
 const back=make('button','trait-back','Volver');back.type='button';back.onclick=()=>{dialog.close();dialog.remove();onCancel();};
 dialog.addEventListener('cancel',e=>{e.preventDefault();back.click();});
 function draw(){
  people.forEach((b,i)=>{const name=FOUNDER_IDS[i],t=traitById(chosen[name]);b.setAttribute('aria-pressed',String(name===who));const [,,past,pro,con]=b.children;past.textContent=t?.name??'¿…?';pro.textContent=t?.pro??'';con.textContent=t?.con??'';});
  cards.forEach(b=>{const holder=FOUNDER_IDS.find(n=>chosen[n]===b.dataset.trait);b.setAttribute('aria-pressed',String(!!holder));b.lastChild.textContent=holder??'';});
  go.disabled=!FOUNDER_IDS.every(n=>chosen[n]);
 }
 const foot=make('div','trait-foot'),told=make('label','trait-guide'),guide=make('input');guide.type='checkbox';guide.checked=true;guide.dataset.guide='';told.append(guide,'Que nos lo vayan contando en el primer golpe');foot.append(back,told,go);dialog.append(title,people[0],table,people[1],foot);draw();document.body.append(dialog);dialog.showModal();cards[0].focus();return dialog;
}
