// Mission scoring is a pure function, independent from rendering or storage.
export const GHOST_BONUS=100;
export function missionReport(state){
 if(state.phase==="active")return null;
 const success=state.phase==="won";
 // Normalized to 100 per operative so higher Resistencia never inflates score.
 const health=state.agents.reduce((sum,a)=>sum+Math.round(100*Math.min(a.hp,a.maxHp??100)/(a.maxHp??100)),0);
 const seconds=Math.floor(state.time);
 const clean=success&&!state.compromised&&state.playerShots===0;
 // Ghost: a clean extraction where no body was found and no general alarm sounded.
 const takedowns=state.agents.reduce((n,a)=>n+(a.record?.takedowns||0),0),bodiesFound=state.bodiesFound||0,alarm=(state.lockdownEvents||0)>0;
 const ghost=clean&&bodiesFound===0&&!alarm;
 // Stealth and team survival outweigh speed. Failed operations never rank.
 const score=success?Math.max(0,500+(clean?350:0)+(ghost?GHOST_BONUS:0)+Math.round(health*1.5)-Math.min(150,seconds)):0;
 const rank=!success?"—":clean&&health===200?"S":score>=850?"A":score>=650?"B":"C";
 return {success,clean,score,rank,seconds,health,shots:state.playerShots,neutralized:state.neutralized,peak:Math.round(state.alert*100),intelAvailable:!!state.intel,takedowns,bodiesFound,alarm,ghost,intelSecured:success&&state.intel?.collected===true};
}
export function bestScore(previous,report){
 const safe=Number.isSafeInteger(previous)&&previous>=0?previous:0;
 return report?.success?Math.max(safe,report.score):safe;
}
