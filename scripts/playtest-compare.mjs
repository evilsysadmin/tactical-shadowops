import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
export function compareReports(base,current){
 const compatible=base.schema===2&&current.schema===2&&base.policy===current.policy&&base.limits?.maxRounds===current.limits?.maxRounds&&base.limits?.maxActions===current.limits?.maxActions;
 if(!compatible)return {status:'incomparable',reason:'schema, policy or limits differ'};
 const key=r=>JSON.stringify([r.scenario,r.seed]);
 const index=report=>{const m=new Map();for(const r of report.results){const k=key(r);if(m.has(k))throw Error('duplicate cohort member '+k);m.set(k,r);}return m;};
 const a=index(base),b=index(current);
 if(!a.size||a.size!==b.size||[...a.keys()].some(k=>!b.has(k)))return {status:'incomparable',reason:'scenario/seed cohorts differ'};
 const changes=[...a].map(([k,x])=>{const y=b.get(k);return {scenario:x.scenario,seed:x.seed,before:x.outcome,after:y.outcome,actionsDelta:y.actions-x.actions,shotsDelta:y.shots-x.shots,healthDelta:y.health.reduce((n,h)=>n+h,0)-x.health.reduce((n,h)=>n+h,0),flags:[...(y.outcome==='error'?['engine-error']:[]),...(x.outcome==='won'&&y.outcome!=='won'?['lost-win']:[]),...(x.outcome!=='won'&&y.outcome==='won'?['new-win']:[])]};});
 return {status:'compared',base:base.source,current:current.source,changes,alerts:changes.filter(c=>c.flags.length>0)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [base,current,output='artifacts/playtest-comparison.json']=process.argv.slice(2);
 const result=compareReports(JSON.parse(await readFile(base,'utf8')),JSON.parse(await readFile(current,'utf8')));
 await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(result,null,2)+'\n');
 console.log('PLAYTEST_COMPARISON',JSON.stringify(result));
}
