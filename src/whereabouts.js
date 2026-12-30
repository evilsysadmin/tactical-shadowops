import {HOME_ZONE,ZONES,awayFrom,localTime} from './travel.js';
import {heatMark} from './heatMark.js';
import './travel.css';
// The town and its clock, with the clock at home beside it.
export function renderWhereabouts(host,record,at=new Date()){
 const doc=host.ownerDocument,city=awayFrom(record),make=(tag,text)=>{const n=doc.createElement(tag);n.textContent=text;return n;};
 const heat=record?.mercenary?.heat?.[city??'Barcelona']??0,stamp=[heat,city,localTime(HOME_ZONE,at),city&&localTime(ZONES[city],at)].join();if(host.dataset.stamp===stamp)return;host.dataset.stamp=stamp;
 host.replaceChildren(make('strong',(city??'Barcelona').toUpperCase()),make('time',localTime(city?ZONES[city]:HOME_ZONE,at)),...(city&&ZONES[city]!==HOME_ZONE?[make('small','Barcelona '+localTime(HOME_ZONE,at))]:[]),...[heatMark(heat,doc)].filter(Boolean));
}
