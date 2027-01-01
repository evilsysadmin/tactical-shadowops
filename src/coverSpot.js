// "Take cover behind this": pick the best side of a piece of furniture.
// Only threats the caller already observes may influence the choice.
import {COVER,destinationProtection} from './cover.js';
const BEHIND=Object.freeze({desk:'tras la mesa',table:'tras la mesa',hedge:'tras el seto',largeDesk:'tras la mesa',crate:'tras la caja',cabinet:'tras el archivador',lowCabinet:'tras el mueble',server:'tras el servidor',wall:'tras la pared',barrels:'tras los bidones',pallets:'tras los palés',sandbags:'tras los sacos',tyres:'tras los neumáticos',sofa:'tras el sofá',poolTable:'tras el billar',barCounter:'tras la barra',jukebox:'tras la gramola',planter:'tras la jardinera',barrier:'tras la barrera',safe:'tras la caja fuerte',generator:'tras el generador',toolChest:'tras el carro de herramientas',motorbike:'tras la moto',parkedCar:'tras el coche',railWagon:'tras el vagón'});
// What a person standing at p could press against: the nearest solid thing.
export function shelterAt(geometry,p){
 let best=null,near=COVER.proximity;
 for(const o of geometry.obstacles){
  if(o.vision===false)continue;
  const x=Math.max(o.x,Math.min(o.x+o.w,p.x)),y=Math.max(o.y,Math.min(o.y+o.h,p.y)),d=Math.hypot(x-p.x,y-p.y);
  if(d<near){near=d;best={x:Math.min(Math.floor(x),Math.ceil(o.x+o.w)-1)+.5,y:Math.min(Math.floor(y),Math.ceil(o.y+o.h)-1)+.5,wall:o.kind!=='furniture'};}
 }
 return best;
}
export const coverPhrase=frame=>Object.hasOwn(BEHIND,frame)?BEHIND[frame]:'aquí';
// options: standable spots around the object, {x,y,ap}; ap 0 is where one is.
export function bestCoverSpot(geometry,threats,options){
 let best=null;
 for(const o of options){
  const c=destinationProtection(geometry,o,threats,Infinity),guarded=c.partial+c.full;
  if(threats.length&&!guarded)continue;
  const row={...o,exposed:c.exposed,cover:!threats.length?'unknown':c.exposed?'some':c.partial?'partial':'full'};
  if(!best||row.exposed<best.exposed||row.exposed===best.exposed&&(c.full>best.full||c.full===best.full&&row.ap<best.ap))best={...row,full:c.full};
 }
 return best;
}
const GRADE=Object.freeze({full:'total',partial:'parcial',some:'a medias'});
export function coverLabel(plan){
 if(!plan)return '';
 if(plan.reason==='already')return 'Ya estás a cubierto';
 if(plan.reason==='no-cover')return 'No te cubre de quien te ve';
 if(plan.reason==='far')return 'Cubrirse ahí · te falta'+(plan.missing>1?'n ':' ')+(plan.missing??1)+' AP';
 return 'Cubrirse '+coverPhrase(plan.frame)+(GRADE[plan.cover]?' · '+GRADE[plan.cover]:'')+' · '+plan.ap+' AP';
}
// A small shield where the operative will end: whole, or half for partial.
export function drawCoverShield(g,x,y,cover){
 const color={full:0x81d6b9,partial:0x9ab9df,some:0xf0ac7e,unknown:0xd2e9e2}[cover]??0xd2e9e2;
 const shape=[[-7,-8],[0,-10],[7,-8],[7,1],[0,10],[-7,1]].map(([dx,dy])=>({x:x+dx,y:y+dy}));
 g.fillStyle(0x101a20,.8);g.fillPoints(shape,true);
 g.fillStyle(color,.85);g.fillPoints(cover==='full'?shape:[shape[0],shape[1],shape[4],shape[5]],true);
 g.lineStyle(2,color,1);g.strokePoints(shape,true,true);
}

// Someone sent behind cover stays low against it, looking over it at whoever
// they are hiding from. Looks only: stance and protection keep their own rules.
export function braceAt(spot,threats=[]){
 let look=spot.object,near=Infinity;
 for(const g of threats){const d=Math.hypot(g.x-spot.x,g.y-spot.y);if(d<near){near=d;look=g;}}
 return look?{x:spot.x,y:spot.y,angle:Math.atan2(look.y-spot.y,look.x-spot.x)}:null;
}
export function bracedAngle(p){
 const b=p?.brace;
 return b&&Number.isFinite(b.angle)&&p.hp>0&&!p.downed&&p.hidden==null&&p.dragging==null&&p.carrying==null&&!p.hack&&!p.route?.length&&Math.hypot(p.x-b.x,p.y-b.y)<.3?b.angle:null;
}
