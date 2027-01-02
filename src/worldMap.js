// Where each job happens. The crew lives in Barcelona: street work stays within
// a drive, and the bigger money is further away.
export const HOME=Object.freeze({city:'Barcelona',lon:2.17,lat:41.38});
const at=(city,lon,lat)=>Object.freeze({city,lon,lat});
const PLACES=Object.freeze({
 'warehouse-v1':HOME,'garage-v1':HOME,'night-train-v1':Object.freeze({...HOME,label:'Apeadero de Mora',lon:.64,lat:41.1}),'smugglers-cove-v1':Object.freeze({...HOME,label:'Cala de Begur',lon:3.22,lat:41.95}),'mountain-pass-v1':Object.freeze({...HOME,label:'Coll de Banyuls',lon:3.0,lat:42.45}),'coast-road-v1':Object.freeze({...HOME,label:'Costa del Garraf',lon:1.86,lat:41.25}),'rail-yard-v1':at('Valencia',-.37,39.46),'docks-v1':at('Valencia',-.32,39.45),'biker-club-v1':at('Perpiñán',2.9,42.7),'biker-den-v1':at('Marsella',5.37,43.3),
 'villa-v1':at('Marbella',-4.88,36.51),'bank-v1':at('Luxemburgo',6.13,49.61),'lab-v1':at('Basilea',7.59,47.56),
 'consulate-v1':at('Estambul',28.98,41.01),'radio-station-v1':at('Belgrado',20.46,44.8),'hotel-v1':at('Dubái',55.27,25.2),
 'mall-v1':at('Buenos Aires',-58.38,-34.6),'barracks-v1':at('Asunción',-57.6,-25.3),
 'desert-town-v1':at('Norte de Irak',43.1,36.3),'mountain-fort-v1':at('Afganistán',69.2,35.3),'sahel-mine-v1':at('Sahel',0,17.5)
});
// Small change is just down the road: same trip as home, its own name on the map.
const near=(label,lon,lat)=>Object.freeze({...HOME,label,lon,lat});
const JOBS=Object.freeze({'rook-not-alone':HOME,'rook-big-night':at('Perpiñán',2.9,42.7),'rook-big-card':HOME,'rook-big-light':HOME,'rook-big-brother':HOME,'odd-papers':near('Badalona',2.25,41.45),'odd-docks':near('Zona Franca',2.13,41.34),'odd-locker':near('L’Hospitalet',2.1,41.36),'odd-stall':near('El Prat',2.09,41.32),'odd-bar':near('Sabadell',2.11,41.55),'odd-van':near('Cornellà',2.07,41.35),'odd-lockin':near('Mollet',2.21,41.54),'odd-loudmouth':near('Terrassa',2.01,41.56),'iris-warehouse-rescue':at('Nápoles',14.25,40.85),'cipher-lab-audit':at('Nápoles',14.25,40.85),
 'cipher-bank-intel':at('Londres',-.12,51.5),'cipher-hotel-recon':at('Bangkok',100.5,13.75),
 'rook-on-time':near('Montcada',2.18,41.49),'mantis-brute-mall':HOME,'rook-again-gentle':HOME,'ferran-box':HOME,'ferran-folder':HOME,'ferran-package':HOME,'ferran-report':HOME,'ferran-last':HOME,'mantis-again-gentle':at('Nápoles',14.25,40.85),'iris-hotel-guest':at('Londres',-.12,51.5),'mantis-brute-villa':at('Nápoles',14.25,40.85),'mantis-bank-ledger':HOME,'iris-consulate-archive':at('Marsella',5.37,43.3)});
const TOWNS=Object.freeze(Object.fromEntries([...Object.values(PLACES),...Object.values(JOBS),at('Madrid',-3.7,40.42)].map(s=>[s.city,s])));
export const citySite=city=>Object.hasOwn(TOWNS,city??'')?TOWNS[city]:null;
export const jobSite=job=>(job&&(JOBS[job.id]??PLACES[job.scenario]))??null;
// While all the work is within a night's drive the table shows Europe alone.
// With something further away it takes two sheets: the world, and home drawn
// larger over the Indian Ocean. `at` is where the sheet lies on the board, in fractions of it.
export const SHEETS=Object.freeze({
 europe:Object.freeze({box:Object.freeze([-12,33,33.7,54.048]),at:Object.freeze({x:0,y:0,w:1,h:1})}),
 world:Object.freeze({box:Object.freeze([-100,122,-44,65]),at:Object.freeze({x:0,y:0,w:1,h:1})}),
 home:Object.freeze({box:Object.freeze([-11,22,35.2,51.5]),at:Object.freeze({x:0.563,y:0.521,w:0.425,h:0.4611})})
});
const rad=v=>v*Math.PI/180,miller=lat=>1.25*Math.log(Math.tan(Math.PI/4+.4*rad(lat)));
export function place(site,name){
 const {box:[west,east,south,north],at:a}=SHEETS[name];
 return {x:a.x+a.w*(site.lon-west)/(east-west),y:a.y+a.h*(miller(north)-miller(site.lat))/(miller(north)-miller(south))};
}
const within=(site,name)=>{const [w,e,s,n]=SHEETS[name].box;return site.lon>w&&site.lon<e&&site.lat>s&&site.lat<n;};
export const sheetFor=site=>within(site,'home')?'home':'world';
export const sheetsFor=sites=>sites.every(site=>within(site,'europe'))?['europe']:['world','home'];
// Each note takes the free spot nearest to its pin, so every one can be read.
// Everything here is in pixels of a board of the given size.
export function spreadNotes(points,{width,height,note={w:96,h:23},gap=2,lift=18,keep=[]}){
 const {w,h}=note,taken=[],hits=(x,y,r)=>x-w/2<r.x+r.w&&x+w/2>r.x&&y-h/2<r.y+r.h&&y+h/2>r.y;
 // A note may not cover any pin, its own included.
 const pins=points.map(p=>({x:p.x-8,y:p.y-8,w:16,h:16}));
 return points.map(p=>{
  let best=null;
  for(let y=h/2;y<=height-h/2;y+=4)for(let x=w/2;x<=width-w/2;x+=4){
   const near=Math.hypot(x-p.x,(y-(p.y-lift))*1.3);if(best&&near>=best.cost)continue;
   if(taken.some(r=>hits(x,y,r))||[...keep,...(p.avoid??[])].some(r=>hits(x,y,r)))continue;
   const cost=near+pins.filter(r=>hits(x,y,r)).length*40;if(!best||cost<best.cost)best={x,y,cost};
  }
  const spot=best??{x:Math.min(Math.max(p.x,w/2),width-w/2),y:h/2};
  taken.push({x:spot.x-w/2-gap,y:spot.y-h/2-gap,w:w+2*gap,h:h+2*gap});return {x:spot.x,y:spot.y};
 });
}
export const BOARD=Object.freeze({width:780,height:434});
export function pinBoard(sites){
 const {width,height}=BOARD,inset=SHEETS.home.at,sheet={x:inset.x*width,y:inset.y*height,w:inset.w*width,h:inset.h*height};
 const px=(site,name)=>{const p=place(site,name);return {x:p.x*width,y:p.y*height};};
 const sheets=sheetsFor(sites),near=sheets[0]==='europe',main=near?'europe':'home';
 const pins=sites.map(site=>{const on=near?'europe':sheetFor(site);return {...px(site,on),on,avoid:on==='world'?[sheet]:[]};});
 const base=px(HOME,main);
 const notes=spreadNotes(pins,{width,height,keep:[{x:base.x-9,y:base.y-9,w:96,h:28}]});
 return {sheets,main,sheet:near?null:sheet,home:Object.fromEntries(sheets.map(name=>[name,px(HOME,name)])),pins:pins.map((p,i)=>({x:p.x,y:p.y,sheet:p.on,note:notes[i]}))};
}
// Where the larger sheet was cut from, marked on the world with lines to its corners.
export function sheetOrigin(){
 const {width,height}=BOARD,[w,e,s,n]=SHEETS.home.box,a=place({lon:w,lat:n},'world'),b=place({lon:e,lat:s},'world');
 return {x:a.x*width,y:a.y*height,w:(b.x-a.x)*width,h:(b.y-a.y)*height};
}
