// What the walls and doors of each place are made of. Looks only: every wall
// stops people, shots and eyes exactly as before.
export const WALL_ATLAS_KEY='wall-materials-v1',WALL_ATLAS_PATH='art/environment/wall-materials-v1.webp';
// One strip per material, two squares long, skirting board included.
export const WALL_STRIP=Object.freeze({w:640,h:180,squares:2});
export const WALL_ROWS=Object.freeze(['villa','hotel','marble','brick','block','lab','olive','adobe','steel','office']);
const SITES=Object.freeze([
 [/^villa/,'villa'],[/^hotel/,'hotel'],[/^(bank|consulate)/,'marble'],[/^biker/,'brick'],[/^(warehouse|docks|garage|rail-yard)/,'block'],
 [/^(lab|datacenter)/,'lab'],[/^barracks/,'olive'],[/^(desert-town|sahel-mine|mountain-fort)/,'adobe'],[/^(radio-station|night-train)/,'steel'],[/^(black-envelope|mall)/,'office']
]);
// Behind the scenes nobody papers the walls.
const BACK=Object.freeze({hotel:{service:'block',concrete:'villa'},office:{service:'block',concrete:'block'}});
export function wallStyle(site,kind=null){
 const name=typeof site==='string'?SITES.find(([test])=>test.test(site))?.[1]??null:null;
 return BACK[name]?.[kind]??name;
}
export function wallStrip(style,x){
 const row=WALL_ROWS.indexOf(style);if(row<0)return null;
 const part=WALL_STRIP.w/WALL_STRIP.squares;return [((x%WALL_STRIP.squares)+WALL_STRIP.squares)%WALL_STRIP.squares*part,row*WALL_STRIP.h,part,WALL_STRIP.h];
}
// Slab, its light edge, its dark foot and the grooves. Steel is the old door.
const WOOD=Object.freeze({
 villa:Object.freeze({slab:0x5f4025,light:0x8a6f4c,foot:0x332113,groove:0x402917,frame:0xd9cfb8,frameDark:0x8d8268,panels:true}),
 hotel:Object.freeze({slab:0x412418,light:0x745236,foot:0x24120c,groove:0x2a150e,frame:0xa98a56,frameDark:0x6a5330,panels:true}),
 marble:Object.freeze({slab:0x49301c,light:0x7d6341,foot:0x28190e,groove:0x2f1e10,frame:0xcfc7b4,frameDark:0x8c8470,panels:true}),
 brick:Object.freeze({slab:0x332922,light:0x605547,foot:0x1d1712,groove:0x1e1813,frame:0x6b5444,frameDark:0x3a2d24,panels:false}),
 adobe:Object.freeze({slab:0x554630,light:0x7b6c4d,foot:0x302719,groove:0x33291b,frame:0x9c7c50,frameDark:0x5d482d,panels:false}),
 office:Object.freeze({slab:0x54412f,light:0x7f6d57,foot:0x2f2416,groove:0x3a2b1d,frame:0xaeb4b2,frameDark:0x5f6a6c,panels:true})
});
export const doorStyle=site=>{const s=wallStyle(site);return Object.hasOwn(WOOD,s??'')?WOOD[s]:null;};
// A yellow hazard plate belongs in a warehouse, not in somebody's house.
export const plainThreshold=site=>doorStyle(site)!==null;
