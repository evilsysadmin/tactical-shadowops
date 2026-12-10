// Production combat is turn-based. Preserve historical real-time snapshots
// without converting their different timing, actions or resource state.
export const LEGACY_REALTIME_ARCHIVE='tactical-shadowops:legacy-realtime-mission:v1';
export function isLegacyRealtimeSave(saved){
 return saved?.mode==='realtime'||saved?.sim?.state?.mode==='realtime';
}
export function archiveLegacyRealtime(storage,key,raw){
 try{
  if(typeof raw!=='string'||!isLegacyRealtimeSave(JSON.parse(raw)))return false;
  const previous=storage.getItem(LEGACY_REALTIME_ARCHIVE);
  if(previous!=null&&previous!==raw)return false;
  if(storage.getItem(key)!==raw)return false;
  storage.setItem(LEGACY_REALTIME_ARCHIVE,raw);
  if(storage.getItem(LEGACY_REALTIME_ARCHIVE)!==raw||storage.getItem(key)!==raw)return false;
  storage.removeItem(key);
  return storage.getItem(key)==null;
 }catch{return false;}
}
