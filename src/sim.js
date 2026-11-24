export const MAP = [
  "####################",
  "#E........#........#",
  "#.........#....D...#",
  "#..####...#........#",
  "#.........+........#",
  "#.........#...##...#",
  "####+######........#",
  "#.........#........#",
  "#.........+........#",
  "#..##.....#........#",
  "#.........#........#",
  "#.........#........#",
  "####################"
];
export function makeSim(map){
 const h=map.length,w=map[0].length;
 const cell=(x,y)=>map[y]?.[x]??"#";
 const pass=(x,y)=>cell(x,y)!=="#";
 const key=(x,y)=>x+","+y;
 const tile=p=>({x:Math.floor(p.x),y:Math.floor(p.y)});
 const center=(x,y)=>({x:x+.5,y:y+.5});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const path=(from,to)=>{
  const s=tile(from),t=tile(to);if(!pass(t.x,t.y))return null;
  const q=[s],prev=new Map([[key(s.x,s.y),null]]);
  for(let i=0;i<q.length;i++){const p=q[i];if(p.x===t.x&&p.y===t.y){const out=[];let cur=p;while(cur){out.push(center(cur.x,cur.y));cur=prev.get(key(cur.x,cur.y));}return out.reverse();}
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(pass(x,y)&&!prev.has(k)){prev.set(k,p);q.push({x,y});}}
  }return null;
 };
 const sight=(a,b)=>{const d=dist(a,b),n=Math.ceil(d*12);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!pass(Math.floor(x),Math.floor(y)))return false;}return true;};
 const agent=(name,x,y)=>({name,x,y,route:[],exposure:0,crouch:false,waypoints:[]});
 const guard=(points)=>({...center(...points[0]),points,index:1,angle:0,route:[]});
 const state={agents:[agent("Vega",2.5,1.5),agent("Echo",3.5,2.5)],guards:[guard([[5,4],[8,4],[8,2],[5,2]]),guard([[12,4],[17,4],[17,1],[12,1]]),guard([[3,8],[8,8],[8,11],[3,11]]),guard([[12,8],[17,8],[17,11],[12,11]])],selected:0,paused:true,phase:"active",carrier:null,time:0,alert:0,message:"Recupera el expediente y vuelve a la extracción.",events:[]};
 const objective=center(15,2),exit=center(1,1);
 function notify(msg){state.message=msg;state.events.push({time:state.time,msg});}
 const selection=()=>state.selected===-1?state.agents:[state.agents[state.selected]];
 function select(i){if(i===-1||state.agents[i])state.selected=i;}
 function toggleCrouch(){const agents=selection(),next=!agents.every(a=>a.crouch);for(const a of agents)a.crouch=next;return next;}
 function stop(){if(state.phase!=="active")return;for(const a of selection()){a.route=[];a.waypoints=[];}}
 function order(x,y,append=false){
  if(state.phase!=="active"||!Number.isFinite(x)||!Number.isFinite(y))return false;
  const target=tile({x,y}),agents=selection();
  if(!pass(target.x,target.y)){notify("Ruta no disponible.");return false;}
  const candidates=[center(target.x,target.y),...[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>pass(target.x+dx,target.y+dy)).map(([dx,dy])=>center(target.x+dx,target.y+dy))];
  const plans=[],used=new Set();
  for(const a of agents){
   const start=append&&a.route.length?a.route[a.route.length-1]:a;
   let options=candidates.filter(p=>!used.has(key(p.x,p.y)));
   if(agents.length===1||plans.length===0)options=options.slice(0,1);
   const routes=options.map(p=>({p,route:path(start,p)})).filter(o=>o.route);
   routes.sort((a,b)=>a.route.length-b.route.length);
   const best=routes[0];if(!best){notify("Ruta de equipo no disponible.");return false;}
   used.add(key(best.p.x,best.p.y));plans.push({a,...best});
  }
  for(const {a,p,route} of plans){
   if(append&&a.route.length){a.route.push(...route.slice(1));a.waypoints.push(p);}
   else{a.route=route;a.waypoints=[p];}
  }
  return true;
 }
 function move(p,speed,dt){let budget=speed*dt;while(p.route.length&&budget>0){const t=p.route[0],d=dist(p,t);if(d<1e-6){p.route.shift();continue;}const step=Math.min(d,budget);p.angle=Math.atan2(t.y-p.y,t.x-p.x);p.x+=(t.x-p.x)*step/d;p.y+=(t.y-p.y)*step/d;budget-=step;if(step===d)p.route.shift();}}
 function sees(g,a){const d=dist(g,a),ang=Math.atan2(a.y-g.y,a.x-g.x);return d<=(a.crouch?3.0:4.3)&&Math.abs(Math.atan2(Math.sin(ang-g.angle),Math.cos(ang-g.angle)))<.62&&sight(g,a);}
 function tick(dt){if(state.paused||state.phase!=="active")return;dt=Math.max(0,Math.min(dt,.1));state.time+=dt;
  for(const a of state.agents){move(a,a.crouch?1.35:2.65,dt);while(a.waypoints.length&&(dist(a,a.waypoints[0])<.08||!a.route.some(p=>dist(p,a.waypoints[0])<.001)))a.waypoints.shift();}
  for(const g of state.guards){if(!g.route.length){g.route=path(g,center(...g.points[g.index]))||[];g.index=(g.index+1)%g.points.length;}move(g,1.15,dt);}
  for(const a of state.agents){const detected=state.guards.some(g=>sees(g,a));a.exposure=Math.max(0,Math.min(1,a.exposure+dt*(detected?(a.crouch?.42:.8):-.55)));if(a.exposure>=1){state.phase="failed";notify("Alarma: agente descubierto. Reinicia para probar otra ruta.");return;}}
  state.alert=Math.max(state.alert,...state.agents.map(a=>a.exposure));
  if(state.carrier===null){const i=state.agents.findIndex(a=>dist(a,objective)<.48);if(i>=0){state.carrier=i;notify("Expediente recuperado. Extrae a ambos agentes.");}}
  if(state.carrier!==null&&state.agents.every(a=>dist(a,exit)<1.6)){state.phase="won";notify("Operación completada. Expediente asegurado.");}
 }
 return {state,order,tick,path,sight,sees,objective,exit,cell,w,h,selection,select,toggleCrouch,stop};
}
