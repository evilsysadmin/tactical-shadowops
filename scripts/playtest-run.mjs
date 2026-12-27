import {mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {PLAYTEST_SCENARIOS,runPlaytest,summarizePlaytests} from './playtester.mjs';
const arg=(name,fallback)=>{const index=process.argv.indexOf(name);return index===-1?fallback:process.argv[index+1];};
const output=arg('--output','artifacts/playtest.json');
const scenarios=arg('--scenarios',PLAYTEST_SCENARIOS.join(',')).split(',');
const seeds=arg('--seeds','1,7,23').split(',').map(Number);
const maxRounds=Number(arg('--rounds','16'));
if(seeds.length>20||scenarios.length>20||!output)throw Error('invalid runner arguments');
const results=[];
for(const scenario of scenarios)for(const seed of seeds){
 const result=runPlaytest({scenario,seed,maxRounds});results.push(result);
 console.log('PLAYTEST',JSON.stringify({...result,trace:undefined}));
}
const summary=summarizePlaytests(results);
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify({schema:2,policy:'baseline-v1',limits:{maxRounds,maxActions:160},source:process.env.GITHUB_SHA??null,summary,results},null,2)+'\n');
console.log('PLAYTEST_SUMMARY',JSON.stringify(summary));
if(summary.outcomes.error)process.exitCode=1;
