// HTML img does not require CORS for display. Verify the actual response rather
// than treating an absent ACAO header or a successful HEAD as proof of artwork.
export async function probeWebp(url,fetcher=globalThis.fetch){
 try{
  const response=await fetcher(url,{signal:AbortSignal.timeout(6000)});
  if(!response.ok){await response.body?.cancel();return {url,ok:false,reason:'HTTP '+response.status};}
  const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if(type!=='image/webp'){await response.body?.cancel();return {url,ok:false,reason:'Content-Type '+(type||'missing')};}
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length<16||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP')return {url,ok:false,reason:'Invalid WebP signature'};
  return {url,ok:true,bytes:data.length};
 }catch(error){return {url,ok:false,reason:error.cause?.code||error.message||String(error)};}
}
