// Authored technical laboratory / data centre. Own versioned identity, so
// Black Envelope operation codes and records never change.
// Tactical intent: server racks form cover lanes in the hall, benches break
// the corridor sightline, the clean lab has a single sensor-watched door and
// the security office terminal (bottom right) disables both sensors.
import {makeSim} from './sim.js';
export const LAB_ID='lab-v1';
export const LAB_MAP=Object.freeze([
 "####################",
 "#E..F#.........#...#",
 "#....+..F.F.F..#.D.#",
 "#....#.........+...#",
 "##+###..F.F.F..#...#",
 "#....#.........#####",
 "#....+.............#",
 "#F...#..FF..FF....F#",
 "###+######+#####+###",
 "#......#.....#.....#",
 "#..FF..+..F..+.....#",
 "#FF...F#.....#.....#",
 "####################"
]);
const rack=(x,y)=>({x,y,frame:'server',w:.62,h:.82});
const bench=(x,y)=>({x,y,frame:'desk',w:.86,h:.7});
export const LAB_FURNITURE=Object.freeze([
 rack(8,2),rack(10,2),rack(12,2),rack(8,4),rack(10,4),rack(12,4),
 bench(8,7),bench(9,7),bench(12,7),bench(13,7),
 {x:3,y:10,frame:'crate',w:.8,h:.75},{x:4,y:10,frame:'crate',w:.8,h:.75},
 {x:10,y:10,frame:'cabinet',w:.48,h:.82},
 {x:4,y:1,frame:'cabinet',w:.48,h:.82},
 {x:1,y:7,frame:'cabinet',w:.48,h:.82},
 {x:18,y:7,frame:'cabinet',w:.48,h:.82},
 {x:6,y:11,frame:'cabinet',w:.48,h:.82},
 {x:1,y:11,frame:'server',w:.62,h:.82},
 {x:2,y:11,frame:'server',w:.62,h:.82}
].map(Object.freeze));
export const LAB_PATROLS=Object.freeze([
 [[7,1],[13,1],[13,5],[7,5]],
 [[16,1],[18,1],[18,4],[16,4]],
 [[7,6],[18,6]],
 [[14,9],[18,9],[18,11],[14,11]]
].map(loop=>Object.freeze(loop.map(Object.freeze))));
export const LAB_SECURITY=Object.freeze({
 sensors:[
  {id:'sensor-cleanroom',x:16.2,y:3.5,angle:0,sweep:.7,period:5,range:3.2,arc:.45},
  {id:'sensor-corridor',x:18.7,y:6.5,angle:Math.PI,sweep:.35,period:7,range:5,arc:.32}
 ],
 terminals:[{id:'terminal-security',x:18.4,y:10.5,room:'Seguridad',links:['sensor-cleanroom','sensor-corridor']}],
 computers:[{id:'computer-biolab',x:11.5,y:9.4,room:'Biolab'}],
 alarms:[{id:'alarm-lockers',x:1.4,y:6.5,room:'Vestuario'}],
 // The clean room door only opens for keycards; operatives must hack it.
 locks:[[15,3]]
});
export const LAB_ROOMS=Object.freeze([
 {x:2.7,y:3.45,text:'01 / ACCESO'},
 {x:10,y:1.15,text:'02 / SERVIDORES'},
 {x:17.5,y:4.45,text:'03 / SALA LIMPIA'},
 {x:2.9,y:7.45,text:'04 / VESTUARIO'},
 {x:3.5,y:11.45,text:'05 / ALMACÉN'},
 {x:10.5,y:11.45,text:'06 / BIOLAB'},
 {x:16.5,y:11.45,text:'07 / SEGURIDAD'}
].map(Object.freeze));
export function makeLab({mode='realtime'}={}){
 const sim=makeSim(LAB_MAP,{mode,furniture:LAB_FURNITURE,security:LAB_SECURITY,objectiveTile:{x:17,y:2},exitTile:{x:1,y:1},patrols:LAB_PATROLS.map(loop=>loop.map(p=>[...p]))});
 sim.scenario=LAB_ID;
 sim.operation={code:0,label:'Laboratorio Helix',room:'Sala limpia',openDoors:0,extraction:'standard',exitRoom:'Acceso',security:'standard',guardCount:sim.state.guards.length};
 return sim;
}
