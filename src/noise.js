// Noise bubbles: every loud action emits a radius from its source. Guards
// inside it (walls muffle it) leave their patrol to investigate the spot.
// Crouched movement is silent; walking is heard from close by, running
// from twice as far.
// Game balance: loud gunfire is a major map-wide disturbance, not a local footstep.
export const MOVE_SPEED=Object.freeze({drag:.6,run:2.65,walk:1.6,sneak:.95});
export const NOISE=Object.freeze({lure:4.5,takedown:1.6,step:2.6,walk:1.2,door:2.2,glass:3.2,pistol:16,smg:18,shotgun:22,rifle:24,hostile:16});
// A takedown must be made from within this distance of the guard.
export const TAKEDOWN_RANGE=1.15;
// Guard sight ranges and the light level (ambient alpha) that counts as a full lamp.
export const SIGHT=Object.freeze({stand:4.3,crouch:3.0}),LIT_FULL=.15;
// Lures: noisemakers thrown to a visible spot to pull guards away.
export const LURES_PER_OPERATIVE=2,LURE_RANGE=6;
// Smoke grenade: one per operative, thrown like a lure; the cloud blocks sight
// lines through it (guards, cameras and aimed fire) for a few rounds.
// Disguise: a downed guard's uniform. Guards and cameras only see through it
// up close, or when the wearer drags a body, carries the dossier or hacks.
export const DISGUISE=Object.freeze({close:1.6});
// Downed operatives: they bleed out after a few rounds (seconds in realtime)
// unless a teammate revives them with a medkit.
export const BLEED=Object.freeze({rounds:3,seconds:25,reviveHp:35,reach:1.15});
export const SMOKE=Object.freeze({perOperative:1,range:6,radius:1.6,rounds:3,seconds:20});
// Guards notice a downed colleague within this range of their vision cone and search the spot.
export const BODY_SIGHT=4.3,BODY_SEARCH=6;
export const NOISE_STRIDE=.7,NOISE_MUFFLE=.55,NOISE_SEARCH=3.5,NOISE_VISIBLE=1.1;
// A small round makes less of a bang: a .22 is a clap behind a wall, a magnum
// wakes the street up. 9 × 19 mm is the measure; long guns keep their own.
const BANG=Object.freeze({'.22 LR':.5,'.25 ACP':.62,'.32 ACP':.7,'.380 ACP':.8,'.38 Special':.85,'9 × 18 mm':.88,'7,62 × 25 mm':1.15,'.357 Magnum':1.25,'.44 Magnum':1.4});
export const caliberNoise=weapon=>['pistols','smgs'].includes(weapon?.category)?BANG[weapon.caliber]??1:1;
export const gunNoise=weapon=>(weapon?.noiseScale??1)*caliberNoise(weapon);
export const shotNoise=shot=>shot.hostile?NOISE.hostile:shot.weaponCategory==='smgs'?NOISE.smg:shot.weaponCategory==='shotguns'?NOISE.shotgun:shot.weaponCategory==='rifles'?NOISE.rifle:NOISE.pistol;
// Effective reach toward a listener: walls and closed doors cut it.
// Low furniture muffles half as much as a wall.
export const NOISE_MUFFLE_FURNITURE=1-(1-NOISE_MUFFLE)/2;
// path: 'clear' | 'furniture' | 'wall' (booleans: true = clear, false = wall).
export const heardAt=(radius,distance,path)=>distance<=radius*(path===true||path==='clear'?1:path==='furniture'?NOISE_MUFFLE_FURNITURE:NOISE_MUFFLE);
// Radio check: guards report in every few rounds (turn mode) or seconds
// (realtime); a downed guard nobody has found yet is missed, and the nearest free
// colleague is sent to where they went down.
export const RADIO=Object.freeze({rounds:4,seconds:30});
// Hiding spots (tall cabinets) are usable from an adjacent tile.
export const HIDE_REACH=1.25;
// An investigating guard opens any cabinet within this many tiles of where it stops.
export const CABINET_SEARCH=2;
