import {directionalIdleTargets} from '../src/directionalIdle.js';
import {directionalWalkTargets} from '../src/directionalWalk.js';
import {directionalAimTargets} from '../src/directionalAim.js';
for(const {url} of [...directionalIdleTargets(),...directionalWalkTargets(),...directionalAimTargets()]){
 try{
  const response=await fetch(url,{headers:{Origin:'https://tactical-shadowops.shadowops.dpdns.org'},signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('HTTP '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  const cors=response.headers.get('access-control-allow-origin');
  if(bytes.subarray(0,4).toString()!=='RIFF'||bytes.subarray(8,12).toString()!=='WEBP')throw Error('invalid WebP');
  if(cors!=='*'&&cors!=='https://tactical-shadowops.shadowops.dpdns.org')throw Error('CORS '+(cors||'missing'));
  console.log('IDLE_ART_OK',url,bytes.length+' bytes','CORS='+cors);
 }catch(error){console.warn('IDLE_ART_UNVERIFIED',url,error.message,'— legacy fallback remains active');}
}
