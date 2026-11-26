// Authored warehouse scenario. Its own versioned identity keeps every existing
// Black Envelope operation code stable. This module is intentionally independent
// of the UI/renderer until the scenario selector and asset lifecycle are ready.
import {makeSim} from './sim.js';
export const WAREHOUSE_ID='warehouse-v1';
export const WAREHOUSE_MAP=Object.freeze([
 "####################",
 "#E...F#.......#F...#",
 "#.....#.FFF...#....#",
 "#####+#.......#....#",
 "#F............+....#",
 "#.......FFF...#....#",
 "#..FF...........FF.#",
 "#.............#....#",
 "#.............#....#",
 "#.............+....#",
 "#.......FFF..F#..D.#",
 "#............F#F...#",
 "####################"
]);
export const WAREHOUSE_FURNITURE=Object.freeze([{"x":8,"y":2,"frame":"crate","w":0.8,"h":0.75},{"x":9,"y":2,"frame":"crate","w":0.8,"h":0.75},{"x":10,"y":2,"frame":"crate","w":0.8,"h":0.75},{"x":8,"y":5,"frame":"cabinet","w":0.8,"h":0.8},{"x":9,"y":5,"frame":"cabinet","w":0.8,"h":0.8},{"x":10,"y":5,"frame":"cabinet","w":0.8,"h":0.8},{"x":3,"y":6,"frame":"crate","w":0.75,"h":0.75},{"x":4,"y":6,"frame":"crate","w":0.75,"h":0.75},{"x":8,"y":10,"frame":"crate","w":0.8,"h":0.75},{"x":9,"y":10,"frame":"crate","w":0.8,"h":0.75},{"x":10,"y":10,"frame":"crate","w":0.8,"h":0.75},{"x":16,"y":6,"frame":"desk","w":0.82,"h":0.8},{"x":17,"y":6,"frame":"server","w":0.65,"h":0.8},{x:15,y:1,frame:'cabinet',w:.48,h:.82},{x:15,y:11,frame:'cabinet',w:.48,h:.82},{x:1,y:4,frame:'cabinet',w:.48,h:.82},{x:13,y:10,frame:'crate',w:.8,h:.75},{x:13,y:11,frame:'crate',w:.8,h:.75},{x:5,y:1,frame:'crate',w:.8,h:.75}].map(Object.freeze));
export const WAREHOUSE_PATROLS=Object.freeze([
 [[8,4],[12,4],[12,7],[8,7]],
 [[16,2],[18,2],[18,5],[16,5]],
 [[3,8],[6,8],[6,11],[3,11]],
 [[16,8],[18,8],[18,11],[16,11]]
].map(loop=>Object.freeze(loop.map(Object.freeze))));
export const WAREHOUSE_ROOMS=Object.freeze([
 {x:3.6,y:1.2,text:'01 / ACCESO'},
 {x:10,y:1.3,text:'02 / ALMACÉN'},
 {x:17,y:1.3,text:'03 / CONTROL'},
 {x:5,y:11.5,text:'04 / CARGA'},
 {x:17,y:11.5,text:'05 / ARCHIVO'}
].map(Object.freeze));
// Security profile: the open passage and the archive door are watched; the
// control-room terminal disables both; the control door is keycard-locked.
export const WAREHOUSE_SECURITY=Object.freeze({
 sensors:[
  {id:'sensor-passage',x:15.25,y:6.5,angle:Math.PI,sweep:.5,period:6.5,range:3.8,arc:.4},
  {id:'sensor-archive',x:15.2,y:9.5,angle:0,sweep:.65,period:5.5,range:3.2,arc:.42}
 ],
 terminals:[{id:'terminal-control',x:18.4,y:1.5,room:'Control',links:['sensor-passage','sensor-archive']}],
 computers:[{id:'computer-hall',x:12.6,y:8.4,room:'Almacén'}],
 alarms:[{id:'alarm-loading',x:1.4,y:10.5,room:'Carga'}],
 locks:[[14,4]]
});
export function makeWarehouse({mode='realtime'}={}){
 const sim=makeSim(WAREHOUSE_MAP,{mode,furniture:WAREHOUSE_FURNITURE,security:WAREHOUSE_SECURITY,objectiveTile:{x:17,y:10},patrols:WAREHOUSE_PATROLS.map(loop=>loop.map(p=>[...p])),exitTile:{x:1,y:1}});
 sim.scenario=WAREHOUSE_ID;
 sim.operation={code:0,label:'Almacén industrial',room:'Archivo',openDoors:0,extraction:'standard',exitRoom:'Acceso',security:'standard',guardCount:sim.state.guards.length};
 return sim;
}
