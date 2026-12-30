import {assetUrl} from './assetUrl.js';
import {BURNT,PEOPLE,normalizePapers,paperBurn,papersWorn} from './passports.js';
import './papers.css';
// Who they are tonight. One booklet in sight; a click puts it away and takes
// out the next. Nothing at all while they only have their own names.
export function papersButton(record,choose,doc=document){
 const papers=normalizePapers(record?.papers);if(!papers.items.length)return null;
 const now=papersWorn(record),order=[null,...papers.items.map(i=>i.id)],next=order[(order.indexOf(now?.id??null)+1)%order.length];
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const b=make('button','papers-button'),book=make('span','papers-book'),burn=make('i','papers-burn'),line=make('small'),person=now&&PEOPLE[now.kind];b.type='button';b.dataset.papers=String(now?.id??'own');
 book.setAttribute('aria-hidden','true');book.style.setProperty('--book','url("'+assetUrl('/art/gear/pasaporte.webp')+'")');
 burn.setAttribute('aria-hidden','true');burn.style.setProperty('--burn',(now?.burn??0)/BURNT);
 b.append(book,make('strong','',person?.who??'Vuestros nombres'),line);if(now){line.append(make('span','papers-cover',person.cover+' · '),paperBurn(now.burn));b.title=person.cover;b.append(burn);}else line.textContent='Los de verdad';
 b.setAttribute('aria-label','Viajáis como: '+(person?.who??'vosotros')+(now?'. '+paperBurn(now.burn):'')+'. Cambiar');b.onclick=()=>choose(next);
 return b;
}
