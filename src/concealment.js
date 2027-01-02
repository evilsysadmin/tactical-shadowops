// How easily a gun travels unseen, 0–100. A game figure from its size: what
// fits in a palm crosses any border, a rifle needs a false floor. It sets what
// has to be paid to bring it into a country (jobExpenses.js).
const CONCEALMENT=Object.freeze({
 'baby-25':97,'beretta-950':95,'lcp-380':95,'mustang-380':92,kyonshang:91,'cobre-9':88,fn1910:84,ppk:84,'sw-36':84,detective:83,'astra-cub':94,'star-s':76,'mab-d':75,'beretta-70':74,'zastava-70':77,ballester:55,'llama-38':51,'taurus-82':53,
 'bersa-380':78,makarov:78,p22:76,'astra-600':72,cz82:72,glock19:70,'beretta-81':68,'beretta-84':68,'torque-38':66,tt33:66,'star-bm':68,p38:58,
 luger:56,hipower:60,cz52:60,cz75:58,p320:60,usp:56,ucp:62,glock17:62,service:60,'glock17-22':62,p226:57,sidearm:56,'beretta-92fs-22':56,p220:58,glock21:55,hk45:54,m1911:54,'five-seven':56,'ruger-57':55,
 'sw-10':54,'mark-2':46,c96:40,aps:42,webley:42,saa:44,'python-357':42,gp100:44,'sw-19':46,'sw-29':32,redhawk:28,'deagle-44':30,
 'p99':66,'usp-compact':75,'px4':60,'fn509':57,'cz-p10':69,'p365':90,
 'rata-9':48,'veil-4':38,cpw:36,mp7:36,uzi:30,p90:22,mp5:20,ppsh:8,'zabala-12':30,r870:6,spas12:4,g36c:14,m4a1:9,'scar-l':8,vz58:9,ak47:7,sks:3
});
export const concealmentOf=id=>CONCEALMENT[id]??50;
export const concealWords=n=>n>=80?'Cabe en un bolsillo':n>=52?'Va bajo la chaqueta':n>=25?'Abulta en una bolsa':'No hay quien la esconda';

// A practised smuggler: up to a third less likely to be found out.
export const hidden=craft=>1-(Math.max(50,Math.min(85,Number.isFinite(craft)?craft:50))-50)/100;
