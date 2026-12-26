import {geometryFromMap} from '../src/geometry.js';
import {makeNavigator} from '../src/navigation.js';
import {MAP,makeRules} from './rules.js';
const closed=MAP.map((r,y)=>y===3?r.slice(0,6)+'#'+r.slice(7):r);
function navigator(map){return makeNavigator(geometryFromMap(map,new Map()),map[0].length,map.length);}
const before=navigator(closed),after=navigator(MAP);
const center=p=>({x:p.x+.5,y:p.y+.5});
export const rules=makeRules((s,a,open)=>(open?after:before).find(center(s),center(a)));
