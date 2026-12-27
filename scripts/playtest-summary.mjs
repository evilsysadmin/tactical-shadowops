import {readFile} from 'node:fs/promises';
const r=JSON.parse(await readFile(process.argv[2],'utf8'));
console.log('## Playtest comparison');
if(r.status!=='compared'){console.log('No comparable baseline: '+r.reason);}
else{
 console.log('Matched sessions: '+r.changes.length);
 console.log('Outcome alerts: '+r.alerts.length);
 console.log('| Scenario | Seed | Before | After | Actions Δ | Health Δ |');
 console.log('|---|---:|---|---|---:|---:|');
 for(const c of r.changes)console.log('| '+[c.scenario,c.seed,c.before,c.after,c.actionsDelta,c.healthDelta].join(' | ')+' |');
}
