// How hard each gun kicks, 0 to 100. Game balance, not measurements: a hot
// round in a light gun with a poor grip jumps; a heavy one swallows it.
const RECOIL=Object.freeze({'cobre-9':14,'beretta-92fs-22':8,'glock17-22':8,
 kyonshang:26,'beretta-950':22,'baby-25':28,'rata-9':32,'beretta-81':26,ppk:36,
 'torque-38':52,'sw-10':42,detective:62,makarov:48,cz82:38,aps:40,tt33:76,cz52:80,ppsh:36,
 service:46,glock17:42,sidearm:36,p226:36,usp:44,'star-bm':48,'veil-4':40,mp5:22,uzi:32,
 'five-seven':28,'ruger-57':26,p90:16,ucp:26,mp7:18,cpw:24,
 m4a1:34,'scar-l':32,g36c:38,ak47:60,vz58:56,sks:48,'zabala-12':94,r870:80,spas12:70,
 'mustang-380':50,'bersa-380':40,'beretta-84':30,m1911:58,p220:50,glock21:48,'python-357':60,gp100:56,'sw-19':78,'sw-29':88,redhawk:82,'deagle-44':90,p38:42,luger:38,hipower:38,'mark-2':6,
 c96:66,webley:40,saa:64,fn1910:40,'astra-600':54,'sw-36':64,glock19:42,p320:38,hk45:46,cz75:34,p22:8,'lcp-380':54,
 'star-s':42,'astra-cub':30,'mab-d':34,'beretta-70':32,'zastava-70':36,'ballester':62,'llama-38':50,'taurus-82':54,
 'p99':37,'usp-compact':44,'px4':26,'fn509':40,'cz-p10':34,'p365':56});
export const AVERAGE_RECOIL=40;
export const hasOwnRecoil=id=>Object.hasOwn(RECOIL,id);
export const recoilOf=id=>hasOwnRecoil(id)?RECOIL[id]:AVERAGE_RECOIL;
// Muzzle speed has a price: within its class, the gun that kicks harder also
// reaches further at its best. Shotguns have their own fall-off (shotModel.js).
export const REACH=Object.freeze({pistols:{even:42,per:.009,most:5.9},smgs:{even:28,per:.012,most:6},rifles:{even:44,per:.008,most:9}});
// However hard it kicks, a handgun never out-ranges a rifle.
export const reachWithRecoil=(category,recoil,range)=>{const r=Object.hasOwn(REACH,category)?REACH[category]:null;return r?Math.min(r.most,range*Math.max(.8,1+(recoil-r.even)*r.per)):range;};
// How a gun sits in the hand, less what its kick takes away.
export const handlingWithRecoil=(grip,recoil)=>Math.max(5,Math.min(95,Math.round(grip-(recoil-AVERAGE_RECOIL)*.35)));
// Every attack after the first in one turn starts before the sights are back.
// A knee on the ground steadies it. Whole points of chance.
export const KICK=Object.freeze({perShot:.15,crouched:.7,most:3});
export const kickPenalty=(recoil,shots,crouched=false)=>Math.round(Math.min(KICK.most,Math.max(0,shots))*recoil*KICK.perShot*(crouched?KICK.crouched:1));
export const kickShots=(agent,round)=>Number.isSafeInteger(round)&&agent?.kickRound===round&&Number.isSafeInteger(agent.kickShots)?agent.kickShots:0;
export function addKick(agent,round){if(!Number.isSafeInteger(round))return;agent.kickShots=kickShots(agent,round)+1;agent.kickRound=round;}
export const recoilWords=n=>n>=70?'Pega castañazos':n>=50?'Se encabrita':n>=30?'Da su tironcito':'Ni se nota';
