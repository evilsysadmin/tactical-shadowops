// The ways in, on the plan itself: one press and the crew goes in by there.
export function renderEntryPicker(canvas,{entries,current,home,word,allowed,pick}){
 const doc=canvas.ownerDocument,figure=canvas.closest('figure');let box=figure.querySelector('.entry-picker');
 if(!box){box=doc.createElement('div');box.className='entry-picker';box.setAttribute('role','group');box.setAttribute('aria-label','Por dónde entráis');canvas.after(box);}
 const bounds=(canvas.dataset.planBounds??'').split(',').map(Number),cell=Number(canvas.dataset.planCell);
 box.hidden=!entries.length||bounds.length!==4||!bounds.every(Number.isFinite)||!(cell>0);if(box.hidden){box.replaceChildren();return 0;}
 const held=box.contains(doc.activeElement)?doc.activeElement.dataset.entry:null,[x,y,w]=bounds;
 box.style.left=canvas.offsetLeft+x+'px';box.style.top=canvas.offsetTop+y+'px';
 const add=(id,at,text,title)=>{
  const b=doc.createElement('button');b.type='button';b.dataset.entry=id??'front';b.textContent=text;b.title=title;b.disabled=!allowed;const on=(current?.id??null)===id;b.setAttribute('aria-pressed',String(on));
  const px=at.x*cell,right=px>w*.62;b.style.left=(right?px+cell*.5:px-cell*.5)+'px';b.style.top=at.y*cell+'px';b.dataset.side=right?'right':'left';b.onclick=()=>{if(!on)pick(id);};box.append(b);
 };
 box.replaceChildren();add(null,{x:home.x+1.6,y:home.y},'Puerta','Entráis por donde vais a salir');
 for(const e of entries)add(e.id,e,(e.roof?'Tragaluz':word)+' · '+e.room.charAt(0)+e.room.slice(1).toLowerCase(),e.roof?'Caéis junto al trabajo y lejos de la salida. El cristal se oye y la cuerda lleva su tiempo':'Entráis por aquí; la salida sigue en su sitio');
 if(held!==null)[...box.children].find(b=>b.dataset.entry===held||b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true});
 return entries.length;
}
