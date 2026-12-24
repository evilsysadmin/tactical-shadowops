// Screenshots are best-effort diagnostic artifacts, independent of validation.
export function createBrowserEvidence(mode='full',logger=console){
 if(!['full','failures'].includes(mode))throw Error('Unknown TACTICAL_BROWSER_EVIDENCE: '+mode);
 let captured=0,skipped=0,failed=0,elapsed=0;
 const capture=async(target,options,diagnostic=false)=>{
  if(mode==='failures'&&!diagnostic){skipped++;return;}
  const started=Date.now();
  try{await target.screenshot({timeout:15000,...options});captured++;}
  catch(error){failed++;logger.warn('Screenshot skipped:',options.path,String(error.message).split('\n')[0]);}
  finally{elapsed+=Date.now()-started;}
 };
 const report=()=>logger.log('TACTICAL_BROWSER_EVIDENCE mode='+mode+' captured='+captured+' skipped='+skipped+' failed='+failed+' elapsed_ms='+elapsed);
 return {capture,report};
}
