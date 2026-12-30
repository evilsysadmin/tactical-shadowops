import {heatLevel,heatWords} from './heat.js';
import './heat.css';
// Ten small beacons: how badly this town wants the crew. A cold town shows none.
export function heatMark(value,doc=document){
 const level=heatLevel(value);if(level<1)return null;
 const mark=doc.createElement('span');mark.className='heat-mark';mark.dataset.level=String(level);mark.setAttribute('role','img');mark.setAttribute('aria-label','Os buscan: '+level+' de 10');
 const row=doc.createElement('i');for(let k=0;k<10;k++){const b=doc.createElement('b');b.dataset.on=String(k<level);row.append(b);}
 mark.append(row);const words=heatWords(level);if(words){const text=doc.createElement('em');text.textContent=words;mark.append(text);}
 return mark;
}
