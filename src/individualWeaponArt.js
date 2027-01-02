import {weaponPatina,weaponServicePatina,weaponPatinaLabel} from './weaponPatinaProfile.js';
// Original stylized game sprites. Coordinates are artistic screen-space
// shapes, not physical measurements. Each material and wear mask is authored
// against the same viewBox as its base. No external assets or runtime fetch.
const BASE_ART=Object.freeze({
 kyonshang:Object.freeze({
  frame:'M16 14L97 14 103 20 103 28 70 30 63 35 52 36 47 56 26 54 31 30 16 27Z',
  metal:'M16 14H97L103 20V28L16 27Z',
  grip:'M32 31L51 34 44 53 28 52Z',
  guard:'M53 30L76 30 70 40 56 40Z',
  detail:'M20 17H96M18 25H100M23 18V23M27 18V23M31 18V23M79 17V24M83 17V24M87 17V24M91 17V24M34 38L46 40M32 44L44 46',
  accents:'M18 12H25V14H18ZM87 12H94V14H87ZM26 53L47 53 48 57 25 57Z',
  wear:{x:36,y:17,width:38,height:7}
 }),
 sidearm:Object.freeze({
  frame:'M13 16Q17 12 27 12H101L110 17V26L76 30 66 35 54 35 49 58 25 56 29 32 19 30 13 25Z',
  metal:'M15 16Q17 12 27 12H101L110 17V26L16 25Z',
  grip:'M33 33Q43 30 51 35L45 54 28 53Z',
  guard:'M53 30L76 29Q73 42 57 42L53 39Z',
  detail:'M23 15H103M28 19H71M19 24H105M82 15V24M86 15V24M90 15V24M94 15V24M32 36L46 34M30 50L43 51',
  accents:'M19 11H26V13H19ZM94 10H100V12H94ZM25 54L49 55 49 59 24 58Z',
  wear:{x:32,y:14,width:43,height:10}
 }),
 glock17:Object.freeze({
  frame:'M12 12H105L108 16V26H82L80 32H68L62 36H53L49 56 26 58 27 52 33 31H13L10 27V17Z',
  metal:'M12 12H105L108 16V25H12L10 22V17Z',
  grip:'M35 32L52 35 46 53 30 55Z',
  guard:'M53 32H78L75 40 67 43H54',
  detail:'M14 15H104M14 23H104M20 17V22M24 17V22M28 17V22M33 17V22M77 26H104M34 30L48 31',
  accents:'M17 10H25V12H17ZM92 9H99V12H92ZM25 55L49 53 51 58 25 60Z',
  wear:{x:36,y:16,width:37,height:6}
 }),
 service:Object.freeze({
  frame:'M10 10H99L109 15V28H76L64 32 56 36 51 59H27L31 31H10Z',
  metal:'M10 10H99L109 15V26H10Z',
  grip:'M34 34L53 37 47 55H30Z',
  guard:'M54 31H77L74 40 66 44H55Z',
  detail:'M14 13H101M15 23H105M19 15V22M23 15V22M27 15V22M78 14V23M83 14V23M88 14V23M93 14V23M35 41L48 43',
  accents:'M13 8H23V10H13ZM90 8H98V10H90ZM27 55H51L51 60H26Z',
  wear:{x:31,y:13,width:42,height:9}
 }),
 usp:Object.freeze({
  frame:'M13 13L25 10H98L109 15V28L80 30 66 35 56 38 49 58 26 55 31 33 13 29Z',
  metal:'M13 13L25 10H98L109 15V27H13Z',
  grip:'M34 35L52 38 46 54 29 52Z',
  guard:'M55 32L79 31 75 40 67 43H55Z',
  detail:'M19 14H101M17 25H105M22 16V23M27 16V23M72 14V24M77 14V24M82 14V24M87 14V24M92 14V24M34 40L46 42M32 46L44 48',
  accents:'M19 11H26V13H19ZM88 8H96V10H88ZM26 53L49 55 49 59 24 57Z',
  wear:{x:34,y:14,width:35,height:10}
 }),
 p226:Object.freeze({
  frame:'M13 16L22 12H101L110 17V26L90 29H80L72 33 59 36 51 56 24 57 29 32 13 29Z',
  metal:'M13 16L22 12H101L110 17V26H13Z',
  grip:'M33 33Q42 29 54 36L47 53 29 54Z',
  guard:'M57 32L79 30Q77 43 57 43',
  detail:'M20 16H105M17 24H107M22 17V23M26 17V23M30 17V23M34 17V23M41 29H54M35 38L46 37M33 49L44 48',
  accents:'M15 12L19 7 24 9 23 12ZM91 9H98V12H91ZM23 55H51L51 59H23Z',
  wear:{x:38,y:16,width:37,height:7}
 }),
 mp5:Object.freeze({
  frame:'M5 18L25 22 39 15H86L98 20H115V25H98L89 30 81 33H68L67 41 72 53 60 57 51 43 49 33H42L34 53 21 51 27 32 5 31Z',
  metal:'M25 22L39 15H86L98 20H115V25H98L89 30 81 33H40L25 29Z',
  grip:'M29 34L40 34 32 50 23 49Z',
  guard:'M40 32H52L51 40H38',
  detail:'M39 18H86M42 29H79M77 20H89M76 24H91M7 22L24 25M7 28H23M55 38L62 47M58 42L65 51',
  accents:'M37 12H45V15H37ZM84 10H89L93 16H82Z',
  wear:{x:44,y:19,width:28,height:8}
 }),
 uzi:Object.freeze({
  frame:'M5 25L25 20 31 14H89V19H113V25H89V32H61L56 55H42L40 32H27L5 33Z',
  metal:'M29 15H89V20H113V25H89V31H29Z',
  grip:'M41 34H59L54 53H44Z',
  guard:'M57 31H75L70 40H57Z',
  detail:'M34 19H86M34 27H86M68 20V27M74 20V27M80 20V27M7 29H23',
  wear:{x:36,y:19,width:31,height:8}
 }),
 p90:Object.freeze({
  frame:'M7 17L22 11H90L100 17H115V24H101L95 39 74 42 63 50H23L7 36Z',
  metal:'M22 11H90L100 17H115V24H34L22 20Z',
  grip:'M40 31L54 27 68 33 58 43H41L35 38Z',
  guard:'M64 28H83L80 36 70 40Z',
  detail:'M28 15H90M30 20H95M12 21V34M24 43H36M88 27L93 30',
  wear:{x:35,y:14,width:47,height:7}
 }),
 mp7:Object.freeze({
  frame:'M5 22L25 19 36 13H85L94 18H114V24H92L83 31H62L55 52H41L43 31H34L29 43H22L23 32 5 30Z',
  metal:'M25 19L36 13H85L94 18H114V24H92L83 31H36L25 28Z',
  grip:'M44 33H59L53 50H44Z',
  guard:'M59 30H77L74 39H59Z',
  detail:'M36 17H86M37 26H84M74 19V24M79 19V24M84 19V24M8 25H22',
  wear:{x:39,y:17,width:33,height:9}
 }),
 'veil-4':Object.freeze({
  frame:'M6 22L21 14H45L53 9H88L104 15H115V25H103L94 34 70 36 61 54H47L46 36 25 43 12 34Z',
  metal:'M21 14H45L53 9H88L104 15H115V25H103L94 34H44L21 28Z',
  grip:'M49 37L66 37 59 51H49Z',
  guard:'M67 33H84L78 43H67Z',
  detail:'M54 13H87L101 18M48 29H94M88 20L96 23M13 24L24 18M24 31L35 34',
  wear:{x:51,y:16,width:36,height:10}
 }),
 // Street hierro: cheap, decades-old guns.
 'cobre-9':Object.freeze({
  frame:'M20 16H92L96 20V28L66 30 60 34 50 35 45 54 28 52 32 30 20 28Z',
  metal:'M20 16H92L96 20V27L20 27Z',
  grip:'M34 31L49 33 43 51 30 50Z',
  guard:'M50 30L70 30 65 39 53 39Z',
  detail:'M24 19H90M22 24H94M80 19V24M84 19V24M33 38L44 40',
  accents:'M22 14H28V16H22ZM29 51L44 52 45 56 28 55Z',
  wear:{x:38,y:18,width:34,height:6}
 }),
 'torque-38':Object.freeze({
  frame:'M18 18H44V14H66V18H110V25H66V30H58L52 34 47 56 30 54 36 34 28 30 18 28Z',
  metal:'M44 14H66V18H110V25H66V30H44Z',
  grip:'M37 33L51 34 45 53 32 52Z',
  guard:'M52 29L66 29 62 38 54 38Z',
  detail:'M48 17V28M54 15V29M60 17V28M68 21H108M20 22H42',
  accents:'M18 14L26 13 28 18 18 18Z',
  wear:{x:68,y:19,width:36,height:5}
 }),
 'rata-9':Object.freeze({
  frame:'M6 20H34V16H96V20H112V24H96V30H50L44 48H32L38 30H6Z',
  metal:'M34 16H96V20H112V24H96V30H34Z',
  grip:'M38 31H50L44 47H34Z',
  guard:'M50 30H60L58 38H50Z',
  detail:'M38 20H92M38 26H92M78 21V25M84 21V25M8 22H24M8 28H24',
  accents:'M62 30H70L69 54H61Z',
  wear:{x:40,y:19,width:36,height:8}
 }),
 // Star BM: slim 1970s Spanish 9 mm with an exposed hammer spur.
 'star-bm':Object.freeze({
  frame:'M14 15H98L101 18V27H74L70 31H62L57 35H52L47 56 30 55 34 33 24 31 14 28Z',
  metal:'M14 15H98L101 18V26H14Z',
  grip:'M35 33L51 35 46 53 32 53Z',
  guard:'M57 31H72L69 40 60 41 57 38Z',
  detail:'M18 18H96M16 24H99M22 17V23M25 17V23M28 17V23M90 18V24M36 37L47 39M34 46L45 48',
  accents:'M11 12L18 11 19 15 12 15ZM92 12H97V15H92ZM30 53L48 54 47 58 29 57Z',
  wear:{x:40,y:17,width:36,height:7}
 }),
 // Beretta 81: compact, rounded 1970s .32 with a round trigger guard.
 'beretta-81':Object.freeze({
  frame:'M16 17Q19 13 28 13H92Q100 13 102 19V27H72L66 32H57L52 34 48 54 31 53 34 32 22 30 16 27Z',
  metal:'M17 17Q19 13 28 13H92Q100 13 102 19V26H17Z',
  grip:'M36 32Q45 30 52 34L47 52 33 51Z',
  guard:'M56 30Q74 28 72 38Q68 44 58 42Z',
  detail:'M21 16H96M19 23H100M76 16V22M80 16V22M84 16V22M38 36L49 36M36 44L47 45',
  accents:'M22 11H28V13H22ZM90 11H95V13H90ZM31 51L49 52 48 56 30 55Z',
  wear:{x:34,y:16,width:40,height:8}
 }),
 // Zabala: side-by-side with sawn barrels, exposed hammers and a cut stock.
 'zabala-12':Object.freeze({
  frame:'M34 21H108V31H70L64 34H38L30 38 12 46 8 40 22 28Z',
  metal:'M34 21H108V31H34Z',
  grip:'M34 24L22 28 7 39 11 48 30 39 38 34Z',
  guard:'M42 33H58Q56 42 48 42 42 41 42 34Z',
  detail:'M54 26H107M54 22V31M60 31V35M40 24H50M47 34V39M52 34V39',
  accents:'M38 21L35 15 40 14 43 21ZM58 31H84V36H60ZM103 19H106V21H103Z',
  wear:{x:58,y:22,width:44,height:8}
 }),
 // Remington 870: long barrel over the tube magazine, ribbed pump, full stock.
 tt33:Object.freeze({
  frame:'M22 13H98V29L78 32H62L48 34 45 57H24L28 32H22Z',
  metal:'M22 13H98V27H22Z',
  grip:'M29 33L47 33 44 55 26 55Z',
  guard:'M48 32H66Q67 42 57 43 49 42 48 34Z',
  detail:'M24 17H96M27 18V26M31 18V26M35 18V26M33 37V52M37 37V52M41 37V52M56 32L54 39',
  accents:'M56 14H68V18H56Z',
  wear:{x:40,y:16,width:36,height:7}
 }),
 makarov:Object.freeze({
  frame:'M26 12H88L95 17V26L86 32H66L50 35 43 58H20L27 32H24Z',
  metal:'M26 12H88L95 17V26H24Z',
  grip:'M28 33L49 34 42 56 22 56Z',
  guard:'M50 33H68Q69 43 59 44 51 43 50 35Z',
  detail:'M27 16H88M29 17V25M33 17V25M37 17V25M58 33L56 40',
  accents:'M56 13H69V18H56Z',
  wear:{x:42,y:15,width:32,height:7}
 }),
 'five-seven':Object.freeze({
  frame:'M22 12H98V26L96 32 68 33 64 41 48 41 45 57 24 57 29 34 22 28Z',
  metal:'M22 12H98V25H22Z',
  grip:'M31 33L48 33 43 54 28 54Z',
  guard:'M49 32H66L63 40H49Z',
  detail:'M24 16H96M26 17V24M30 17V24M34 17V24M76 30H94M56 32L54 38',
  accents:'M57 14H70V18H57Z',
  wear:{x:40,y:15,width:34,height:7}
 }),
 ak47:Object.freeze({
  frame:'M3 25L33 22 37 18H67L70 21H88V25H117V29H88V33H70L66 34 74 50 65 55 56 36H46L43 48H36L38 35 33 34 5 41Z',
  metal:'M33 22L37 18H67V34H33Z',
  grip:'M38 35H46L43 48H36Z',
  guard:'M46 34H56L54 40H47',
  detail:'M37 22H66M88 27H116M58 38L67 52M62 37L70 50M108 20V26',
  accents:'M68 21H87V33H70Z',
  wear:{x:38,y:20,width:26,height:9}
 }),
 'scar-l':Object.freeze({
  frame:'M3 20H32V17H89V22H117V26H89V30H64L68 51 58 53 54 34H45L42 48H34L37 33 24 32 12 44H4Z',
  metal:'M32 17H89V30H32Z',
  grip:'M37 33H45L42 48H34Z',
  guard:'M45 34H54L52 39H46',
  detail:'M33 20H88M50 24H60M72 26H86M57 36L61 51M96 22V26M108 22V26',
  wear:{x:36,y:21,width:32,height:8}
 }),
 r870:Object.freeze({
  frame:'M30 21H55V24H118V28H108V32H55V34H34L24 38 5 46 3 34 20 27Z',
  metal:'M30 21H55V24H118V28H108V32H55V33H30Z',
  grip:'M31 23L20 27 3 34 5 47 24 39 34 34Z',
  guard:'M37 33H51Q49 41 43 41 37 40 37 34Z',
  detail:'M56 28H116M56 24V32M35 25H50M43 34V39M69 29V35M73 29V35M77 29V35M81 29V35',
  accents:'M65 28H88V36H65ZM114 21H117V24H114ZM104 27H107V33H104Z',
  wear:{x:34,y:22,width:70,height:8}
 })
});
// Fallback outlines only: shown when a drawing cannot be loaded.
const ART=Object.freeze({...BASE_ART,'beretta-950':BASE_ART['cobre-9'],'baby-25':BASE_ART.kyonshang,ppk:BASE_ART.makarov,'sw-10':BASE_ART['torque-38'],detective:BASE_ART['torque-38'],cz82:BASE_ART.makarov,aps:BASE_ART.makarov,cz52:BASE_ART.tt33,ppsh:BASE_ART.uzi,'ruger-57':BASE_ART['five-seven'],ucp:BASE_ART.usp,cpw:BASE_ART.mp7,m4a1:BASE_ART['scar-l'],g36c:BASE_ART['scar-l'],sks:BASE_ART.ak47,vz58:BASE_ART.ak47,spas12:BASE_ART.r870,
 'mustang-380':BASE_ART['kyonshang'],'bersa-380':BASE_ART['makarov'],'beretta-84':BASE_ART['beretta-81'],m1911:BASE_ART['tt33'],p220:BASE_ART['p226'],glock21:BASE_ART['glock17'],p38:BASE_ART['sidearm'],luger:BASE_ART['makarov'],hipower:BASE_ART['star-bm'],'mark-2':BASE_ART['cobre-9'],
 'star-s':BASE_ART['star-bm'],'astra-cub':BASE_ART['kyonshang'],'mab-d':BASE_ART['kyonshang'],'beretta-70':BASE_ART['beretta-81'],'zastava-70':BASE_ART['tt33'],'ballester':BASE_ART['tt33'],'llama-38':BASE_ART['torque-38'],'taurus-82':BASE_ART['torque-38'],
 'p99':BASE_ART['p226'],'usp-compact':BASE_ART['usp'],'px4':BASE_ART['sidearm'],'fn509':BASE_ART['glock17'],'cz-p10':BASE_ART['glock17'],'p365':BASE_ART['glock17'],
 c96:BASE_ART['tt33'],webley:BASE_ART['torque-38'],saa:BASE_ART['torque-38'],fn1910:BASE_ART['kyonshang'],'astra-600':BASE_ART['star-bm'],'sw-36':BASE_ART['torque-38'],glock19:BASE_ART['glock17'],p320:BASE_ART['p226'],hk45:BASE_ART['usp'],cz75:BASE_ART['p226'],p22:BASE_ART['makarov'],'lcp-380':BASE_ART['kyonshang'],'deagle-44':BASE_ART['usp'],'python-357':BASE_ART['torque-38'],gp100:BASE_ART['torque-38'],'sw-19':BASE_ART['torque-38'],'sw-29':BASE_ART['torque-38'],redhawk:BASE_ART['torque-38']});
export const INDIVIDUAL_ART_MODELS=Object.freeze([...Object.keys(ART),'beretta-92fs-22','glock17-22']);
export function individualWeaponSprite(model,seed,uses=0){
 const artModel=model==='beretta-92fs-22'?'sidearm':model==='glock17-22'?'glock17':model;
 if(!Object.hasOwn(ART,artModel))return null;
 const profile=weaponPatina(seed);if(!profile)return null;
 const a=ART[artModel],w=a.wear;
 const marks=[...profile.scratches,...weaponServicePatina(seed,uses)];
 // Clip all scratches to the metal and tint only the dedicated grip path.
 const scratches=marks.map((m,i)=>{
  const x=w.x+m.x/27*w.width,y=w.y+m.y/6*w.height;
  return '<path d="M'+x.toFixed(2)+' '+y.toFixed(2)+'l'+m.length+' '+m.slant+'" stroke="'+(i<profile.scratches.length?'#a9a89a':'#d0c3aa')+'" stroke-width=".65" opacity=".8"/>';
 }).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><defs>'+
 '<linearGradient id="frame" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#81817a"/><stop offset=".22" stop-color="#444745"/><stop offset="1" stop-color="#161a19"/></linearGradient>'+
 '<linearGradient id="metal" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#d0cfc3"/><stop offset=".13" stop-color="#777d79"/><stop offset=".4" stop-color="#353a39"/><stop offset=".78" stop-color="#545b58"/><stop offset="1" stop-color="#1c2321"/></linearGradient>'+
 '<linearGradient id="shade" x2="1" y2="1"><stop stop-color="#c1bba4" stop-opacity=".20"/><stop offset=".5" stop-color="#101714" stop-opacity=".06"/><stop offset="1" stop-color="#0b1210" stop-opacity=".60"/></linearGradient>'+
 '<pattern id="texture" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 0l2.4 2.4M2.4 0L0 2.4" stroke="#111815" opacity=".27" stroke-width=".45"/></pattern>'+
 '<clipPath id="metalMask"><path d="'+a.metal+'"/></clipPath></defs>'+
 '<g stroke-linejoin="round" stroke-linecap="round"><path d="'+a.guard+'" fill="none" stroke="#151a19" stroke-width="4"/><path d="'+a.frame+'" fill="url(#frame)" stroke="#101815" stroke-width="1"/>'+
 (a.accents?'<path d="'+a.accents+'" fill="url(#frame)" stroke="#1b211f" stroke-width=".8"/><path d="'+a.guard+'" fill="none" stroke="#777c72" stroke-width=".65" opacity=".8"/>':'')+
 '<path d="'+a.metal+'" fill="url(#metal)" stroke="#202723" stroke-width=".8"/>'+
 '<path d="'+a.grip+'" fill="'+profile.gripColor+'" stroke="#151b17" stroke-width="1"/><path d="'+a.grip+'" fill="url(#shade)"/><path d="'+a.grip+'" fill="url(#texture)"/>'+
 '<path d="'+a.detail+'" fill="none" stroke="#171e1c" stroke-width="1.25"/><path d="'+a.detail+'" fill="none" stroke="#a3a89a" stroke-width=".45" opacity=".4" transform="translate(0 -.65)"/>'+
 '<g clip-path="url(#metalMask)">'+scratches+'</g></g></svg>';
 return {model,svg,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),label:weaponPatinaLabel(seed,uses)};
}
