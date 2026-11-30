export const AUDIO_LEVELS_KEY='tactical-shadowops.audio-levels.v1';
const level=(v,f)=>typeof v==='number'&&Number.isFinite(v)?Math.min(100,Math.max(0,v)):f;
export function normalizeAudioPreferences(v){return {music:level(v?.music,40),effects:level(v?.effects,100),masterEnabled:v?.masterEnabled!==false,musicMuted:v?.musicMuted===true,effectsMuted:v?.effectsMuted===true};}
export function readAudioPreferences(storage){try{return normalizeAudioPreferences(JSON.parse(storage?.getItem(AUDIO_LEVELS_KEY)||'null'));}catch{return normalizeAudioPreferences(null);}}
export function writeAudioPreferences(storage,v){try{if(!storage)return false;storage.setItem(AUDIO_LEVELS_KEY,JSON.stringify(normalizeAudioPreferences(v)));return true;}catch{return false;}}
export function audioChannelEnabled(v,kind){const p=normalizeAudioPreferences(v);return p.masterEnabled&&(kind==='music'?!p.musicMuted&&p.music>0:kind==='effects'?!p.effectsMuted&&p.effects>0:false);}
