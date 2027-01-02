// What each handgun is good at, and what it asks for in return. Damage comes
// from the caliber; this is what tells two guns of the same caliber apart.
// Armor, jams and noise already depend on caliber, wear and school, so they
// are left alone here. Fictional game balance, not gunsmithing.
const PLAIN=Object.freeze({id:null,label:'',kick:1,luck:0,aimed:0,topple:0,draw:1,close:0,far:0});
const trait=(id,label,note,fx)=>Object.freeze({...PLAIN,id,label,note,...fx});
export const CHARACTERS=Object.freeze({
 keen:trait('keen','Certera','Más críticos, sobre todo apuntando · Tarda en salir de la funda',{luck:5,aimed:14,draw:2}),
 stopper:trait('stopper','Tumba','Quien recibe puede quedar descolocado · Cabecea más',{topple:40,kick:1.25}),
 steady:trait('steady','Dócil','Apenas cabecea entre tiros · Menos críticos',{kick:.35,luck:-3,aimed:-6}),
 pocket:trait('pocket','De bolsillo','Sale al momento y va mejor a quemarropa · Mala de lejos',{draw:0,close:10,far:-8})
});
const OF=Object.freeze({
 keen:['mark-2','beretta-92fs-22','astra-cub','beretta-70','bersa-380','sw-10','taurus-82','aps','luger','p38','glock17','p320','c96','p220','python-357','sw-29','five-seven','p99','fn509'],
 stopper:['torque-38','webley','makarov','star-bm','usp','astra-600','cz52','m1911','ballester','sw-19','saa','deagle-44','usp-compact'],
 steady:['glock17-22','beretta-950','beretta-81','mab-d','beretta-84','star-s','llama-38','cz82','sidearm','service','p226','cz75','hipower','glock21','hk45','gp100','redhawk','ruger-57','ucp','px4','cz-p10'],
 pocket:['cobre-9','p22','kyonshang','baby-25','ppk','zastava-70','mustang-380','fn1910','lcp-380','detective','sw-36','glock19','tt33','p365']
});
const BY_MODEL=new Map(Object.entries(OF).flatMap(([id,models])=>models.map(m=>[m,CHARACTERS[id]])));
// Long guns have none: they are all the same argument.
export const characterOf=model=>BY_MODEL.get(model)??PLAIN;
// Point blank is two squares. Past its best distance a pocket gun is a toy.
export const POINT_BLANK=2;
export const reachBonus=(model,distance,optimal)=>{const c=characterOf(model);return distance<=POINT_BLANK?c.close:distance>optimal?c.far:0;};
