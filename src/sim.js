import {recordCasing,casingCleanupPlan} from './casings.js';
import {coordinatesGang,gangMeleeContact,gangCoveringFire} from './gangCoordination.js';
import {DOG,dogProfile,dogSees} from './securityDog.js';
import {gangFlankerPatrols} from './gangFlankers.js';
import {isSuppressor} from './accessoryCatalog.js';
import {companionRecoveryBonus} from './companionRecovery.js';
import {createRescueTarget,rescueEscortPlan,followRescueTarget,rescueAtExit,validRescueSnapshot,rescueSpeedFactor,rescueTreatmentPlan} from './rescueTarget.js';
import {containerMovePlan,consumableRemovalPlan} from './inventoryContainers.js';
import {transferRecoveredPlan} from './carriedLootTransfer.js';
import {bodyLootObjects,bodyLootChoices,bodyLootPartition,lootEntries,bodyConsumablePlan} from './bodyLootSelection.js';
import {carriedLoot} from './carriedLoot.js';
import {pickupLoad,carriedLoad} from './carriedLoad.js';
import {enemyWeaponModel,enemyGameDamage,LONG_SHOT} from './enemyGameDamage.js';
import {crewWording} from './crewWording.js';
import {discardLootPlan} from './carriedLootDiscard.js';
import {carriedAccessoryPlan,carriedWeaponPlan,restoreStowedPlan} from './carriedLootUse.js';
import {recordEquipmentUse} from './equipmentUse.js';
import {guardInventory,objectiveSalvage,salvageDisplayName,salvageDisplayLabel} from './missionSalvage.js';
import {createEnemyProfile,ENEMY_STARTING_ROUNDS,isOddCrew} from './enemyProfiles.js';
import {serviceIdentity} from './operativeIdentity.js';
import {configureAccessory,equipmentSlotLabel} from './accessoryLoadout.js';
import {alertDifficultyFactor,deploymentReserve,extractionRemaining} from './difficulty.js';
import {intelAvailable,intelWindowNotice,extendIntelWindow,startIntelWindowOnPrimary} from './intelWindow.js';
import {activePowerEvent,powerEventNotice,startPowerEventOnIntel} from './ambientEvent.js';
import {RUMMAGE_REACH,SAME_MESS,TIDY_AP,createDrawers,drawerPiece,findName,noteText,validDrawers} from './rummage.js';
import {DOZE_SIGHT,advanceNight,dozes,nightHush} from './nightEvents.js';
import {advanceBreaks,breakHearing,breakSight,onBreak} from './guardBreaks.js';
import {skyHush} from './weather.js';
import {fogEyes,followTracks,makeOpenAir,tread} from './openSky.js';
import {leavePrint} from './gloves.js';
import {geometryFromMap} from './geometry.js';
import {ambientLight,floorKind} from './environment.js';
import {BLACK_ENVELOPE} from './levels.js';
import {isScatter,makeLoadout,reloadPlan,reloadMagazine,spendRound,activeWeapon,switchWeapon,fireMode,FIRE_MODES,weaponDefinition,configureWeapon,weaponJammed} from './loadout.js';
import {conditionEffects,slotCondition,guardGunCondition} from './weaponConditionEffects.js';
import {consumeRoundQuality,jamOccurs,topRoundQuality} from './ammoJam.js';
import {storeLootedRounds} from './roundPool.js';
import {roundEffect} from './ammunitionCatalog.js';
import {armorOf,armoredDamage} from './armor.js';
import {wornArmor,damageArmor,armorExposure,armorTag} from './squadArmor.js';
import {resolveShotImpact} from './shotImpact.js';
import {CRITICAL,basicCritical,aimedShotQuote,gameShotRoll,basicHitZone,resolveAimedShot} from './aimedShot.js';
import {attackOutcomeText} from './attackOutcome.js';
import {canBeFinished,dies} from './casualties.js';
import {applyGuardDisruption,guardDisrupted,expireGuardDisruption} from './guardDisruption.js';
import {makeNavigator} from './navigation.js';
import {FURNITURE} from './furniture.js';
import {reachSamples} from './reach.js';
import {chooseGuardStep,chooseGuardTarget,GUARD_TACTICS} from './guardTactics.js';
import {guardShaken,consumePatrolHesitation} from './guardMorale.js';
import {alertedByNoise,guardFireRange,mustHalt,HALT_NOTICE,COMBAT_HALT_NOTICE} from './guardAlert.js';
import {attackProtection,destinationProtection} from './cover.js';
import {chooseCover} from './findCover.js';
import {bestCoverSpot,shelterAt,braceAt} from './coverSpot.js';
import {COVER_ME,guardPinned} from './coverMe.js';
import {WATCH,cornerOf,covers,crosses,holdsFire,startWatch,watchedRoute,watching} from './rivalWatch.js';
import {MELEE,BRAWL,meleeOdds,resolveMelee,brawlOdds,resolveBrawl} from './melee.js';
import {wildAim,reflexFactor,paceFactor} from './enemyRanks.js';
import {initiativeOrder,initiativeLine,guardActs,guardSlot} from './initiative.js';
import {CIVILIAN,CIVILIAN_ITEMS,CIVILIAN_EXTRAS,civilianCash,createCivilians,validCivilians,stepCivilians,scareCivilian} from './civilians.js';
import {INTIMIDATE,givesUp,intimidateChance} from './intimidate.js';
import {helperFor,sleeps,standUp} from './helpUp.js';
import {newsLine} from './turnNews.js';
import {LISTEN,heardBeyond,heardWords} from './doorListen.js';
import {ASKS,keepsQuiet,HELD,isHeld,stillArmed,watchedBy} from './heldRival.js';
import {BACK,SHOUT,backRoute,pullsBack,shouts,charges,chargeRoute,alarmRun,guardsObjective,loseNerve,mayFlank,flankRoute,mayDive,diveRoute,freezes,bolts,BREAK,FLANK,DIVE} from './rivalHabits.js';
import {bladeDefinition,bladeOf,pocketBlade,rivalBlade} from './blades.js';
import {STALK,armed,behind,stalkRoute,stalkStretch,stalks,unseen} from './rivalStalk.js';
import {STEEL_REACH,resolveSteel,steelLoot,steelOf} from './rivalSteel.js';
import {policeForce} from './policeForce.js';
import {POLICE_GANG,callPolice,advancePolice,createPolice,policeGuards,validPolice} from './police.js';
import {coversMate,hunterComing,hunterDue} from './oldFaces.js';
import {HUSH_AP,PULLS_BACK,SHOUT_REACH,advanceCaptive,captiveAwake,captiveMark,hushCaptive,hushOdds,startCaptive,validCaptive} from './captive.js';
import {joined,turnWheel} from './errands.js';
import {planWalker,planShort,TAIL_REACH,TAIL_CLOSE,WALKS,handsOn,SWOOPS,HUNT_PACE,validPlan,createPlan,createCharges,validPlanSnapshot,chargesLeft,planMark,planDone,planHaul,planDelivered,advancePlan,panicPlan} from './missionPlan.js';
import {createSiege,siegeDone,advanceSiege,waveGuards} from './siege.js';
import {createRaid,callRaid,advanceRaid,raidWaiting} from './raid.js';
import {shotProfile,knocksDown} from './shotModel.js';
import {AP_MAX,AP_COST,ENEMY_SECONDS,movementCost} from './turns.js';
import {makeSecurity,sensorSees,sensorSeesBody,hackAp,hackSeconds,HACK_REACH,SENSOR_GUARD_RADIUS,BLACK_ENVELOPE_SECURITY,LOCKDOWN,HACK_LABELS,CAMERA_JAM} from './security.js';
import {CABINET_SEARCH,HIDE_REACH,RADIO,SIGHT,LIT_FULL,LURES_PER_OPERATIVE,LURE_RANGE,SMOKE,BLEED,DISGUISE,TAKEDOWN_RANGE,BODY_SIGHT,BODY_SEARCH,MOVE_SPEED,NOISE,NOISE_STRIDE,NOISE_SEARCH,NOISE_VISIBLE,gunNoise,shotNoise,heardAt} from './noise.js';
import {characterOf,reachBonus} from './pistolCharacter.js';
import {addKick,kickPenalty,kickShots} from './recoil.js';
import {apMaxFor,reloadApFor,weaponRange,movementStanceFor} from './perks.js';
import {roundActionPoints,woundApPenalty} from './woundReadiness.js';
import {LIMB,aimWound,isBleeding,isMarked,legPace,limbsAfter,limbWords,normalizeLimbs,rivalHit,sparedDamage} from './limbWounds.js';
import {baseSkills,detectionFactor,medkitHealing,reviveHealing,reviveAp,techFactor,takedownNoiseFactor} from './skills.js';
// Black Envelope's grid and partitions live in maps/black-envelope.json.
export const MAP=BLACK_ENVELOPE.grid;
export const THIN_WALLS=BLACK_ENVELOPE.thinWalls;
export const SEARCH_ROUNDS=ENEMY_STARTING_ROUNDS;
// Every other guard (by roster order) carries a field medkit; an operative
// carries at most MEDKIT_CAP.
export const MEDKIT_CAP=3;
export function makeSim(map,{thinWalls=map===MAP?THIN_WALLS:[],furniture=map===MAP?FURNITURE:[],mode='realtime',civilians=[],police=null,vents=map===MAP?BLACK_ENVELOPE.vents:[],builtins=map===MAP?BLACK_ENVELOPE.builtins:[],security=map===MAP?BLACK_ENVELOPE_SECURITY:null,objectiveTile={x:15,y:2},exitTile={x:1,y:1},patrols=null,openDoors=[],reinforcementStart=null,rescue=null,rescueOnly=false,eliminateAll=false,raid=null,siege=null,plan:missionPlan=null,encounterTier='professional',encounterSeed=0,extraMelee=false,dogPatrols=[]}={}){
 const h=map.length,w=map[0].length;
 const cell=(x,y)=>map[y]?.[x]??"#";
 const key=(x,y)=>x+","+y;
 const tile=p=>({x:Math.floor(p.x),y:Math.floor(p.y)});
 const center=(x,y)=>({x:x+.5,y:y+.5});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const doors=new Map();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(cell(x,y)==="+")doors.set(key(x,y),{x,y,open:false,progress:0});
 const doorAt=(x,y)=>doors.get(key(x,y));
 for(const [x,y] of openDoors){const d=doorAt(x,y);if(d)d.open=true;}
 const geometry=geometryFromMap(map,doors,{thinWalls,furniture});
 const pass=(x,y)=>!geometry.blocked(x+.5,y+.5,'navigation');
 const opaque=(x,y)=>geometry.blocked(x+.5,y+.5,'vision');
 const doorTime=.38;
 // The coarse planner can attach a precise position in a freed wall margin
 // only to a reachable adjacent cell center on the same side of the wall.
 function anchor(p){
  const t=tile(p);if(pass(t.x,t.y))return t;
  if(!geometry.clearTravel(p,p))return null;
  return [[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy])=>({x:t.x+dx,y:t.y+dy}))
   .filter(q=>pass(q.x,q.y)&&geometry.clearTravel(p,center(q.x,q.y)))
   .sort((a,b)=>dist(p,center(a.x,a.y))-dist(p,center(b.x,b.y)))[0]||null;
 }
 // `closed` lets operative planning treat locked doors as walls; guards ignore it.
 const path=(from,to,closed=null)=>{
  const s=anchor(from),t=anchor(to);if(!s||!t)return null;
  const q=[s],prev=new Map([[key(s.x,s.y),null]]);
  for(let i=0;i<q.length;i++){const p=q[i];if(p.x===t.x&&p.y===t.y){const out=[];let cur=p;while(cur){out.push(center(cur.x,cur.y));cur=prev.get(key(cur.x,cur.y));}return out.reverse();}
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(pass(x,y)&&!prev.has(k)&&!closed?.(x,y)){prev.set(k,p);q.push({x,y});}}
  }return null;
 };
 const {sight,clearTravel}=geometry;
 const navigator=makeNavigator(geometry,w,h);
 // The escort uses a separate lattice whose cached edges are invalidated
 // when door states change. It cannot open doors or use vents itself.
 let escortNavigator=null,escortDoors='',escortRoute=null;
 function findRescuePath(from,to){
  const signature=[...doors.values()].map(d=>d.open?'1':'0').join('');
  if(!escortNavigator||signature!==escortDoors){
   escortNavigator=makeNavigator({clearTravel:geometry.clearWalk},w,h);
   escortDoors=signature;escortRoute=null;
  }
  if(!escortRoute||dist(escortRoute.goal,to)>.4||
     escortRoute.leader!==state.rescue.leader||state.time<escortRoute.at||
     state.time-escortRoute.at>.4){
   const route=escortNavigator.find(from,to);
   escortRoute={goal:{x:to.x,y:to.y},leader:state.rescue.leader,at:state.time,points:route?.slice(1)??null};
  }
  const points=escortRoute.points;
  if(!points)return null;
  while(points.length>1&&(dist(from,points[0])<.001||geometry.clearWalk(from,points[1])))points.shift();
  if(points.length&&!geometry.clearWalk(from,points[0])){escortRoute=null;return null;}
  return points;
 }
 // The legacy planner retains explicit door approaches and guard patrols.
 function smoothRoute(raw,start){
  if(!raw?.length)return raw;
  const out=[raw[0]];
  let i=0;
  while(i<raw.length-1){
   let next=i+1;
   for(let j=i+2;j<raw.length;j++){
    if(raw.slice(i+1,j).some(p=>doorAt(Math.floor(p.x),Math.floor(p.y))))break;
    if(clearTravel(raw[i],raw[j]))next=j;
   }
   out.push(raw[next]);i=next;
  }
  // Avoid stepping back to the previous tile center when a safe direct segment exists.
  if(out.length>1&&clearTravel(start,out[1]))out[0]={x:start.x,y:start.y};
  return out;
 }
 const agent=(name,x,y)=>({name,serviceId:name,x,y,lures:LURES_PER_OPERATIVE,smokes:SMOKE.perOperative,jammers:CAMERA_JAM.perOperative,route:[],exposure:0,crouch:false,waypoints:[],angle:-Math.PI/2,stride:0,hp:100,maxHp:100,cooldown:0,target:null,holdAt:null,waiting:false,loadout:makeLoadout(),skills:baseSkills(),perks:[],apMax:AP_MAX,record:{shots:0,damageDealt:0,damageTaken:0,neutralizations:0,healing:0,reloads:0,doors:0,hacks:0},hack:null});
 const guard=(points)=>({...center(...points[0]),points,index:points.length>1?1:0,angle:0,route:[],stride:0,mode:"patrol",lastSeen:null,searchTime:0,hp:100,cooldown:0,engaged:false});
 const basePatrols=patrols||[[[5,4],[8,4],[8,2],[5,2]],[[12,4],[17,4],[17,1],[12,1]],[[3,8],[8,8],[8,11],[3,11]],[[12,8],[17,8],[17,11],[12,11]]];
 const extra=extraMelee&&mode==='turns'&&encounterSeed&&!raid&&!siege&&!rescue?gangFlankerPatrols(basePatrols,encounterTier,geometry):[];
 const state={agents:[agent("Vega",2.5,1.5),agent("Echo",3.5,2.5)],guards:[...basePatrols,...extra].map((p,i)=>({...guard(p),...createEnemyProfile(i>=basePatrols.length?1+4*i:i,{tier:encounterTier,seed:encounterSeed,forceSteel:i>=basePatrols.length,role:i<basePatrols.length&&Number.isSafeInteger(reinforcementStart)&&reinforcementStart>=0&&i>=reinforcementStart?'reinforcement':'baseline'})})),selected:0,paused:true,phase:"active",carrier:null,intel:null,time:0,alert:0,message:"Recupera el expediente y vuelve a la extracción.",events:[],doorEvents:0,warningEvents:0,shots:[],shotCount:0,combatRollSeed:Math.floor(Math.random()*4294967296),playerShots:0,neutralized:0,compromised:false};
 for(const i of dogPatrols){if(i<basePatrols.length)state.guards[i]={...guard(basePatrols[i]),...dogProfile()};}
 if(extra.length)state.extraMeleeCount=extra.length;
 if(eliminateAll)state.eliminateAll=true;
 if(raid&&mode==='turns'){state.raid=createRaid(raid);for(const g of state.guards.slice(-raid.gang))g.outside=true;}
 if(siege&&mode==='turns'){state.siege=createSiege(siege,state.guards.length);for(const w of state.siege.waves)for(const g of waveGuards(state,w))g.outside=true;}
 // The patrol car is not on the map: its people wait in a corner nobody sees.
 if(police&&mode==='turns'&&!raid&&!siege&&!eliminateAll){
  const from=state.guards.length;
  for(let i=0;i<POLICE_GANG;i++)state.guards.push({...guard([[0,0]]),...createEnemyProfile(from+i,{tier:'police',seed:encounterSeed||1}),outside:true});
  state.police=createPolice(police,state.guards.length);
 }
 if(mode==='turns'&&civilians.length)state.civilians=createCivilians(civilians);
 if(rescue){if(mode!=='turns'||!Number.isFinite(rescue.x)||!Number.isFinite(rescue.y)||!geometry.clearTravel(rescue,rescue))throw Error('Invalid rescue location or mode');state.rescue=createRescueTarget(rescue);if(rescueOnly)state.rescueOnly=true;}else if(rescueOnly)throw Error('Rescue objective requires a target');
 if(missionPlan){
  if(mode!=='turns'||!validPlan(missionPlan)||rescue||eliminateAll||raid||siege)throw Error('Invalid mission plan');
  state.plan=createPlan(missionPlan);
  const walker=planWalker(missionPlan);if(walker!==null&&(!state.guards[walker]||state.guards[walker].dog))throw Error('The marked man is not on this map');
  if(missionPlan.unarmed)state.agents.forEach(a=>{a.disguised=true;});
  if(missionPlan.kind==='breakout')missionPlan.starts.forEach(([x,y],i)=>Object.assign(state.agents[i],center(x,y)));
 }
 if(mode==='turns'&&furniture.length)state.drawers=createDrawers(furniture,encounterSeed);
 state.security=makeSecurity(security);if(missionPlan?.charges)state.security.charges=createCharges(missionPlan);state.noises=[];state.noiseCount=0;state.bodiesFound=0;state.blackouts=0;state.ventCrawls=0;state.disguises=0;state.filmed=0;state.smokesThrown=0;state.rescues=0;state.keycardOpens=0;state.vents=vents.map(v=>({id:v.id,ends:v.ends.map(e=>({...e}))}));state.smokes=[];state.keycards=0;state.bodiesSearched=0;state.bodiesStashed=0;state.hideSpots=furniture.filter(p=>p.frame==='cabinet').map(p=>({x:p.x+.5,y:p.y+.5,occupant:null,body:null}));state.radio={next:mode==='turns'?RADIO.rounds:RADIO.seconds,misses:0};state.lockdown=false;state.lockdownEvents=0;
 for(const l of state.security.locks){const d=doorAt(l.x,l.y);if(d)d.locked=true;}
 const lockedDoor=(x,y)=>{const d=doorAt(x,y);return !!d&&d.locked&&!d.open;};
 const turnMode=mode==='turns';
 // Only new tactical specialist inventories contain a real lootable jammer.
 if(turnMode)for(const g of state.guards)if(g.profile?.id==='specialist')g.inventory.jammers=1;
 state.mode=turnMode?'turns':'realtime';
 state.turn=turnMode?{round:1,stage:'player',remaining:0}:null;
 if(turnMode){state.paused=false;for(const a of state.agents){a.ap=a.apMax;a.overwatch=false;}}
 const ready=()=>state.phase==='active'&&(!turnMode||state.turn.stage==='player');
 const selectedAgent=()=>state.agents[state.selected];
 // Movement animations may overlap, but other actions still share the normal
 // player/action/enemy phases. The first move owns the undo checkpoint.
 const movementWindow=()=>turnMode&&state.phase==='active'&&!state.paused&&(state.turn.stage==='player'||
  (state.turn.stage==='action'&&state.turn.remaining<=1e-8&&state.agents.some(a=>a.hp>0&&a.route.length)));
 const canOrderMove=()=>{
  const a=selectedAgent();
  return movementWindow()&&!!a&&a.hp>0&&!a.downed&&a.carriedBy==null&&!a.route.length&&!a.hack;
 };
 function spend(a,cost){if(a.ap<cost){notify('AP insuficientes: necesitas '+cost+' AP.');return false;}if(turnMode&&cost>0&&state.turn.stage==='player')remember();a.ap-=cost;return true;}
 // Turn-mode undo: each AP spend in the player stage saves the state before
 // it. You can step back while no guard has noticed anything since then;
 // the history clears when the enemy phase starts.
 const UNDO_LIMIT=8;let undoStack=[];
 let heard={round:-9,times:0,marks:[]};
 const awareness=()=>JSON.stringify([heard.times,state.compromised,state.shotCount,!!state.lockdown,state.guards.map(g=>[g.mode,g.hp,!!g.defiant,g.alarmRun??null,!!g.engaged,!!g.discovered]),state.civilians?.map(c=>[c.mode,!!c.searched]),state.drawers?.filter(d=>d.open).length??0]);
 function remember(){undoStack.push({snap:snapshot(),seen:awareness()});if(undoStack.length>UNDO_LIMIT)undoStack.shift();}
 function previewUndo(){
  const last=undoStack.at(-1),reason=!turnMode?'mode':!last?'none':!ready()?'phase':awareness()!==last.seen?'noticed':null;
  return {ok:reason===null,reason,steps:undoStack.length};
 }
 function undo(){
  const plan=previewUndo();if(!plan.ok)return false;
  const last=undoStack.pop();restore(last.snap);notify('Acción deshecha.');return true;
 }
 function toggleOverwatch(){
  if(!turnMode||!ready())return false;
  const a=selectedAgent();if(a.hp<=0)return false;
  if(a.overwatch){a.overwatch=false;a.ap=Math.min(a.apMax,a.ap+AP_COST.overwatch);notify(a.name+': reserva cancelada.');return true;}
  if(a.loadout.magazine<=0){notify(a.name+': cargador vacío.');return false;}
  if(!spend(a,AP_COST.overwatch))return false;
  a.overwatch=true;notify(a.name+': Overwatch preparado.');return true;
 }
 function reactOverwatch(){
  if(!turnMode||state.turn.stage!=='enemy'||state.phase!=='active')return;
  for(const a of state.agents){
   if(!a.overwatch||a.hp<=0||a.loadout.magazine<=0)continue;
   const g=state.guards.filter(g=>g.hp>0&&dist(a,g)<=weaponRange(a)+LONG_SHOT&&clearSight(a,g)).sort((x,y)=>dist(a,x)-dist(a,y))[0];
   if(!g)continue;
   a.overwatch=false;fire(a,g,false,true);notify(a.name+': disparo de reacción.'+(guardDisrupted(g,state.turn.round)?' Enemigo desestabilizado esta fase.':''));
  }
 }
 // Their side of it: somebody walks through what a seasoned rival is covering.
 const watchSees=(g,a)=>!a.crouch||sees(g,a);
 function watchersReact(strides){
  if(!turnMode||state.turn.stage!=='action')return;
  for(const g of state.guards){
   if(!watching(g))continue;
   if(guardDisrupted(g,state.turn.round)||guardPinned(g,state.turn.round)){delete g.watch;continue;}
   for(const [i,a] of state.agents.entries()){
    const step=(a.stride||0)-strides[i];if(!(step>0)||a.hp<=0||a.hidden!=null||passes(a,dist(g,a))||!covers(g,a,guardReach(g),clearSight)||!watchSees(g,a)||!crosses(g,i,step))continue;
    delete g.watch;g.engaged=true;g.alerted=true;g.mode='combat';g.lastSeen={x:a.x,y:a.y};state.compromised=true;undoStack=[];
    const before=a.hp;fire(g,a,true,true);notify((g.profile?.name??'Un rival')+' os esperaba y dispara a '+a.name+(a.hp<before?' · −'+(before-a.hp)+' de salud.':'. Falla.'));break;
   }
   if(state.phase!=='active')return;
  }
 }
 // Hand the turn to the next block of the combat order that can still act.
 function beginBlock(slot){
  const {order}=state.turn;undoStack=[];
  for(;slot<order.length;slot++){
   const b=order[slot];
   if(b.side==='squad'){
    const able=b.members.filter(i=>state.agents[i].hp>0&&!state.agents[i].downed);if(!able.length)continue;
    state.turn.slot=slot;makeRoom();state.turn.stage='player';state.turn.remaining=0;
    for(const i of able){const a=state.agents[i];a.ap=freshPoints(a);a.overwatch=false;}
    if(!able.includes(state.selected))state.selected=able[0];
    notify('Turno de '+able.map(i=>state.agents[i].name).join(' y ')+'.');tellNews();return true;
   }
   if(!b.env&&!b.members.some(i=>state.guards[i].hp>0))continue;
   state.turn.slot=slot;state.turn.stage='enemy';state.turn.remaining=ENEMY_SECONDS;
   state.guards.forEach((g,i)=>{if(guardActs(state.turn,i)){g.cooldown=0;g.tacticalStep=null;delete g.watch;}});
   notify('Fase enemiga.');return true;
  }
  return false;
 }
 // A rival who has already acted this round carries the effect into the next.
 const effectRound=g=>state.turn.round+(state.turn.order&&guardSlot(state.turn.order,state.guards.indexOf(g))<state.turn.slot?1:0);
 // Whose turn it is can be read elsewhere: what happened meanwhile comes first.
 let newsFrom=0;
 function tellNews(){state.message=newsLine(state.events,newsFrom)||state.message;}
 function endTurn(){
  if(!turnMode||!ready())return false;
  newsFrom=state.events.length;
  if(state.turn.order){for(const i of state.turn.order[state.turn.slot].members)state.agents[i].ap=0;return beginBlock(state.turn.slot+1);}
  undoStack=[];state.turn.stage='enemy';state.turn.remaining=ENEMY_SECONDS;
  for(const g of state.guards){g.cooldown=0;g.tacticalStep=null;delete g.watch;}
  notify('Fase enemiga.');return true;
 }
 const objective=center(objectiveTile.x,objectiveTile.y),exit=center(exitTile.x,exitTile.y);
 function notify(text){const msg=crewWording(text,state.guards);state.message=msg;state.events.push({time:state.time,msg});}
 const selection=()=>state.selected===-1?state.agents:[state.agents[state.selected]];
 function select(i){if((i===-1&&!turnMode)||state.agents[i])state.selected=i;}
 // How they go when upright. Changing it costs nothing; the steps do.
 function toggleGait(){if(turnMode&&!ready())return false;const agents=selection();if(!agents.length)return false;const next=agents.every(a=>a.gait==='walk')?'run':'walk';for(const a of agents)a.gait=next;return next;}
 function toggleCrouch(){if(turnMode&&(!ready()||!spend(selectedAgent(),AP_COST.stance)))return false;const agents=selection(),next=!agents.every(a=>a.crouch);for(const a of agents)a.crouch=next;return next;}
 function clearHold(a){a.holdAt=null;a.waiting=false;}
 function stop(){if(turnMode||state.phase!=="active")return;for(const a of selection()){a.route=[];a.waypoints=[];a.target=null;clearHold(a);}}
 // One optional checkpoint per agent. Appended orders wait behind that checkpoint.
 function hold(){
  if(turnMode||state.phase!=="active")return false;
  const agents=selection().filter(a=>a.hp>0);
  if(!agents.length)return false;
  const remove=agents.every(a=>a.holdAt||a.waiting);
  for(const a of agents){
   if(remove){clearHold(a);continue;}
   if(a.holdAt||a.waiting)continue;
   a.target=null;
   if(a.route.length)a.holdAt={...a.route.at(-1)};
   else a.waiting=true;
  }
  return true;
 }
 function release(){
  if(turnMode||state.phase!=="active")return false;
  // No premature release: all marked units must have arrived.
  const marked=state.agents.filter(a=>a.holdAt||a.waiting);
  if(!marked.length||marked.some(a=>!a.waiting))return false;
  for(const a of marked)clearHold(a);
  notify("Equipo: adelante.");return true;
 }
 function arrive(p,t){if(p.holdAt&&dist(p.holdAt,t)<.001){p.holdAt=null;p.waiting=true;return true;}return false;}
 // Preserve exact clicks on safe floor. Door destinations stay at their center;
 // near-wall clicks fall back to the safe tile center instead of clipping.
 function resolveDestination(x,y){
  const t=tile({x,y});
  const p={x,y};
  if(clearTravel(p,p))return p;
  return pass(t.x,t.y)?center(t.x,t.y):null;
 }
 function planMove(start,destination,{ignoreLocks=false}={}){
  // A direct segment may not cross a door, even if it is currently open.
  if(clearTravel(start,destination))return [{x:start.x,y:start.y},{...destination}];
  const raw=path(start,destination,ignoreLocks?null:lockedDoor);
  // Keep the proven door timing contract; use the finer graph for local detours.
  if(!raw?.some(p=>doorAt(Math.floor(p.x),Math.floor(p.y)))){
   const local=navigator.find(start,destination);if(local)return local;
  }
  const route=smoothRoute(raw,start);
  if(!route?.length)return null;
  // A coarse attachment must not introduce an unchecked jump from a free margin.
  const startTile=tile(start);
  if(!pass(startTile.x,startTile.y)&&!clearTravel(start,route[0]))return null;
  const last=route.at(-1);
  if(dist(last,destination)>.000001){
   if(!clearTravel(last,destination))return null;
   // Only replace the final center when the approach remains clear.
   if(route.length>1&&clearTravel(route.at(-2),destination))route[route.length-1]={...destination};
   else route.push({...destination});
  }
  return route;
 }
 // Pure preview and commit share the same planner and cost calculation.
 function previewMove(x,y,allowPartial=false){
  if(!canOrderMove()||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const a=selectedAgent(),destination=resolveDestination(x,y);
  const route=destination&&planMove(a,destination);
  if(!route?.length){
   // Explain an electronic lock: show the route up to it and what it costs to act there.
   const through=destination&&planMove(a,destination,{ignoreLocks:true});
   const lock=through?.map(p=>doorAt(Math.floor(p.x),Math.floor(p.y))).find(d=>d?.locked&&!d.open);
   if(lock){const stop=through.findIndex(p=>doorAt(Math.floor(p.x),Math.floor(p.y))===lock);return {ok:false,reason:'locked',available:a.ap,destination,route:through.slice(0,stop+1),distance:0,doors:0,ap:hackAp(a.skills),obstacles:[{kind:'lock',x:lock.x+.5,y:lock.y+.5,ap:hackAp(a.skills),action:'Hackear cerradura (F)'}]};}
   return {ok:false,reason:'blocked',available:a.ap,destination:null,route:[],obstacles:[]};
  }
  const cost=movementCost(a,route,movementStanceFor(a),doorAt,legPace(a));
  const taken=occupant(destination,a);
  if(taken)return {...cost,available:a.ap,ok:false,reason:'crowded',destination,route,obstacles:[{kind:'unit',x:taken.x,y:taken.y,ap:0,action:'Posición ocupada'+(taken.name?' por '+taken.name:crewWording(' por un vigilante',state.guards))}]};
  // Each closed door is an explicit action on the route: it opens on arrival for +1 AP.
  const obstacles=[...new Set(route.map(p=>doorAt(Math.floor(p.x),Math.floor(p.y))).filter(d=>d&&!d.open))].map(d=>({kind:'door',x:d.x+.5,y:d.y+.5,ap:AP_COST.door,action:'Abrir puerta'}));
  // Guards do not move during the squad phase: a route through one is not walkable.
  const guard=state.guards.find(g=>g.hp>0&&dist(a,g)>=.42&&routeTouches(a,route,g,.42));
  if(guard)return {...cost,available:a.ap,ok:false,reason:'occupied',destination,route,obstacles:[...obstacles,{kind:'guard',x:guard.x,y:guard.y,ap:0,action:crewWording('Vigilante en la ruta',state.guards)}]};
  const full={...cost,available:a.ap,ok:cost.ap>0&&cost.ap<=a.ap,reason:!cost.ap?'stationary':cost.ap>a.ap?'budget':null,destination,route,obstacles};
  if(!allowPartial||full.reason!=='budget'||a.ap<=0)return full;
  // Follow the original path, preserving its door waypoints. Sample the
  // final affordable segment to within .05 world units, without rounding AP.
  const stance=movementStanceFor(a);
  const prefix=[];let previous={x:a.x,y:a.y},best=null;
  for(const end of route){
   const length=dist(previous,end),count=Math.max(1,Math.ceil(length/.05));
   for(let i=1;i<=count;i++){
    const t=i/count,p={x:previous.x+(end.x-previous.x)*t,y:previous.y+(end.y-previous.y)*t};
    const candidate=[...prefix,p],price=movementCost(a,candidate,stance,doorAt,legPace(a));
    if(price.ap>a.ap)return best||full;
    if(price.ap>0&&price.distance>.01&&!doorAt(Math.floor(p.x),Math.floor(p.y))&&clearTravel(p,p)&&!occupant(p,a)){
     const doors=new Set(candidate.map(q=>doorAt(Math.floor(q.x),Math.floor(q.y))).filter(d=>d&&!d.open));
     best={...price,available:a.ap,ok:true,reason:null,partial:true,requestedDestination:destination,requestedRoute:route,requestedAp:cost.ap,destination:p,route:candidate,obstacles:obstacles.filter(o=>doors.has(doorAt(Math.floor(o.x),Math.floor(o.y))))};
    }
   }
   prefix.push(end);previous=end;
  }
  return best||full;
 }
 // Two units never end a move on the same spot: a destination is taken by any
 // operative (standing, down, or already heading there) or living guard.
 const SPACING=.6;
 // Nobody ends a move standing on somebody else: the one who arrived steps aside.
 function makeRoom(){
  const standing=()=>[...state.agents,...state.guards.filter(g=>!g.outside)].filter(q=>q.hp>0);
  for(const g of state.guards){
   if(g.hp<=0||g.outside||!standing().some(o=>o!==g&&dist(o,g)<.6))continue;
   let best=null;
   for(const r of [.7,1,1.4,2])for(let i=0;i<8&&!best;i++){
    const angle=i*Math.PI/4,p={x:g.x+Math.cos(angle)*r,y:g.y+Math.sin(angle)*r};
    if(clearTravel(p,p)&&clearTravel(g,p)&&!doorAt(Math.floor(p.x),Math.floor(p.y))&&!standing().some(o=>o!==g&&dist(o,p)<.6))best=p;
   }
   if(best){g.x=best.x;g.y=best.y;}
  }
 }
 function occupant(p,self){
  for(const o of state.agents){if(o===self||(self&&o.carriedBy===state.agents.indexOf(self)))continue;const end=o.route.length?o.route.at(-1):o;if(dist(o,p)<SPACING||dist(end,p)<SPACING)return o;}
  return state.guards.find(g=>g.hp>0&&dist(g,p)<SPACING)||state.civilians?.find(c=>c.mode!=='subdued'&&dist(c,p)<SPACING)||null;
 }
 // A noise bubble: patrolling or searching guards that hear it go to look.
 // Guards in combat or with eyes on an operative are already busy.
 function emitNoise(at,loud,kind,skip=null){
  const radius=loud*Math.min(nightHush(state),skyHush(state));
  const p={x:at.x,y:at.y};state.noiseCount++;
  if(turnMode&&state.civilians&&alertedByNoise(kind))for(const c of state.civilians)if(heardAt(radius,dist(c,p),geometry.soundPath(c,p)))scareCivilian(c,p,state,notify);
  state.noises.push({id:state.noiseCount,x:p.x,y:p.y,radius,kind,time:state.time});
  for(const g of state.guards){
   if(g.hp>0&&alertedByNoise(kind)&&heardAt(radius,dist(g,p),geometry.soundPath(g,p)))g.alerted=true;
   if(g===skip||g.hp<=0||g.outside||g.engaged||g.mode==='combat'||g.mode==='suspect')continue;
   const d=dist(g,p);if(!heardAt(radius*breakHearing(g),d,geometry.soundPath(g,p)))continue;
   // Close protection answers gunfire by going to what it guards.
   const post=turnMode&&!state.eliminateAll&&!state.rescueOnly&&!state.plan&&alertedByNoise(kind)&&guardsObjective(g,state.carrier)&&path(g,objective)?.length?{...objective}:p;
   g.mode='investigate';g.lastSeen=post;g.searchTime=Math.max(g.searchTime||0,NOISE_SEARCH);g.route=path(g,post)||[];g.heard=state.noiseCount;
  }
 }
 function routeTouches(start,route,p,radius){
  let prev=start;
  for(const q of route){const dx=q.x-prev.x,dy=q.y-prev.y,len=dx*dx+dy*dy,t=len?Math.max(0,Math.min(1,((p.x-prev.x)*dx+(p.y-prev.y)*dy)/len)):0;if(Math.hypot(prev.x+dx*t-p.x,prev.y+dy*t-p.y)<radius)return true;prev=q;}
  return false;
 }
 function previewDestinationProtection(destination,knownGuards=state.guards){
  if(!canOrderMove()||!destination||!Number.isFinite(destination.x)||!Number.isFinite(destination.y))return null;
  return destinationProtection(geometry,destination,knownGuards,guardReach);
 }
 // `known` guards are the ones in sight: a hidden one must not leave a hole
 // in what is shown, so its tiles count as open until it is seen.
 function* reachableSamples(known=state.guards){
  if(!canOrderMove())return;
  const a=selectedAgent();
  yield* reachSamples({agent:{x:a.x,y:a.y,ap:a.ap,crouch:a.crouch},stance:movementStanceFor(a),width:w,height:h,preview:(x,y)=>{const plan=previewMove(x,y),o=plan?.obstacles?.at(-1),unseen=!plan?.ok&&['unit','guard'].includes(o?.kind)&&plan.destination&&plan.ap<=plan.available&&state.guards.some(g=>!known.includes(g)&&Math.hypot(g.x-o.x,g.y-o.y)<.01);return unseen?{...plan,ok:true}:plan;},clear:p=>clearTravel(p,p),occupied:(x,y)=>[...state.agents,...known.filter(g=>g.hp>0)].some(p=>dist(p,{x,y})<.4)});
 }
 function previewFindCover(knownGuards=[]){
  if(!ready()||state.selected<0||!Array.isArray(knownGuards)||(turnMode&&!canOrderMove()))return null;
  const a=selectedAgent();if(!a||a.hp<=0||a.downed)return null;
  const threats=knownGuards.filter(g=>state.guards.includes(g)&&g.hp>0);
  if(!threats.length)return {ok:false,reason:'no-threat'};
  let candidates;
  if(turnMode){
   candidates=[...reachableSamples()].filter(Boolean).map(p=>({...p,cost:p.ap,distance:dist(a,p)}));
  }else{
   candidates=[];
   for(let y=Math.max(0,Math.floor(a.y-4));y<Math.min(h,Math.ceil(a.y+4));y++)for(let x=Math.max(0,Math.floor(a.x-4));x<Math.min(w,Math.ceil(a.x+4));x++){
    const p={x:x+.5,y:y+.5},distance=dist(a,p);
    if(distance<.1||distance>4||!clearTravel(p,p)||occupant(p,a))continue;
    const route=planMove(a,p);if(!route?.length)continue;
    const length=route.reduce((sum,q,i)=>sum+(i?dist(route[i-1],q):dist(a,q)),0);
    if(length<=6)candidates.push({...p,distance,cost:length});
   }
  }
  const best=chooseCover(geometry,a,threats,candidates);
  return best?{ok:true,...best}:{ok:false,reason:'no-cover'};
 }
 // One order for the pair: the partner pins a visible rival, the selected
 // operative runs, and control passes to the partner for the next leap.
 function previewCoverMe(x,y,knownGuards=[]){
  if(!turnMode||!canOrderMove()||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const mover=state.selected,plan=previewMove(x,y),fail=reason=>({ok:false,reason,mover,...(plan?.destination?{destination:plan.destination}:{})});
  const partner=state.agents.findIndex((o,i)=>i!==mover&&o.hp>0&&!o.downed&&o.carriedBy==null&&o.carrying==null&&o.dragging==null&&!o.hack&&o.hidden==null&&!o.route.length);
  if(partner<0)return fail('no-partner');
  const p=state.agents[partner],known=knownGuards.filter(g=>state.guards.includes(g)&&g.hp>0);
  if(!known.length)return fail('no-threat');
  const seen=known.filter(g=>clearSight(p,g)),near=seen.filter(g=>dist(p,g)<=Math.max(COVER_ME.reach,weaponRange(p)));
  if(!near.length)return fail(seen.length?'range':'blocked');
  if(weaponJammed(p.loadout))return fail('jammed');
  if(p.loadout.magazine<COVER_ME.rounds+(p.overwatch?1:0))return fail('ammo');
  if(p.ap<COVER_ME.ap)return fail('partner-ap');
  if(!plan?.ok)return fail('move');
  // First whoever could shoot at the destination, then whoever is closest.
  const danger=g=>attackProtection(geometry,g,plan.destination).multiplier,target=near.sort((a,b)=>danger(b)-danger(a)||dist(a,plan.destination)-dist(b,plan.destination))[0];
  return {ok:true,reason:null,mover,partner,ap:plan.ap,partnerAp:COVER_ME.ap,rounds:COVER_ME.rounds,destination:plan.destination,target:state.guards.indexOf(target),pinned:near.filter(g=>dist(g,target)<=COVER_ME.spread).map(g=>state.guards.indexOf(g))};
 }
 function coverMe(x,y,knownGuards=[]){
  const plan=previewCoverMe(x,y,knownGuards);if(!plan?.ok)return false;
  const a=state.agents[plan.mover],p=state.agents[plan.partner],g=state.guards[plan.target],route=previewMove(x,y).route;
  if(!spend(a,plan.ap))return false;p.ap-=plan.partnerAp;
  unhide(a);unhide(p);clearHold(p);p.target=null;blowCover(p,'disparo: el disfraz ya no sirve.');p.angle=Math.atan2(g.y-p.y,g.x-p.x);p.cooldown=.65;
  const weapon=activeWeapon(p.loadout),from={x:p.x,y:p.y},length=Math.max(.01,dist(p,g));let loudest=0;
  for(const side of [-1,1,-.6].slice(0,plan.rounds)){
   const round=roundEffect(consumeRoundQuality(p.loadout.slots?.[p.loadout.activeSlot]),{suppressed:isSuppressor(weapon.accessory)});spendRound(p.loadout);recordEquipmentUse(p,p.loadout.activeSlot);p.record.shots++;
   // Around the target, never at it: these rounds are meant to keep heads down.
   const aim={x:g.x-(g.y-p.y)/length*side*.55,y:g.y+(g.x-p.x)/length*side*.55},impact=resolveShotImpact(geometry,from,aim,{hit:false,range:Math.hypot(aim.x-from.x,aim.y-from.y)+Math.max(w,h)});
   const shot={id:++state.shotCount,sourceIndex:plan.partner,targetIndex:-1,from,to:impact.point,impact:impact.kind,actualDamage:0,downed:false,hostile:false,weaponCategory:weapon.category,time:state.time,cover:'none',damage:0,reaction:false};
   state.shots.push(shot);recordCasing(state,p);state.playerShots++;loudest=Math.max(loudest,shotNoise(shot)*gunNoise(weapon)*round.noise);
  }
  state.compromised=true;emitNoise(from,loudest,'shot');
  for(const i of plan.pinned){const o=state.guards[i];o.pinnedRound=effectRound(o);applyGuardDisruption(o,effectRound(o));o.engaged=true;o.mode='combat';o.route=[];o.lastSeen={...from};}
  // Both finish low behind whatever shelters them, watching the pinned rival.
  const hunker=(o,at)=>{const object=shelterAt(geometry,at);delete o.brace;if(object)o.brace=braceAt({x:at.x,y:at.y,object},[g]);};
  hunker(p,from);hunker(a,plan.destination);
  a.target=null;clearHold(a);a.route=route;a.waypoints=[plan.destination];
  state.turn.stage='action';state.turn.remaining=.3;state.selected=plan.partner;
  notify(p.name+' cubre a '+a.name+'. '+(plan.pinned.length>1?plan.pinned.length+' rivales clavados':'Rival clavado')+' en su posición.');return true;
 }
 // Pointing at something solid means "get behind that": furniture, a wall or a
 // corner. Floor right beside them counts when it hides from everyone in view.
 // Null when there is nothing to hide behind.
 function previewCoverAt(x,y,knownGuards=[]){
  if(!turnMode||!canOrderMove()||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const tx=Math.floor(x),ty=Math.floor(y),kind=cell(tx,ty),a=selectedAgent(),threats=knownGuards.filter(g=>state.guards.includes(g)&&g.hp>0);
  const builtinAt=(bx,by)=>cell(bx,by)==='#'?builtins.find(f=>f.y===by&&bx>=f.x&&bx<f.x+(f.span||1)):undefined,thing=(bx,by)=>cell(bx,by)==='F'||!!builtinAt(bx,by);
  const frameAt=o=>furniture.find(f=>f.x===Math.floor(o.x)&&f.y===Math.floor(o.y))?.frame??builtinAt(Math.floor(o.x),Math.floor(o.y))?.frame??(cell(Math.floor(o.x),Math.floor(o.y))==='F'?null:'wall');
  if(kind!=='F'&&kind!=='#'){
   if(!threats.length||doorAt(tx,ty))return null;
   const p=resolveDestination(x,y);if(!p)return null;
   const object=shelterAt(geometry,p);if(!object||destinationProtection(geometry,p,threats,Infinity).exposed)return null;
   const plan=previewMove(p.x,p.y);if(!plan?.ok)return null;
   const best=bestCoverSpot(geometry,threats,[{...p,ap:plan.ap}]);
   return best?{ok:true,reason:null,...best,frame:object.wall?'wall':frameAt(object),object}:null;
  }
  // Furniture built into a wall is furniture all the same.
  const solid=thing(tx,ty);if(!solid&&!threats.length)return null;
  const object={x:tx+.5,y:ty+.5},frame=frameAt(object),options=[];let need=Infinity;
  // Pointing at one side of it asks for that side, past whatever stands against
  // it, as long as it hides from everyone in view. Its middle leaves the choice.
  const px=x-object.x,py=y-object.y;
  if(Math.max(Math.abs(px),Math.abs(py))>.2){
   const sx=Math.abs(px)>=Math.abs(py)?Math.sign(px):0,sy=sx?0:Math.sign(py);let ox=tx,oy=ty;
   while(solid&&thing(ox+sx,oy+sy)){ox+=sx;oy+=sy;}
   const p={x:ox+sx+.5,y:oy+sy+.5},near={x:ox+.5,y:oy+.5},hides=!destinationProtection(geometry,p,threats,Infinity).exposed;
   if(hides&&cell(ox+sx,oy+sy)!=='#'&&!doorAt(ox+sx,oy+sy)&&clearTravel(p,p)){
    const beside=frameAt(near),side={frame:beside,object:near,...bestCoverSpot(geometry,threats,[{...p,ap:0}])};
    if(dist(a,p)<.3)return {...side,x:a.x,y:a.y,ok:false,reason:'already'};
    const plan=previewMove(p.x,p.y);
    if(plan?.ok&&dist(plan.destination,p)<.05)return {...side,ap:plan.ap,ok:true,reason:null};
    if(plan?.reason==='budget')return {ok:false,reason:'far',missing:Math.max(1,plan.ap-a.ap),frame:beside,object:near};
   }
  }
  if(dist(a,object)<=1.45)options.push({x:a.x,y:a.y,ap:0});
  // Things standing together shelter as one: the free side may be the neighbour's.
  const mass=[[tx,ty]],tried=new Set();
  if(solid&&threats.length)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(thing(tx+dx,ty+dy))mass.push([tx+dx,ty+dy]);
  for(const [mx,my] of mass)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const cx=mx+dx,cy=my+dy,p={x:cx+.5,y:cy+.5},key=cx+','+cy;if(tried.has(key)||cell(cx,cy)==='#'||doorAt(cx,cy)||!clearTravel(p,p))continue;
   // A corner spot is no use when the thing itself is not what protects.
   if(dx&&dy&&!threats.length)continue;
   tried.add(key);const plan=previewMove(p.x,p.y);
   if(plan?.ok&&dist(plan.destination,p)<.05)options.push({...p,ap:plan.ap,...(mx===tx&&my===ty?{}:{object:{x:mx+.5,y:my+.5}})});
   else if(plan?.reason==='budget'&&(!threats.length||!destinationProtection(geometry,p,threats,Infinity).exposed))need=Math.min(need,plan.ap);
  }
  const best=bestCoverSpot(geometry,threats,options);
  if(!best)return !solid?null:{ok:false,reason:need<Infinity?'far':'no-cover',...(need<Infinity?{missing:Math.max(1,need-a.ap)}:{}),frame,object};
  return best.ap?{frame,object,...best,ok:true,reason:null}:{frame,object,...best,ok:false,reason:'already'};
 }
 function findCover(knownGuards=[]){
  const plan=previewFindCover(knownGuards);return !!plan?.ok&&coverOrder(plan,knownGuards);
 }
 // Go behind it and stay down there; already in place, just get down.
 function coverOrder(plan,knownGuards=[]){
  const a=selectedAgent();if(!plan||!a||plan.reason!=='already'&&!order(plan.x,plan.y))return false;
  const spot={...plan,object:plan.object??shelterAt(geometry,plan)};
  a.brace=braceAt(spot,knownGuards.filter(g=>state.guards.includes(g)&&g.hp>0));return true;
 }
 function takeCover(x,y,knownGuards=[]){
  const plan=previewCoverAt(x,y,knownGuards);return !!plan&&(plan.ok||plan.reason==='already')&&coverOrder(plan,knownGuards);
 }
 function order(x,y,append=false,allowPartial=false){
  if(!(turnMode?canOrderMove():ready())||!Number.isFinite(x)||!Number.isFinite(y)||(turnMode&&append))return false;
  if(turnMode){
   const p=previewMove(x,y,allowPartial),a=selectedAgent();
   if(!p?.ok){if(p?.reason==='budget')notify('AP insuficientes: necesitas '+p.ap+' AP.');else if(p?.reason==='blocked')notify('Ruta no disponible.');else if(p?.reason==='locked')notify('Cerradura electrónica en la ruta: acércate y '+(state.keycards?'usa la tarjeta':'hackéala')+' (F).');else if(p?.reason==='occupied')notify('Un vigilante bloquea la ruta.');else if(p?.reason==='crowded')notify(p.obstacles[0].action+': elige otro punto.');return false;}
   if(!spend(a,p.ap))return false;
   delete a.strike;delete a.approach;delete a.brace;state.turn.stage='action';state.turn.remaining=0;a.target=null;clearHold(a);a.route=p.route;a.waypoints=[p.destination];return true;
  }
  const agents=selection();
  const destination=resolveDestination(x,y);
  if(!destination){notify("Ruta no disponible.");return false;}
  const target=anchor(destination)||tile(destination);
  const candidates=[destination,...[[0,0],[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>(dx||dy||!pass(Math.floor(destination.x),Math.floor(destination.y)))&&pass(target.x+dx,target.y+dy)).map(([dx,dy])=>center(target.x+dx,target.y+dy))].filter((p,i,all)=>all.findIndex(q=>dist(p,q)<.6)===i);
  const plans=[],used=new Set();
  for(const a of agents){
   const start=append&&a.route.length?a.route[a.route.length-1]:a;
   let options=candidates.filter(p=>!used.has(key(p.x,p.y))&&!occupant(p,a)&&!plans.some(o=>dist(o.p,p)<SPACING));
   if(agents.length===1||plans.length===0)options=options.slice(0,1);
   const routes=options.map(p=>({p,route:planMove(start,p)})).filter(o=>o.route);
   const length=o=>o.route.reduce((sum,p,i)=>sum+(i?dist(p,o.route[i-1]):dist(start,p)),0);
   routes.sort((a,b)=>length(a)-length(b));
   const best=routes[0];if(!best){notify(options.length?"Ruta de equipo no disponible.":"Posición ocupada: elige otro punto.");return false;}
   used.add(key(best.p.x,best.p.y));plans.push({a,...best});
  }
  for(const {a,p,route} of plans){
   a.target=null;
   if(append&&(a.route.length||a.waiting)){a.route.push(...(a.route.length?route.slice(1):route));a.waypoints.push(p);}
   else{clearHold(a);a.route=route;a.waypoints=[p];}
  }
  return true;
 }
 // Hack targets: unhacked terminals/computers in reach and sight, or an
 // adjacent electronically locked door. Guards carry keycards; operatives hack.
 function hackTargets(a){
  const out=[];
  for(const t of state.security.terminals)if(!t.hacked&&dist(a,t)<=HACK_REACH&&sight(a,t))out.push({kind:'terminal',id:t.id,x:t.x,y:t.y,item:t});
  for(const c of state.security.computers)if(!c.hacked&&dist(a,c)<=HACK_REACH&&sight(a,c))out.push({kind:'computer',id:c.id,x:c.x,y:c.y,item:c});
  for(const p of state.security.alarms)if(!p.hacked&&dist(a,p)<=HACK_REACH&&sight(a,p))out.push({kind:'alarm',id:p.id,x:p.x,y:p.y,item:p});
  for(const b of state.security.breakers)if(!b.hacked&&dist(a,b)<=HACK_REACH&&sight(a,b))out.push({kind:'breaker',id:b.id,x:b.x,y:b.y,item:b});
  if(!(state.plan?.right&&planDone(state)))for(const c of state.security.charges??[])if(!c.hacked&&dist(a,c)<=HACK_REACH&&sight(a,c))out.push({kind:'charge',id:c.id,x:c.x,y:c.y,item:c});
  for(const d of doors.values()){if(!d.locked)continue;const c=center(d.x,d.y);if(dist(a,c)<=1.55&&Math.abs(tile(a).x-d.x)+Math.abs(tile(a).y-d.y)<=1)out.push({kind:'lock',id:key(d.x,d.y),x:c.x,y:c.y,item:d});}
  return out.sort((p,q)=>dist(a,p)-dist(a,q));
 }
 // Cameras are explicitly targeted via Use; never hijack the existing nearest-device shortcut.
 const findTarget=(a,kind,id)=>{
  if(kind==='sensor'){
   const s=state.security.sensors.find(s=>s.id===id&&s.active&&dist(a,s)<=HACK_REACH&&sight(a,s));
   return s?{kind,id:s.id,x:s.x,y:s.y,item:s}:null;
  }
  if(kind==='lamp'){
   const l=(state.security.lamps??[]).find(l=>l.id===id&&!l.hacked&&dist(a,l)<=HACK_REACH&&sight(a,l)&&zonePowered(l.x,l.y));
   return l?{kind,id:l.id,x:l.x,y:l.y,item:l}:null;
  }
  return hackTargets(a).find(t=>t.kind===kind&&t.id===id)||null;
 };
 function previewHack(index=state.selected,requested=null){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const t=requested==null?hackTargets(a)[0]:findTarget(a,requested.kind,requested.target),card=t?.kind==='lock'&&state.keycards>0,ap=turnMode?(card?AP_COST.keycard:hackAp(a.skills)):0,seconds=turnMode||card?0:hackSeconds(a.skills);
  const reason=state.phase!=='active'?'inactive':!t?'none':a.hack?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,seconds,kind:t?.kind??null,target:t?.id??null,terminal:t?.kind==='terminal'?t.id:null,keycard:card};
 }
 function completeHack(a,t){
  a.hack=null;a.record.hacks++;leavePrint(state,a,t.kind+':'+t.id);
  if(t.kind==='terminal'){t.item.hacked=true;for(const s of state.security.sensors)if(t.item.links.includes(s.id)){s.active=false;s.jamRounds=0;}const extended=extendIntelWindow(state,t.id);notify(a.name+': terminal comprometido. Sensores desactivados.'+(extended?' Ventana de inteligencia ampliada 3 rondas.':''));}
  else if(t.kind==='sensor'){t.item.active=false;t.item.alerted=false;t.item.jamRounds=0;notify(a.name+': cámara desactivada.');}
  else if(t.kind==='computer'){t.item.hacked=true;state.security.patrolsRevealed=true;const cup=state.plan?.tell===t.id?state.security.charges.find(c=>c.id===state.plan.right):null;if(cup)state.plan.known=true;notify(a.name+': datos descargados. Rutas de patrulla reveladas.'+(cup?' Y una costumbre: la suya es la '+(state.plan.deed==='mole'?'taquilla':'taza')+joined(' de '+cup.room)+'.':'')+(state.intel?.revealDevice===t.id&&!state.intel.collected?' Nueva oportunidad: inteligencia secundaria en '+state.intel.room+'.':''));}
  else if(t.kind==='alarm'){t.item.hacked=true;if(state.lockdown&&state.security.alarms.every(p=>p.hacked)){state.lockdown=false;state.lockdownEvents++;notify(a.name+': alarma general silenciada.');}else notify(a.name+': panel de alarma desactivado. La alarma no podrá escalar.');}
  else if(t.kind==='breaker'){
   t.item.hacked=true;state.blackouts++;
   // Technical incidents prefer an available specialist, then the nearest
   // ordinary patrol. Existing investigations and reachability still win.
   const technicalRank=g=>g.profile?.id==='specialist'?0:1;
   const candidates=state.guards.filter(o=>o.hp>0&&!o.dog&&!o.outside&&!o.engaged&&o.mode==='patrol').sort((p,q)=>technicalRank(p)-technicalRank(q)||dist(p,t.item)-dist(q,t.item));
   let g=null,route=null;
   for(const candidate of candidates){const planned=path(candidate,t.item);if(planned?.length){g=candidate;route=planned;break;}}
   if(g){g.mode='investigate';g.searchTime=BODY_SEARCH;g.lastSeen={x:t.item.x,y:t.item.y};g.route=route;g.checked=null;}
   notify(a.name+': apagón. '+(g?(g.profile?.id==='specialist'?'Un especialista va a revisar el cuadro.':'Un vigilante va a revisar el cuadro.'):''));
  }
  else if(t.kind==='lamp'){t.item.hacked=true;notify(a.name+': bombilla rota. Aquí ya no se ve tanto.');emitNoise({x:t.item.x,y:t.item.y},NOISE.glass,'glass');}
  else if(t.kind==='charge'){
   const numbers=turnWheel(t.item);if(numbers){notify(a.name+': un clic. '+(numbers===1?'Queda un número.':'Quedan '+numbers+' números.'));return;}
   t.item.hacked=true;const left=chargesLeft(state),deed=handsOn(state.plan);
   if(deed){notify(a.name+': '+joined(deed.hands+' '+t.item.room)+'. '+(planDone(state)?state.plan.haul?'Es todo. Fuera de aquí.':'Ahora, fuera y sin ruido.':left===1?'Queda uno.':'Quedan '+left+'.'));return;}
   if(!left)state.plan.left=state.plan.fuse;
   notify(a.name+': carga puesta en '+t.item.room+'. '+(left?(left===1?'Queda una.':'Quedan '+left+'.'):'Era la última: '+state.plan.fuse+' turnos para salir.'));
  }
  else{t.item.locked=false;state.doorEvents++;notify(a.name+': cerradura electrónica desbloqueada.');}
 }
 // Searching a downed guard: its keycard opens electronic locks without a hack
 // (one AP, instant and silent), and its spare rounds top up the active weapon.
 const bodyHasLoot=g=>g&&!g.dog&&!g.stashed&&(!g.searched||Array.isArray(g.remainingLoot)&&g.remainingLoot.length>0||g.inventory?.rounds>0||g.inventory?.keycards>0||g.inventory?.medkits>0||g.inventory?.jammers>0);
 function reachableSearchBody(a,g){
  if(!g||g.dog||g.hp!==0||g.stashed)return false;
  if(a.dragging!=null)return state.guards[a.dragging]===g;
  return g.draggedBy==null&&dist(g,a)<=TAKEDOWN_RANGE+.15&&sight(g,a);
 }
 function searchTarget(a,requested){
  if(requested!==undefined){
   const g=Number.isSafeInteger(requested)&&requested>=0?state.guards[requested]:null;
   return reachableSearchBody(a,g)&&bodyHasLoot(g)?g:null;
  }
  return state.guards.filter(g=>reachableSearchBody(a,g)&&bodyHasLoot(g)).sort((p,q)=>dist(p,a)-dist(q,a))[0]||null;
 }
 function previewCasingCleanup(index=state.selected,x,y){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const plan=casingCleanupPlan(state,a,x,y,c=>clearSight(a,c));
  const reason=state.phase!=='active'?'inactive':!turnMode||!ready()?'phase':a.hack||a.dragging!=null||a.carrying!=null?'busy':!plan.count?(plan.pending?'next-round':'none'):a.ap<plan.ap?'budget':null;
  return {...plan,ok:reason===null,reason};
 }
 function collectCasings(index=state.selected,x,y){
  const plan=previewCasingCleanup(index,x,y);if(!plan?.ok)return false;
  const a=state.agents[index];if(!spend(a,plan.ap))return false;
  for(const c of state.casings)if(plan.ids.includes(c.id))c.collected=true;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);notify(a.name+': '+plan.count+' casquillos recogidos.');return true;
 }
 function previewSearch(index=state.selected,selection=null){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const requested=selection?.guard,g=searchTarget(a,requested),ap=turnMode?AP_COST.search:0;
  const clicked=Number.isSafeInteger(requested)&&requested>=0?state.guards[requested]:null;
  const unavailable=reachableSearchBody(a,clicked)&&!bodyHasLoot(clicked)?'looted':'none';
  const reason=state.phase!=='active'?'inactive':!g?unavailable:a.hack?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  const gi=g?state.guards.indexOf(g):-1;
  const inventory=gi>=0?guardInventory(gi,g):{rounds:0,keycards:0,medkits:0,equipment:[]};
  const consumables=bodyConsumablePlan(inventory,a.loadout.medkits<MEDKIT_CAP,selection?.consumables,turnMode&&!(a.jammers>0));
  const medkit=consumables.ok&&consumables.medkit,jammer=consumables.ok&&consumables.jammer===true,rounds=consumables.ok?consumables.rounds:0,keycards=consumables.ok?consumables.keycards:0;
  const objects=g?bodyLootObjects(gi,g):[],carried=carriedLoot(state,a),current=carriedLoad(a,carried);
  const explicit=selection?.consumables!==undefined;
  const partition=bodyLootPartition(objects,selection?.ids??null,current.capacity-current.total-(medkit?1:0)-(jammer?1:0),a.serviceId??a.name,explicit&&!!consumables.any);
  const salvage=selection&&partition.ok?lootEntries(partition.taken):lootEntries(objects);
  // Capacity rejection has already validated the requested IDs. Preview the
  // selected load rather than all remaining objects on the body.
  const overCapacityIds=partition.reason==='capacity'&&Array.isArray(selection?.ids)?new Set(selection.ids):null;
  const load=pickupLoad(a,carried,overCapacityIds?lootEntries(objects.filter(o=>overCapacityIds.has(o.uid))):salvage,medkit,jammer);
  const failure=selection&&selection.guard!==gi?'stale':!consumables.ok?'invalid-selection':!partition.ok?partition.reason:explicit&&!consumables.any&&!partition.taken.length?'empty':g?.searched&&!consumables.any&&!partition.taken.length?'empty':!load.ok?'capacity':null;
  const why=reason??failure,available=consumables.available;
  const incompatibleRounds=inventory.roundsCaliber&&inventory.roundsCaliber!==activeWeapon(a.loadout)?.caliber?inventory.rounds:0;
  return {ok:why===null,reason:why,ap,guard:gi,rounds,keycards,keycard:keycards>0&&state.keycards===0,medkit,jammer,salvage,load,choices:bodyLootChoices(objects),availableConsumables:available,roundsCaliber:inventory.roundsCaliber??null,roundsQuality:inventory.roundsQuality??'surplus',incompatibleRounds,canSelect:reason===null&&(objects.length>0||available.rounds>0||available.keycards>0||available.medkit||available.jammer)};
 }
 function previewLootAccessory(id,index=state.selected,key=state.agents[index]?.loadout?.activeSlot){
  const a=state.agents[index],plan=carriedAccessoryPlan(state,a,id,key);
  if(!plan.ok)return plan;
  const ap=turnMode?2:0;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause',ap};
  if(a.overwatch)return {...plan,ok:false,reason:'reserved',ap};
  if(turnMode&&a.ap<ap)return {...plan,ok:false,reason:'budget',ap};
  return {...plan,ap};
 }
 function useLootAccessory(id,index=state.selected,key=state.agents[index]?.loadout?.activeSlot){
  const plan=previewLootAccessory(id,index,key);if(!plan.ok)return false;
  const a=state.agents[index];
  if(turnMode&&!spend(a,plan.ap))return false;
  a.loadout.slots[plan.key]=plan.slot;a.target=null;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+': accesorio recuperado equipado.');return true;
 }
 function previewLootWeapon(id,index=state.selected,key=state.agents[index]?.loadout?.activeSlot){
  const a=state.agents[index],plan=carriedWeaponPlan(state,a,id,key);
  if(!plan.ok)return plan;
  const ap=turnMode?2:0;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause',ap};
  if(a.overwatch)return {...plan,ok:false,reason:'reserved',ap};
  if(a.hack||a.dragging!=null||a.carrying!=null)return {...plan,ok:false,reason:'busy',ap};
  if(turnMode&&a.ap<ap)return {...plan,ok:false,reason:'budget',ap};
  return {...plan,ap};
 }
 function useLootWeapon(id,index=state.selected,key=state.agents[index]?.loadout?.activeSlot){
  const plan=previewLootWeapon(id,index,key);if(!plan.ok)return false;
  const a=state.agents[index];
  if(turnMode&&!spend(a,plan.ap))return false;
  a.loadout.slots[plan.key]=plan.slot;a.target=null;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+': '+equipmentSlotLabel(plan.slot)+' equipada. Arma anterior guardada; recarga necesaria.');return true;
 }
 function previewRestoreStowed(key,index=state.selected){
  const a=state.agents[index],plan=restoreStowedPlan(state,a,key);
  if(!plan.ok)return plan;
  const ap=turnMode?2:0;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause',ap};
  if(a.overwatch||a.hack||a.dragging!=null||a.carrying!=null)return {...plan,ok:false,reason:'busy',ap};
  if(turnMode&&a.ap<ap)return {...plan,ok:false,reason:'budget',ap};
  return {...plan,ap};
 }
 function restoreStowed(key,index=state.selected){
  const plan=previewRestoreStowed(key,index);if(!plan.ok)return false;
  const a=state.agents[index];if(turnMode&&!spend(a,plan.ap))return false;
  a.loadout.slots[key]=plan.slot;if(plan.otherKey){a.loadout.slots[plan.otherKey]=plan.otherSlot;if(a.loadout.activeSlot===key)a.loadout.activeSlot=plan.otherKey;}a.target=null;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+': equipo original recuperado del inventario.');return true;
 }
 function previewTransferLoot(group,id,toIndex,index=state.selected){
  const a=state.agents[index],b=state.agents[toIndex],plan=transferRecoveredPlan(state,a,b,group,id);
  if(!plan.ok)return plan;
  const ap=turnMode?1:0;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause',ap};
  if([a,b].some(o=>o.hack||o.overwatch||o.dragging!=null||o.carrying!=null))return {...plan,ok:false,reason:'busy',ap};
  if(dist(a,b)>1.5||!sight(a,b))return {...plan,ok:false,reason:'distance',ap};
  if(turnMode&&a.ap<ap)return {...plan,ok:false,reason:'budget',ap};
  return {...plan,ap};
 }
 function transferLoot(group,id,toIndex,index=state.selected){
  const plan=previewTransferLoot(group,id,toIndex,index);if(!plan.ok)return false;
  const a=state.agents[index],b=state.agents[toIndex],g=state.guards[plan.guard];
  if(turnMode&&!spend(a,plan.ap))return false;
  g.recoveredObjects=plan.objects;
  if(plan.legacy){delete g.recoveredBy;delete g.recoveredEquipment;delete g.recoveredWeaponConditions;}
  notify(a.name+': material entregado a '+b.name+'.');return true;
 }
 function previewContainerMove(uid,target,index=state.selected){
  const a=state.agents[index],plan=containerMovePlan(state,a,uid,target);
  if(!plan.ok)return plan;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause'};
  if(a.overwatch||a.hack||a.dragging!=null||a.carrying!=null)return {...plan,ok:false,reason:'busy'};
  return plan;
 }
 function moveContainerItem(uid,target,index=state.selected){
  const plan=previewContainerMove(uid,target,index);if(!plan.ok)return false;
  if(turnMode)remember();
  if(plan.consumableContainers)state.agents[index].consumableContainers=plan.consumableContainers;
  else state.guards[plan.guard].recoveredObjects=plan.objects;
  return true;
 }
 function previewDiscardLoot(group,id,index=state.selected){
  const a=state.agents[index],plan=discardLootPlan(state,a,group,id);
  if(!plan.ok)return plan;
  const ap=turnMode?1:0;
  if(!ready()||!turnMode&&!state.paused)return {...plan,ok:false,reason:turnMode?'phase':'pause',ap};
  if(a.hack||a.overwatch||a.dragging!=null||a.carrying!=null)return {...plan,ok:false,reason:'busy',ap};
  if(turnMode&&a.ap<ap)return {...plan,ok:false,reason:'budget',ap};
  return {...plan,ap};
 }
 function discardLoot(group,id,index=state.selected){
  const plan=previewDiscardLoot(group,id,index);if(!plan.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];
  if(turnMode&&!spend(a,plan.ap))return false;
  if(plan.objects)g.recoveredObjects=plan.objects;
  else{g.recoveredEquipment=plan.entries;if(plan.conditions!==undefined)g.recoveredWeaponConditions=plan.conditions;}
  notify(a.name+': material abandonado. No se recuperará al extraer.');return true;
 }
 // Told once to whoever draws it; never part of the saved night.
 const finds=[];
 function searchBody(index=state.selected,selection=null){
  const plan=previewSearch(index,selection);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard],inventory=guardInventory(plan.guard,g),current=carriedLoad(a,carriedLoot(state,a));
  const partition=bodyLootPartition(bodyLootObjects(plan.guard,g),selection?.ids??null,current.capacity-current.total-(plan.medkit?1:0)-(plan.jammer?1:0),a.serviceId??a.name,selection?.consumables!==undefined&&(plan.rounds>0||plan.keycards>0||plan.medkit||plan.jammer));
  if(!partition.ok)return false;
  const first=!g.searched;
  if(turnMode&&!spend(a,plan.ap))return false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);
  g.searched=true;g.salvageRecovered=true;g.recoveredObjects=[...(g.recoveredObjects??[]),...partition.taken];g.remainingLoot=partition.remaining;
  g.inventory={equipment:[],rounds:inventory.rounds-plan.rounds,...(inventory.roundsCaliber?{roundsCaliber:inventory.roundsCaliber}:{}),...(inventory.roundsQuality?{roundsQuality:inventory.roundsQuality}:{}),keycards:inventory.keycards-plan.keycards,medkits:inventory.medkits-(plan.medkit?1:0),...(inventory.jammers?{jammers:inventory.jammers-(plan.jammer?1:0)}:{})};
  if(plan.jammer){a.jammers=1;a.jammerLootSource=plan.guard;g.jammerRecoveredBy=a.serviceId??a.name;}
  const steel=first?bladeDefinition(steelLoot(g))?steelLoot(g):rivalBlade(g.profile?.id,plan.guard,state.combatRollSeed):null;if(steel)pocketBlade(a,steel);
  if(first)state.bodiesSearched++;state.keycards+=plan.keycards;storeLootedRounds(a.loadout,inventory.roundsCaliber,inventory.roundsQuality,plan.rounds);if(plan.medkit)a.loadout.medkits++;
  finds.push({x:g.x,y:g.y,list:[...partition.taken.map(o=>({kind:'gun',text:salvageDisplayName(o.group,o.id,o.markingVisibility).split(' · ')[0]})),steel&&{kind:'gun',text:bladeDefinition(steel).name},plan.keycard&&{kind:'card',text:'Tarjeta de acceso'},plan.jammer&&{kind:'card',text:'Inhibidor'},plan.medkit&&{kind:'care',text:'Botiquín'},plan.rounds>0&&{kind:'rounds',text:'+'+plan.rounds+' balas'}].filter(Boolean)});
  const recoveredLabels=partition.taken.map(o=>salvageDisplayName(o.group,o.id,o.markingVisibility)).filter(Boolean).join(' · ');
  const found=[plan.keycard&&'Tarjeta de acceso',plan.rounds>0&&plan.rounds+' balas',plan.medkit&&'un botiquín',plan.jammer&&'un inhibidor',steel&&bladeDefinition(steel).name.toLowerCase(),recoveredLabels&&('Equipo recuperado: '+recoveredLabels+' (pendiente de extracción)')].filter(Boolean).join(', ');notify(a.name+': '+(found?'cuerpo registrado: '+found:'no lleva nada')+'.');return true;
 }
 // What frightens a bystander: an operative who is neither hidden nor in
 // disguise, a guard on the floor, or another civilian held down.
 function civilianThreat(c){
  return state.agents.find(a=>a.hp>0&&a.hidden==null&&!passes(a,dist(c,a))&&inView(c,a,a.crouch?CIVILIAN.sight*.6:CIVILIAN.sight)&&clearSight(c,a))
   ??state.guards.find(g=>g.hp===0&&!g.stashed&&inView(c,g,CIVILIAN.bodySight)&&clearSight(c,g))
   ??state.civilians.find(o=>o!==c&&o.mode==='subdued'&&inView(c,o,CIVILIAN.bodySight)&&clearSight(c,o))??null;
 }
 function nearestCivilian(a,wanted){return (state.civilians??[]).filter(c=>wanted(c)&&dist(c,a)<=TAKEDOWN_RANGE&&sight(c,a)).sort((p,q)=>dist(p,a)-dist(q,a))[0]??null;}
 function civilianPlan(index,wanted,ap,target=null){
  const a=state.agents[index];if(!turnMode||!a||a.hp<=0||!state.civilians)return null;
  const c=nearestCivilian(a,o=>wanted(o)&&(target===null||o===state.civilians[target]));
  const reason=state.phase!=='active'?'inactive':!c?'none':a.hack||a.dragging!=null||a.carrying!=null?'busy':!ready()?'phase':a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,civilian:c?state.civilians.indexOf(c):-1};
 }
 // One order for a bystander seen from afar: walk up to them, then hold them
 // down or, once held, search them. Null when there is nothing left to do.
 function previewCivilianOrder(target){
  const a=selectedAgent(),c=state.civilians?.[target];
  if(!turnMode||!a||a.hp<=0||!c||state.phase!=='active'||c.mode==='subdued'&&c.searched)return null;
  const action=c.mode==='subdued'?'frisk':'subdue',cost=action==='frisk'?AP_COST.search??1:AP_COST.takedown;
  const base={action,civilian:target,ap:cost,moveAp:0,spot:null},fail=(reason,extra={})=>({...base,ok:false,reason,...extra});
  if(a.hack||a.dragging!=null||a.carrying!=null)return fail('busy');
  if(!ready()||!canOrderMove())return fail('phase');
  if(dist(c,a)<=TAKEDOWN_RANGE&&sight(c,a))return a.ap<cost?fail('budget'):{...base,ok:true,reason:null};
  let best=null,price=Infinity;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,p={x:c.x+Math.cos(angle)*.85,y:c.y+Math.sin(angle)*.85};if(!clearTravel(p,p)||!sight(c,p))continue;
   const plan=previewMove(p.x,p.y);if(!plan||!plan.ok&&plan.reason!=='budget')continue;
   const ap=plan.ap+cost;price=Math.min(price,ap);if(plan.ok&&ap<=a.ap&&(!best||ap<best.ap))best={...base,ok:true,reason:null,ap,moveAp:plan.ap,spot:p};
  }
  return best??(Number.isFinite(price)?fail('budget',{ap:price}):fail('blocked'));
 }
 function orderCivilian(target){
  const plan=previewCivilianOrder(target);if(!plan?.ok)return false;
  if(!plan.spot)return (plan.action==='frisk'?frisk:subdue)(state.selected,target);
  const a=selectedAgent();if(!order(plan.spot.x,plan.spot.y))return false;
  a.approach=target;return true;
 }
 const previewSubdue=(index=state.selected,target=null)=>civilianPlan(index,c=>c.mode!=='subdued',AP_COST.takedown,target);
 function subdue(index=state.selected,target=null){
  const plan=previewSubdue(index,target);if(!plan?.ok)return false;
  const a=state.agents[index],c=state.civilians[plan.civilian];if(!spend(a,plan.ap))return false;
  unhide(a);clearHold(a);a.route=[];a.waypoints=[];a.target=null;a.angle=Math.atan2(c.y-a.y,c.x-a.x);
  c.mode='subdued';c.route=[];c.discovered=false;emitNoise(c,NOISE.takedown*takedownNoiseFactor(a.skills),'takedown');
  state.turn.stage='action';state.turn.remaining=.3;notify(a.name+': '+c.profile.name.toLowerCase()+' reducido, ileso.');return true;
 }
 const previewFrisk=(index=state.selected,target=null)=>civilianPlan(index,c=>c.mode==='subdued'&&!c.searched,AP_COST.search??1,target);
 function frisk(index=state.selected,target=null){
  const plan=previewFrisk(index,target);if(!plan?.ok)return false;
  const a=state.agents[index],c=state.civilians[plan.civilian];if(!spend(a,plan.ap))return false;
  c.searched=true;clearHold(a);a.route=[];a.waypoints=[];a.target=null;
  if(c.item==='keycard')state.keycards++;
  if(c.item==='intel'&&state.intel){state.intel.collected=true;state.intel.carried=false;}
  if(c.item==='pendrive')state.security.patrolsRevealed=true;
  const extras=c.extras??[];if(extras.includes('keys'))state.keycards++;if(extras.includes('knife'))pocketBlade(a,'navaja');
  const cash=civilianCash(c),found=[cash&&cash+' €',c.item&&CIVILIAN_ITEMS[c.item],...extras.map(e=>CIVILIAN_EXTRAS[e])].filter(Boolean).join(' · ');
  finds.push({x:c.x,y:c.y,list:[cash&&{kind:'cash',text:'+'+cash+' €'},c.item&&{kind:'card',text:CIVILIAN_ITEMS[c.item]},...extras.map(e=>({kind:'card',text:CIVILIAN_EXTRAS[e]}))].filter(Boolean)});
  notify(a.name+': '+(found?found+(c.item==='pendrive'?'. Rutas de patrulla en el plano.':'.'):'no lleva nada útil.'));return true;
 }
 // Going through the furniture: one look each, and a forced safe is heard.
 function previewRummage(index=state.selected,target=null,tidy=false){
  const a=state.agents[index];if(!turnMode||!a||a.hp<=0||!state.drawers)return null;
  const reach=d=>dist(d,a)<=RUMMAGE_REACH,i=target??state.drawers.map((d,n)=>n).filter(n=>!state.drawers[n].open&&reach(state.drawers[n])).sort((p,q)=>dist(state.drawers[p],a)-dist(state.drawers[q],a))[0]??-1;
  const d=state.drawers[i],piece=drawerPiece(d);if(!piece||tidy&&piece.noise)return null;
  const price=piece.ap+(tidy?TIDY_AP:0);
  const reason=state.phase!=='active'?'inactive':d.open?'looted':!reach(d)?'none':a.hidden!=null||a.hack||a.dragging!=null||a.carrying!=null?'busy':!ready()?'phase':a.ap<price?'budget':null;
  return {ok:reason===null,reason,ap:price,drawer:i,name:piece.name,noise:piece.noise??0};
 }
 function rummage(index=state.selected,target=null,tidy=false){
  const plan=previewRummage(index,target,tidy);if(!plan?.ok)return false;
  const a=state.agents[index],d=state.drawers[plan.drawer];if(!spend(a,plan.ap))return false;
  d.open=true;if(!tidy)d.front={x:a.x,y:a.y};leavePrint(state,a,'drawer:'+plan.drawer);clearHold(a);a.route=[];a.waypoints=[];a.target=null;a.angle=Math.atan2(d.y-a.y,d.x-a.x);
  if(plan.noise)emitNoise(d,plan.noise,'rummage');
  if(d.find==='keycard')state.keycards++;
  if(d.find==='routes')state.security.patrolsRevealed=true;
  if(d.find==='smoke')a.smokes++;
  if(d.find==='lure')a.lures++;
  const full=d.find==='medkit'&&a.loadout.medkits>=MEDKIT_CAP;if(d.find==='medkit'&&!full)a.loadout.medkits++;
  if(d.find==='knife')pocketBlade(a,'navaja');
  const found=[d.cash&&d.cash+' €',d.find&&d.find!=='tip'&&findName(d.find)+(full?', que no cabe':'')].filter(Boolean).join(' y ');
  notify(a.name+' registra '+plan.name+': '+(d.find==='tip'?'una nota. '+noteText(state,d):found?found+'.':'nada que valga la pena.'));return true;
 }
 // Silent takedown: an operative right behind or beside an unaware guard knocks
 // it out without a shot. Clean-run friendly, but the scuffle makes a faint noise.
 function takedownTarget(a){return state.guards.filter(g=>g.hp>0&&dist(g,a)<=TAKEDOWN_RANGE&&sight(g,a)).sort((p,q)=>dist(p,a)-dist(q,a))[0]||null;}
 function previewTakedown(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const g=takedownTarget(a),ap=turnMode?AP_COST.takedown:0,aware=!!g&&(g.engaged||g.mode==='combat'||g.mode==='suspect'||sees(g,a));
  const reason=state.phase!=='active'?'inactive':!g?'none':aware?'aware':a.hack||a.dragging!=null||a.carrying!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,guard:g?state.guards.indexOf(g):-1,...(g?meleeOdds(a,g):{}),noiseRadius:NOISE.takedown*takedownNoiseFactor(a.skills)};
 }
 // For the eyes only: who struck whom, and what came of it.
 const nextBlow=()=>state.blowCount=Math.max(state.blowCount??0,state.swings??0)+1;
 function showBlow(from,to,{damage=0,downed=false,blunt=true,hostile=false,knock=false}={}){
  state.blow={id:nextBlow(),blow:true,blunt,hostile,...(knock?{knock:true}:{}),sourceIndex:(hostile?state.guards:state.agents).indexOf(from),targetIndex:(hostile?state.agents:state.guards).indexOf(to),from:{x:from.x,y:from.y},to:{x:to.x,y:to.y},impact:damage?'actor':'none',actualDamage:damage,downed};
 }
 function takedown(index=state.selected){
  const plan=previewTakedown(index);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];
  if(turnMode){if(!spend(a,plan.ap))return false;state.turn.stage='action';state.turn.remaining=.3;}
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.angle=Math.atan2(g.y-a.y,g.x-a.x);
  unhide(a);
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  state.scuffles=(state.scuffles||0)+1;
  const {result,blow}=plan.chance>=100?{result:'clean',blow:0}:resolveMelee(plan.chance,state.combatRollSeed,state.shotCount*31+state.scuffles);
  if(result==='fail'){
   const taken=Math.min(blow,Math.max(0,a.hp-1));a.hp-=taken;a.record.damageTaken+=taken;showBlow(g,a,{damage:taken,hostile:true});blowCover(a,'has dado la cara.');
   g.alerted=true;g.engaged=true;g.mode='combat';g.route=[];g.lastSeen={x:a.x,y:a.y};g.angle=Math.atan2(a.y-g.y,a.x-g.x);state.compromised=true;
   emitNoise(a,MELEE.scuffle,'takedown',g);notify(a.name+': derribo fallido. '+(g.profile?.name??'El rival')+' se revuelve: −'+taken+' de salud y ya te ha visto.');return true;
  }
  showBlow(a,g,{damage:g.hp,downed:true,knock:true});g.hp=0;g.mode='down';g.route=[];g.engaged=false;g.lastSeen=null;g.downSpot={x:g.x,y:g.y};
  if(!g.dog){g.asleep=true;g.outBy=index;}
  state.neutralized++;a.record.neutralizations++;a.record.takedowns=(a.record.takedowns||0)+1;
  if(result==='scuffle'){emitNoise(a,MELEE.scuffle,'takedown',g);notify(a.name+': '+(g.profile?.name??'el rival')+' cae, pero ha habido forcejeo y ruido.');return true;}
  emitNoise(a,plan.noiseRadius,'takedown',g);notify(a.name+': '+(g.dog?'perro neutralizado':'vigilante neutralizado')+' en silencio.');return true;
 }
 // Takedown on a rival further away: walk to a spot beside it, then strike. The
 // price is exactly the walk plus the takedown; every rule of both still holds.
 function previewStrike(target){
  const a=selectedAgent(),g=state.guards[target],index=state.selected;
  if(!turnMode||!a||a.hp<=0||!g||g.hp<=0||g.outside||state.phase!=='active')return null;
  const fail=(reason,extra={})=>({ok:false,reason,ap:AP_COST.takedown,moveAp:0,guard:target,spot:null,...extra});
  const here=previewTakedown(index);if(here?.guard===target)return {...here,moveAp:0,spot:null};
  if(g.engaged||g.mode==='combat'||g.mode==='suspect')return fail('aware');
  if(a.hack||a.dragging!=null||a.carrying!=null)return fail('busy');
  if(!ready()||!canOrderMove())return fail('phase');
  let best=null,price=Infinity,seen=false;
  for(let i=0;i<8;i++){
   // From behind first, so equal prices keep the operative out of the cone.
   const angle=g.angle+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/4,p={x:g.x+Math.cos(angle)*.85,y:g.y+Math.sin(angle)*.85};
   if(!clearTravel(p,p))continue;
   const probe={...a,...p,hidden:null};if(takedownTarget(probe)!==g)continue;
   if(sees(g,probe)){seen=true;continue;}
   const plan=previewMove(p.x,p.y);if(!plan||!plan.ok&&plan.reason!=='budget')continue;
   const total=plan.ap+AP_COST.takedown;price=Math.min(price,total);
   if(plan.ok&&total<=a.ap&&(!best||total<best.ap))best={ok:true,reason:null,ap:total,moveAp:plan.ap,guard:target,spot:p,...meleeOdds(a,g,p),noiseRadius:NOISE.takedown*takedownNoiseFactor(a.skills)};
  }
  return best??(Number.isFinite(price)?fail('budget',{ap:price}):fail(seen?'watched':'blocked'));
 }
 function strike(target){
  const plan=previewStrike(target);if(!plan?.ok)return false;
  if(!plan.spot)return takedown(state.selected);
  const a=selectedAgent();if(!order(plan.spot.x,plan.spot.y))return false;
  a.strike=target;return true;
 }
 // The rival already knows: close in if needed and hit it. Null while it can
 // still be taken down, so the two orders never compete.
 function previewBrawl(target){
  const a=selectedAgent(),g=state.guards[target];
  if(!turnMode||!a||a.hp<=0||!g||g.hp<=0||g.outside||state.phase!=='active')return null;
  if(!(g.engaged||g.mode==='combat'||g.mode==='suspect'||sees(g,a)))return null;
  const base={ap:BRAWL.ap,moveAp:0,guard:target,spot:null,...brawlOdds(a,g,armorOf(g))},fail=(reason,extra={})=>({...base,ok:false,reason,...extra});
  if(a.hack||a.dragging!=null||a.carrying!=null)return fail('busy');
  if(!ready()||!canOrderMove())return fail('phase');
  if(dist(a,g)<=TAKEDOWN_RANGE&&sight(g,a))return a.ap<BRAWL.ap?fail('budget'):{...base,ok:true,reason:null};
  let best=null,price=Infinity;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,p={x:g.x+Math.cos(angle)*.85,y:g.y+Math.sin(angle)*.85};if(!clearTravel(p,p)||!sight(g,p))continue;
   const plan=previewMove(p.x,p.y);if(!plan||!plan.ok&&plan.reason!=='budget')continue;
   const ap=plan.ap+BRAWL.ap;price=Math.min(price,ap);if(plan.ok&&ap<=a.ap&&(!best||ap<best.ap))best={...base,ok:true,reason:null,ap,moveAp:plan.ap,spot:p};
  }
  return best??(Number.isFinite(price)?fail('budget',{ap:price}):fail('blocked'));
 }
 function brawl(target){
  const plan=previewBrawl(target);if(!plan?.ok)return false;
  const a=selectedAgent(),g=state.guards[target];
  if(plan.spot){if(!order(plan.spot.x,plan.spot.y))return false;a.brawl=target;return true;}
  if(!spend(a,BRAWL.ap))return false;
  state.turn.stage='action';state.turn.remaining=.3;a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.angle=Math.atan2(g.y-a.y,g.x-a.x);unhide(a);blowCover(a,'has dado la cara.');
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  state.scuffles=(state.scuffles||0)+1;
  const {hit,damage}=resolveBrawl(plan,state.combatRollSeed,state.shotCount*31+state.scuffles),name=g.profile?.name??'El rival',before=g.hp;
  g.hp=Math.max(0,g.hp-damage);a.record.damageDealt+=before-g.hp;showBlow(a,g,{damage:before-g.hp,downed:g.hp===0,blunt:!plan.blade,knock:g.hp===0&&!plan.blade});emitNoise(a,MELEE.scuffle,'takedown',g);
  if(g.hp===0){if(plan.blade&&dies({blade:true},state.combatRollSeed,state.shotCount*31+state.scuffles))g.dead=true;g.mode='down';g.route=[];g.engaged=false;g.lastSeen=null;g.downSpot={x:g.x,y:g.y};delete g.fleeing;state.neutralized++;a.record.neutralizations++;notify(a.name+': '+name+(g.dead?' cae muerto.':' cae a golpes.'));return true;}
  g.alerted=true;g.engaged=true;g.mode='combat';g.route=[];g.lastSeen={x:a.x,y:a.y};g.angle=Math.atan2(a.y-g.y,a.x-g.x);state.compromised=true;
  notify(a.name+(hit?': golpe a '+name+' · −'+damage+' de salud.':': '+name+' esquiva el golpe.'));return true;
 }
 // The walk is over: strike, unless something changed on the way.
 function resolveStrikes(){
  for(const a of state.agents){
   if(Number.isInteger(a.brawl)&&!a.route.length&&ready()){
    const target=a.brawl,keep=state.selected;delete a.brawl;state.selected=state.agents.indexOf(a);
    const plan=previewBrawl(target);if(!plan?.ok||plan.spot||!brawl(target))notify(a.name+': no ha llegado a golpear.');
    state.selected=keep;continue;
   }
   if(Number.isInteger(a.approach)&&!a.route.length&&ready()){
    const target=a.approach,index=state.agents.indexOf(a);delete a.approach;
    if(!(state.civilians?.[target]?.mode==='subdued'?frisk:subdue)(index,target))notify(a.name+': no ha llegado hasta el civil.');
    continue;
   }
   if(!Number.isInteger(a.strike)||a.route.length||!ready())continue;
   const target=a.strike,index=state.agents.indexOf(a);delete a.strike;
   if(previewTakedown(index)?.guard!==target||!takedown(index))notify(a.name+': derribo cancelado, el rival ya no está desprevenido.');
  }
 }
 function handsUp(g,a){
  g.heldHp=g.hp;const by=state.agents.indexOf(a);if(by>=0)g.heldBy=by;
  g.hp=0;g.mode='down';g.surrendered=true;g.route=[];g.engaged=false;g.lastSeen=null;g.downSpot={x:g.x,y:g.y};delete g.fleeing;
  state.neutralized++;state.surrenders=(state.surrenders||0)+1;if(a?.record){a.record.neutralizations++;a.record.takedowns=(a.record.takedowns||0)+1;}
 }
 // Between rounds: nobody watching means he gets up, or at least shouts.
 function heldRound(){
  if(state.zoneCleared)return;
  for(const g of state.guards){
   if(!isHeld(g)||g.stashed||g.draggedBy!=null||watchedBy(g,state.agents,{sight:clearSight,armed:p=>p.loadout.magazine>0&&!weaponJammed(p.loadout)}))continue;
   const name=g.profile?.name??'El rival';
   if(!stillArmed(g)){emitNoise(g,HELD.noise,'shout',g);notify(name+' sigue en el suelo, pero grita pidiendo ayuda.');continue;}
   const near=state.agents.filter(a=>a.hp>0).sort((p,q)=>dist(p,g)-dist(q,g))[0],by=state.agents[g.heldBy]?.record;
   g.hp=Number.isFinite(g.heldHp)&&g.heldHp>0?g.heldHp:HELD.hp;for(const k of ['surrendered','heldHp','heldBy','downSpot'])delete g[k];
   g.discovered=false;g.defiant=true;g.alerted=true;g.engaged=true;g.mode='combat';g.route=[];if(near){g.lastSeen={x:near.x,y:near.y};g.angle=Math.atan2(near.y-g.y,near.x-g.x);}
   state.neutralized=Math.max(0,state.neutralized-1);state.surrenders=Math.max(0,(state.surrenders||0)-1);if(by){by.neutralizations=Math.max(0,by.neutralizations-1);by.takedowns=Math.max(0,(by.takedowns||0)-1);}
   state.compromised=true;notify(name+' ve que nadie le vigila: se levanta y recoge el arma.');
  }
 }
 // A colleague beside a sleeping one: a round to shake him, and he is up.
 function helpUpRound(){
  if(isOddCrew(encounterTier)||state.eliminateAll||state.siege||state.phase!=='active')return;const round=state.turn.round;
  for(const g of state.guards){
   if(!sleeps(g)||planMark(state)===g)continue;
   const helper=helperFor(g,state.guards,{sight:clearSight,busy:o=>state.agents.some(a=>a.hp>0&&sees(o,a))}),name=g.profile?.name??'El rival';
   if(!helper){delete g.shaken;continue;}
   if(!(g.shaken===round-1)){g.shaken=round;helper.searchTime=Math.max(helper.searchTime||0,ENEMY_SECONDS+1);helper.route=[];helper.angle=Math.atan2(g.y-helper.y,g.x-helper.x);if(!g.discovered){g.discovered=true;state.bodiesFound++;}notify('Un vigilante sacude a un compañero en el suelo para que despierte.');continue;}
   const by=state.agents[g.outBy]?.record,bare=standUp(g);g.mode='investigate';g.searchTime=BODY_SEARCH;g.lastSeen={x:g.x,y:g.y};
   state.neutralized=Math.max(0,state.neutralized-1);if(by){by.neutralizations=Math.max(0,by.neutralizations-1);by.takedowns=Math.max(0,(by.takedowns||0)-1);}
   notify(name+(bare?' vuelve en sí y busca un arma que ya no lleva.':' vuelve en sí y coge su arma.'));
  }
 }
 function previewAsk(index=state.selected,target=null,what='patrols'){
  const near=previewKnockout(index,target);if(!near||!Object.hasOwn(ASKS,what))return null;
  const g=state.guards[near.guard],used=!!g&&(g.asked===true||what==='patrols'&&state.security.patrolsRevealed===true||what==='money'&&richest()<0||what==='leave'&&(state.eliminateAll===true||planWalker(state.plan)===near.guard));
  return {...near,...(near.ok&&used?{ok:false,reason:'already'}:{})};
 }
 // The fullest piece of furniture nobody has gone through yet.
 function richest(){return (state.drawers??[]).reduce((best,d,i)=>!d.open&&d.cash>0&&!(d.cash<=(state.drawers[best]?.cash??0))?i:best,-1);}
 function ask(index=state.selected,target=null,what='patrols'){
  const plan=previewAsk(index,target,what);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard],name=g.profile?.name??'El rival';if(turnMode&&!spend(a,plan.ap))return false;
  a.angle=Math.atan2(g.y-a.y,g.x-a.x);g.asked=true;if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  if(what==='leave'){
   g.stashed=true;g.released=true;
   const others=state.guards.filter(o=>o!==g&&o.hp>0&&!o.outside&&!o.dog&&!o.engaged).sort((p,q)=>dist(p,g)-dist(q,g));
   if(others.length&&(state.guards.indexOf(g)*7+(state.turn?.round??0)*5+state.shotCount)%3===0){const o=others[0];o.alerted=true;o.mode='investigate';o.lastSeen={x:g.x,y:g.y};o.searchTime=Math.max(o.searchTime||0,BODY_SEARCH);o.route=path(o,g)||[];notify(name+' sale corriendo… y se cruza con un compañero.');}
   else notify(name+' asiente, deja el arma y se va sin mirar atrás.');
   return true;
  }
  if(keepsQuiet(g)){notify(name+' os mira y no abre la boca.');return true;}
  if(what==='patrols'){state.security.patrolsRevealed=true;notify(name+' canta: ya sabéis por dónde anda cada uno.');return true;}
  const i=richest();state.drawers[i].told=true;notify(name+' señala con la barbilla: ahí guardan algo.');return true;
 }
 function previewKnockout(index=state.selected,target=null){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const near=state.guards.filter(g=>isHeld(g)&&dist(g,a)<=TAKEDOWN_RANGE+.15&&sight(g,a)).sort((p,q)=>dist(p,a)-dist(q,a)),g=target==null?near[0]:near.find(o=>o===state.guards[target]),ap=turnMode?HELD.ap:0;
  const reason=state.phase!=='active'?'inactive':!g?'none':a.hack||a.dragging!=null||a.carrying!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,guard:g?state.guards.indexOf(g):-1};
 }
 function knockout(index=state.selected,target=null){
  const plan=previewKnockout(index,target);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];if(turnMode&&!spend(a,plan.ap))return false;
  unhide(a);clearHold(a);a.route=[];a.waypoints=[];a.target=null;a.angle=Math.atan2(g.y-a.y,g.x-a.x);
  for(const k of ['surrendered','heldHp','heldBy'])delete g[k];if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  emitNoise(a,NOISE.takedown*takedownNoiseFactor(a.skills),'takedown',g);notify(a.name+' lo deja inconsciente.');return true;
 }
 // One demand per rival, in sight and close. Refusing means a fight.
 function previewIntimidate(target,index=state.selected){
  const a=state.agents[index],g=state.guards[target];if(!turnMode||!a||a.hp<=0||!g||g.hp<=0||state.phase!=='active')return null;
  const others=state.guards.filter(o=>o!==g&&o.hp>0&&!o.outside&&dist(o,g)<=SIGHT.stand&&clearSight(o,g)).length;
  const covering=p=>p.hp>0&&p.hidden==null&&dist(p,g)<=INTIMIDATE.range&&clearSight(p,g)&&p.loadout.magazine>0&&!weaponJammed(p.loadout);
  const chance=intimidateChance({guard:g,weapon:activeWeapon(a.loadout),armed:state.agents.filter(covering).length,companions:others,combatZone:state.eliminateAll===true,shaken:guardShaken(g,state.guards,o=>dist(g,o)<=BODY_SIGHT&&clearSight(g,o))});
  const reason=!givesUp(g)?'never':g.defiant?'defiant':dist(a,g)>INTIMIDATE.range?'range':!clearSight(a,g)?'blocked':a.loadout.magazine<=0||weaponJammed(a.loadout)?'ammo':a.hack||a.dragging!=null||a.carrying!=null?'busy':!ready()?'phase':a.ap<INTIMIDATE.ap?'budget':null;
  return {ok:reason===null,reason,ap:INTIMIDATE.ap,chance,guard:target};
 }
 function intimidate(target,index=state.selected){
  const plan=previewIntimidate(target,index);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[target];if(!spend(a,plan.ap))return false;
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  state.demands=(state.demands||0)+1;a.angle=Math.atan2(g.y-a.y,g.x-a.x);unhide(a);blowCover(a,'has dado la cara.');
  state.turn.stage='action';state.turn.remaining=.3;
  const yields=gameShotRoll(state.combatRollSeed,state.shotCount*31+state.demands,5)<plan.chance;
  if(yields){
   handsUp(g,a);
   notify(a.name+': «¡Al suelo!». '+(g.profile?.name??'El rival')+' suelta el arma y se rinde.');
  }else{
   g.defiant=true;g.alerted=true;g.engaged=true;g.mode='combat';g.route=[];g.lastSeen={x:a.x,y:a.y};g.angle=Math.atan2(a.y-g.y,a.x-g.x);state.compromised=true;
   notify(a.name+': «¡Al suelo!». '+(g.profile?.name??'El rival')+' se niega y levanta el arma.');
  }
  emitNoise(a,INTIMIDATE.noise,'shout',g);return true;
 }
 // Drag a downed guard: grab it from beside it (1 AP in turns), crouch and move
 // slowly while the body trails behind; drop it anywhere. Bodies stay discoverable
 // whenever a guard sees them, including while being dragged.
 function previewDrag(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  if(a.dragging!=null)return {ok:state.phase==='active',reason:state.phase==='active'?null:'inactive',action:'drop',ap:0,guard:a.dragging};
  if(a.carrying!=null)return {ok:false,reason:'busy',action:'drag',ap:0,guard:-1};
  const g=state.guards.filter(o=>o.hp===0&&!o.dog&&(!isHeld(o)||planHaul(state)&&o===planMark(state))&&o.draggedBy==null&&!o.stashed&&dist(o,a)<=TAKEDOWN_RANGE+.15&&sight(o,a)).sort((p,q)=>dist(p,a)-dist(q,a))[0],ap=turnMode?AP_COST.grab:0;
  const reason=state.phase!=='active'?'inactive':!g?'none':a.hack?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,action:'grab',ap,guard:g?state.guards.indexOf(g):-1};
 }
 // The man they came for has come round and is calling out.
 function previewHush(index=state.selected){
  const a=state.agents[index],g=captiveAwake(state)?captiveMark(state):null;if(!turnMode||!a||a.hp<=0||!g)return null;
  const mine=a.dragging!=null&&state.guards[a.dragging]===g,reason=state.phase!=='active'?'inactive':!mine&&dist(g,a)>TAKEDOWN_RANGE+.15||!mine&&!sight(g,a)?'none':a.hack||a.carrying!=null||a.dragging!=null&&!mine?'busy':!ready()?'phase':a.ap<HUSH_AP?'budget':null;
  return {ok:reason===null,reason,ap:HUSH_AP,guard:state.guards.indexOf(g),odds:hushOdds(state)};
 }
 function hush(index=state.selected){
  const plan=previewHush(index);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];if(!spend(a,plan.ap))return false;
  const end=hushCaptive(state,Math.imul((encounterSeed||1)+plan.guard+17,2654435761)>>>(3+state.plan.captive.blows));
  state.turn.stage='action';state.turn.remaining=.3;emitNoise(a,NOISE.takedown*takedownNoiseFactor(a.skills),'takedown',g);
  notify(end==='dead'?a.name+' le ha dado demasiado fuerte. '+state.plan.name+' ya no respira.':a.name+' lo vuelve a dormir.');return true;
 }
 // Somebody pulling the other way leaves less of the round.
 const freshPoints=a=>Math.max(0,roundActionPoints(a)-(captiveAwake(state)&&a.dragging!=null&&state.guards[a.dragging]===captiveMark(state)?PULLS_BACK:0));
 function captiveRound(){
  const step=advanceCaptive(state);if(!step)return;const g=captiveMark(state),name=state.plan.name;
  if(step==='stirs')return notify(name+' se remueve. Le queda poco de siesta.');
  emitNoise(g,SHOUT_REACH,'shout',g);notify(step==='wakes'?'¡'+name+' se ha despertado y pide ayuda a gritos!':name+' no para de gritar.');
 }
 // The brutal option: whoever is down and still breathing does not get up again.
 // A blade is quiet; without one it costs a round and everybody hears it.
 function previewFinish(index=state.selected,target=null){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const near=state.guards.filter(g=>!g.dog&&canBeFinished(g)&&dist(g,a)<=TAKEDOWN_RANGE+.15&&sight(g,a)).sort((p,q)=>dist(p,a)-dist(q,a)),g=target==null?near[0]:near.find(o=>o===state.guards[target]);
  const blade=bladeOf(a),ap=turnMode?AP_COST.finish:0,armed=!!activeWeapon(a.loadout)&&!weaponJammed(a.loadout)&&a.loadout.magazine>0;
  const reason=state.phase!=='active'?'inactive':!g?'none':a.hack||a.dragging!=null||a.carrying!=null?'busy':!blade&&!armed?'unarmed':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,guard:g?state.guards.indexOf(g):-1,with:blade?'blade':armed?'gun':null,...(blade?{blade:blade.name.toLowerCase()}:{})};
 }
 function finish(index=state.selected,target=null){
  const plan=previewFinish(index,target);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];if(turnMode&&!spend(a,plan.ap))return false;
  unhide(a);clearHold(a);a.route=[];a.waypoints=[];a.target=null;a.angle=Math.atan2(g.y-a.y,g.x-a.x);
  g.dead=true;g.finished=true;const name=g.profile?.name??'rival';
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  if(plan.with==='blade'){emitNoise(a,NOISE.takedown*takedownNoiseFactor(a.skills),'takedown',g);notify(a.name+' remata al '+name.toLowerCase()+'.');return true;}
  const weapon=activeWeapon(a.loadout),round=roundEffect(consumeRoundQuality(a.loadout.slots?.[a.loadout.activeSlot]),{suppressed:isSuppressor(weapon.accessory)}),noise=gunNoise(weapon)*round.noise;
  spendRound(a.loadout);recordEquipmentUse(a,a.loadout.activeSlot);blowCover(a,'disparo: el disfraz ya no sirve.');a.cooldown=.65;a.record.shots++;
  const shot={id:++state.shotCount,sourceIndex:index,targetIndex:plan.guard,from:{x:a.x,y:a.y},to:{x:g.x,y:g.y},impact:'surface',actualDamage:0,downed:false,hostile:false,weaponCategory:weapon.category,time:state.time,cover:'none',damage:0,reaction:false};
  state.shots.push(shot);recordCasing(state,a);state.playerShots++;state.compromised=true;emitNoise(shot.from,shotNoise(shot)*noise,'shot',g);if(noise>=.6)ringPolice('Los disparos se oyen en la calle');
  notify(a.name+' remata al '+name.toLowerCase()+' de un tiro.');return true;
 }
 // Hiding spots (tall cabinets): an operative steps in and is unseen by guards
 // and sensors until moving, hacking, shooting or attacking; or stows the body
 // being dragged, which then is never found. One occupant or body per cabinet.
 function previewHide(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  let action,spot=null,ap=turnMode?AP_COST.hide:0;
  if(a.hidden!=null){action='exit';ap=0;spot=a.hidden;}
  else{action=a.dragging!=null?'stash':'enter';spot=state.hideSpots.map((p,i)=>i).filter(i=>{const p=state.hideSpots[i];return p.occupant==null&&p.body==null&&dist(p,a)<=HIDE_REACH;}).sort((i,j)=>dist(state.hideSpots[i],a)-dist(state.hideSpots[j],a))[0]??null;}
  const reason=state.phase!=='active'?'inactive':spot==null?'none':a.hack||a.carrying!=null||action==='stash'&&planHaul(state)&&state.guards[a.dragging]===planMark(state)?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,action,ap,spot};
 }
 // Investigating guards open cabinets: the one a witness saw used, and any
 // within CABINET_SEARCH of where the guard stops. Each guard opens a cabinet
 // once per search; an operative inside is exposed, a body inside is found.
 function cabinetCheck(g){
  if(g.route.length)return false;
  const gi=state.guards.indexOf(g),done=g.checked||(g.checked=[]);
  const pick=state.hideSpots.map((h,i)=>({h,i})).filter(({h,i})=>!done.includes(i)&&(h.burnedBy===gi||dist(h,g)<=CABINET_SEARCH)).sort((u,v)=>dist(u.h,g)-dist(v.h,g))[0];
  if(!pick)return false;
  const {h,i}=pick;
  if(dist(h,g)>HIDE_REACH+.25){
   const reach=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:h.x+dx*.95,y:h.y+dy*.95})).filter(p=>!geometry.blocked(p.x,p.y,'navigation')).map(p=>path(g,p)).filter(Boolean).sort((u,v)=>u.length-v.length)[0];
   if(reach){g.route=reach;g.searchTime=Math.max(g.searchTime,2);return true;}
   done.push(i);return false;
  }
  done.push(i);if(h.burnedBy===gi)h.burnedBy=null;g.angle=Math.atan2(h.y-g.y,h.x-g.x);
  if(h.occupant!=null){
   const a=state.agents[h.occupant];unhide(a);state.warningEvents++;
   g.mode='suspect';g.lastSeen={x:a.x,y:a.y};g.searchTime=0;g.route=[];
   notify('Un vigilante abre el archivador: ¡'+a.name+' al descubierto!');return true;
  }
  if(h.body!=null){
   const body=state.guards[h.body];
   if(!body.discovered){body.discovered=true;state.bodiesFound++;notify('Un vigilante abre el archivador y encuentra un cuerpo.');if(!state.lockdown&&state.security.alarms.some(p=>!p.hacked))triggerLockdown(body);}
  }
  return false;
 }
 function unhide(a){if(a.hidden==null)return;const p=state.hideSpots[a.hidden];if(p)p.occupant=null;a.hidden=null;}
 function hide(index=state.selected){
  const plan=previewHide(index);if(!plan?.ok)return false;
  const a=state.agents[index],p=state.hideSpots[plan.spot];
  if(plan.action==='exit'){unhide(a);notify(a.name+': sale del escondite.');return true;}
  if(turnMode&&!spend(a,plan.ap))return false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);
  // Seen going in: that guard comes straight to this cabinet and opens it.
  const witness=state.guards.find(g=>g.hp>0&&sees(g,a));
  if(witness){p.burnedBy=state.guards.indexOf(witness);witness.mode='investigate';witness.searchTime=BODY_SEARCH;witness.lastSeen={x:a.x,y:a.y};witness.route=path(witness,witness.lastSeen)||[];witness.checked=null;}
  if(plan.action==='stash'){const gi=a.dragging,g=state.guards[gi];dropBody(a);g.stashed=true;g.x=p.x;g.y=p.y;p.body=gi;state.bodiesStashed++;notify(a.name+': cuerpo escondido en el archivador.'+(witness?' ¡Un vigilante lo ha visto!':''));return true;}
  a.hidden=plan.spot;p.occupant=index;a.crouch=true;notify(witness?a.name+': ¡te han visto esconderte!':a.name+': escondido. Invisible hasta que se mueva o actúe.');return true;
 }
 function dropBody(a){const g=state.guards[a.dragging];if(g)g.draggedBy=null;a.dragging=null;}
 function drag(index=state.selected){
  const plan=previewDrag(index);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];
  if(plan.action==='drop'){dropBody(a);notify(a.name+': cuerpo soltado.');return true;}
  if(turnMode){if(!spend(a,plan.ap))return false;}
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.crouch=true;a.dragging=plan.guard;g.draggedBy=index;if(turnMode&&g===captiveMark(state))startCaptive(state);
  notify(a.name+': arrastrando el cuerpo. Movimiento lento.');return true;
 }
 // The body follows half a tile behind the operative along its path.
 function trailBody(a){
  if(a.dragging==null)return;const g=state.guards[a.dragging];
  if(a.hp<=0||!g){dropBody(a);return;}
  const d=dist(g,a),gap=.5;if(d>gap){g.x=a.x+(g.x-a.x)*gap/d;g.y=a.y+(g.y-a.y)*gap/d;}
 }
 // Throw a lure to a visible spot within range: it rattles there (a noise bubble)
 // and draws every patrolling guard that hears it, without revealing the thrower.
 function previewLure(index,x,y){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const p={x,y},d=dist(a,p),ap=turnMode?AP_COST.lure:0,blocked=opaque(Math.floor(x),Math.floor(y))||!sight(a,p);
  const reason=state.phase!=='active'?'inactive':!(a.lures>0)?'empty':d>LURE_RANGE?'range':blocked?'blocked':a.hack||a.dragging!=null||a.carrying!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,distance:d,lures:a.lures||0,x,y};
 }
 function recordConsumableRemoval(a,kind){
  const plan=consumableRemovalPlan(state,a,kind);
  if(plan)a.consumableContainers=plan.placements;
 }
 function throwLure(index,x,y){
  const plan=previewLure(index,x,y);if(!plan?.ok)return false;
  const a=state.agents[index];
  if(turnMode){if(!spend(a,plan.ap))return false;state.turn.stage='action';state.turn.remaining=.3;}
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.angle=Math.atan2(y-a.y,x-a.x);recordConsumableRemoval(a,'lure');a.lures--;a.record.lures=(a.record.lures||0)+1;
  emitNoise({x,y},NOISE.lure,'lure');notify(a.name+': señuelo lanzado.');return true;
 }
 function hack(index=state.selected,requested=null){
  const plan=previewHack(index,requested);if(!plan?.ok)return false;
  const a=state.agents[index],t=findTarget(a,plan.kind,plan.target);
  if(!t)return false;
  if(plan.keycard){if(turnMode&&!spend(a,plan.ap))return false;t.item.locked=false;state.doorEvents++;state.keycardOpens++;notify(a.name+': tarjeta de acceso. Cerradura abierta.');return true;}
  if(turnMode){if(!spend(a,plan.ap))return false;state.turn.stage='action';state.turn.remaining=.3;completeHack(a,t);return true;}
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.hack={kind:t.kind,id:t.id,remaining:plan.seconds,total:plan.seconds};
  notify(a.name+': accediendo a '+HACK_LABELS[t.kind]+'…');return true;
 }
 function progressHacks(dt){
  for(const a of state.agents){
   if(!a.hack)continue;
   const t=a.hp>0&&!a.route.length?findTarget(a,a.hack.kind,a.hack.id):null;
   if(!t){a.hack=null;notify(a.name+': hackeo interrumpido.');continue;}
   a.hack.remaining-=dt;if(a.hack.remaining<=0)completeHack(a,t);
  }
 }
 // Radio check: a downed guard nobody has found yet misses the call; the nearest
 // free colleague goes to where they went down (not where the body is now).
 function radioCheck(){
  for(const m of state.guards.filter(g=>g.hp===0&&!g.dog&&!g.discovered&&!g.missed)){
   m.missed=true;state.radio.misses++;
   const spot=m.downSpot||{x:m.x,y:m.y};
   // Only idle patrols can accept a new report. Preserve active investigations
   // and do not assign an inaccessible location or overwrite an earlier report.
   const candidates=state.guards.filter(o=>o.hp>0&&!o.dog&&!o.outside&&!o.engaged&&o.mode==='patrol').sort((p,q)=>dist(p,spot)-dist(q,spot));
   let s=null,route=null;
   for(const candidate of candidates){const planned=path(candidate,spot);if(planned?.length){s=candidate;route=planned;break;}}
   if(s){s.mode='investigate';s.searchTime=BODY_SEARCH;s.lastSeen={x:spot.x,y:spot.y};s.route=route;}
   notify('Control de radio: un vigilante no responde.'+(s?' Envían a un compañero a su puesto.':''));
  }
 }
 // General alarm: every guard not already fighting converges on the contact.
 function triggerLockdown(a){
  state.lockdown=true;state.lockdownEvents++;ringPolice('La alarma está conectada con comisaría');
  for(const g of state.guards){if(g.hp<=0||g.engaged||g.outside)continue;g.mode='investigate';g.searchTime=LOCKDOWN.search;g.lastSeen={x:a.x,y:a.y};g.route=path(g,g.lastSeen)||[];}
  notify('Alarma general: todos los vigilantes acuden. Desactiva un panel de alarma para silenciarla.');
 }
 // A second camera reporting the same contact does not need a second patrol.
 // Preserve independent incidents and leave unreachable reports unassigned.
 function dispatchCameraContact(sensor,spot){
  if(state.guards.some(g=>g.hp>0&&!g.engaged&&g.mode==='investigate'&&g.lastSeen&&dist(g.lastSeen,spot)<=1.5))return 'covered';
  const candidates=state.guards.filter(g=>g.hp>0&&!g.dog&&!g.outside&&!g.engaged&&g.mode==='patrol'&&dist(g,sensor)<=SENSOR_GUARD_RADIUS).sort((p,q)=>dist(p,sensor)-dist(q,sensor));
  for(const g of candidates){
   const route=path(g,spot);if(!route?.length)continue;
   g.mode='investigate';g.searchTime=4;g.lastSeen={x:spot.x,y:spot.y};g.route=route;g.checked=null;
   return 'dispatched';
  }
  return 'unassigned';
 }
 // A sensor that spots an operative dispatches the closest available patrol once per contact.
 function sensorContacts(){
  const seen=new Set();
  for(const s of state.security.sensors){
   if(!cameraPowered(s)){s.alerted=false;continue;}
   for(const body of state.guards.filter(g=>sensorSeesBody(s,g,state.time,clearSight))){
    body.discovered=true;state.bodiesFound++;state.warningEvents++;
    notify('Cámara: cuerpo de vigilante descubierto.');
    if(!state.lockdown&&state.security.alarms.some(p=>!p.hacked))triggerLockdown(body);
    else if(!state.lockdown){
     const g=state.guards.filter(g=>g.hp>0&&!g.outside&&g.mode==='patrol'&&dist(g,s)<=SENSOR_GUARD_RADIUS).sort((p,q)=>dist(p,s)-dist(q,s))[0];
     if(g){g.mode='investigate';g.searchTime=BODY_SEARCH;g.lastSeen={x:body.x,y:body.y};g.route=path(g,g.lastSeen)||[];}
    }
   }
   const a=state.agents.find(a=>a.hidden==null&&!passes(a,Infinity)&&sensorSees(s,a,state.time,clearSight));
   if(!a){s.alerted=false;continue;}
   seen.add(a);if(s.alerted)continue;s.alerted=true;state.warningEvents++;if(!a.masked)state.filmed=(state.filmed??0)+1;
   const response=dispatchCameraContact(s,a);
   notify((a.masked?'Cámara: una figura con pasamontañas':'Cámara: os ha grabado la cara')+(response==='dispatched'?'. Un vigilante acude.':response==='covered'?'. La zona ya está siendo investigada.':'.'));
  }
  return seen;
 }
 function canReachDoor(x,y){
  return ready()&&(!turnMode||selectedAgent().ap>=AP_COST.door)&&!!doorAt(x,y)&&selection().some(a=>dist(a,center(x,y))<=1.55&&Math.abs(tile(a).x-x)+Math.abs(tile(a).y-y)<=1&&sight(a,{x:Math.max(x-.001,Math.min(x+1.001,a.x)),y:Math.max(y-.001,Math.min(y+1.001,a.y))}));
 }
 // What is heard is known: it cannot be taken back, and it is soon out of date.
 function previewListen(index,x,y){
  const a=state.agents[index],d=doorAt(x,y);if(!turnMode||!a||a.hp<=0||a.downed||!d||d.open)return null;
  const reason=state.phase!=='active'?'inactive':a.hidden!=null||a.hack||a.dragging!=null||a.carrying!=null?'busy':!ready()?'phase':dist(a,center(x,y))>LISTEN.reach?'none':a.ap<LISTEN.ap?'budget':null;
  return {ok:reason===null,reason,ap:LISTEN.ap};
 }
 function listen(index,x,y){
  const plan=previewListen(index,x,y);if(!plan?.ok)return false;const a=state.agents[index],d=doorAt(x,y);if(!spend(a,plan.ap))return false;
  clearHold(a);a.route=[];a.waypoints=[];a.target=null;a.angle=Math.atan2(y+.5-a.y,x+.5-a.x);
  const marks=heardBeyond({door:d,from:a,sideways:cell(x,y-1)==='#'&&cell(x,y+1)==='#',people:[...state.guards.filter(g=>!g.stashed),...(state.civilians??[]).filter(c=>c.mode!=='subdued').map(c=>({x:c.x,y:c.y,hp:100}))],sight});
  heard={round:state.turn.round,times:heard.times+1,marks};notify(heardWords(a.name,marks));return true;
 }
 const heardMarks=()=>turnMode&&state.turn.round-heard.round<=LISTEN.lasts&&state.turn.round>=heard.round?heard.marks:[];
 function interactDoor(x,y){
  if(!canReachDoor(x,y))return false;
  const door=doorAt(x,y);
  if(door.locked&&!door.open){notify(state.keycards?'Cerradura electrónica: usa la tarjeta de acceso (F).':'Cerradura electrónica: hackéala con Terminal (F).');return false;}
  if(door.open&&([...state.agents,...state.guards,...(state.civilians??[])].some(a=>dist(a,center(x,y))<.82)||(state.rescue&&dist(state.rescue,center(x,y))<.82))){notify("Puerta ocupada.");return false;}
  if(turnMode&&!spend(selectedAgent(),AP_COST.door))return false;
  const operator=selection().filter(a=>dist(a,center(x,y))<=1.55).sort((p,q)=>dist(p,center(x,y))-dist(q,center(x,y)))[0];if(operator)operator.record.doors++;
  door.open=!door.open;door.progress=0;state.doorEvents++;door.openedBy=door.open?'op':null;door.noticed=false;notify(door.open?"Puerta abierta.":"Puerta cerrada.");return true;
 }
 function move(p,speed,dt){if(p.waiting)return;let budget=speed*dt;while(p.route.length&&budget>0){const t=p.route[0],d=dist(p,t);if(d<1e-6){p.route.shift();if(arrive(p,t))return;continue;}
  const target=tile(t),door=doorAt(target.x,target.y);
  if(door&&!door.open){
   if(p.dog){p.route=[];return;}
   // Stop at the previous tile center while the door opens in simulation time.
   // Operatives cannot open a locked door; they wait until it is hacked.
   if(d<=1.05){if(door.locked&&p.skills){p.angle=Math.atan2(t.y-p.y,t.x-p.x);return;}{const rate=p.skills?techFactor(p.skills):1,cur=opening.get(door);if(!cur||rate>cur.rate)opening.set(door,{rate,agent:p.skills?p:null});}p.angle=Math.atan2(t.y-p.y,t.x-p.x);return;}
  }
  const step=Math.min(d,budget);p.angle=Math.atan2(t.y-p.y,t.x-p.x);p.x+=(t.x-p.x)*step/d;p.y+=(t.y-p.y)*step/d;budget-=step;p.stride=(p.stride||0)+step;if(step===d){p.route.shift();if(arrive(p,t))return;}}}
 const opening=new Map();
 // Whether guard g has point p within its vision cone, range and line of sight.
 function inView(g,p,range){const d=dist(g,p),ang=Math.atan2(p.y-g.y,p.x-g.x);return d<=range&&Math.abs(Math.atan2(Math.sin(ang-g.angle),Math.cos(ang-g.angle)))<.62&&sight(g,p);}
 // Light pools: crouching shortens how far guards see you, but not under a lamp,
 // where a crouched operative is spotted as far as a standing one. The drawn cone
 // (standing range) remains the true maximum.
 let api=null;
 function zonePowered(x,y){
  const level=api?.level??api?.scenario,zone=floorKind(Math.floor(x),Math.floor(y),level);
  return !activePowerEvent(state)?.zones.includes(zone)&&!state.security.breakers.some(b=>b.hacked&&b.zones.includes(zone));
 }
 // Power is derived from the circuit, not stored in the camera's permanent
 // active flag. Reconnecting power cannot undo a hack or physical damage.
 function cameraPowered(camera){return zonePowered(camera.x,camera.y);}
 // A level with its broken lamps taken out, rebuilt only when one more goes.
 let darkKey='',darkLevel=null;
 function litLevel(){
  const level=api?.level??api?.scenario,out=(state.security.lamps??[]).filter(l=>l.hacked).map(l=>l.id).join();
  if(!out||!level?.lights)return level;
  if(out!==darkKey){darkKey=out;const gone=new Set(out.split(','));darkLevel={...level,lights:level.lights.filter((_,i)=>!gone.has('lamp-'+i))};}
  return darkLevel;
 }
 function lightAt(x,y){if(!zonePowered(x,y))return 0;return Math.min(1,ambientLight(x,y,litLevel()).alpha/LIT_FULL);}
 // A flashlight belongs to a living guard in an unpowered zone. The
 // narrower beam restores full detection of crouching operatives only for
 // that guard, never global ambient illumination.
 function guardFlashlight(g){return g?.hp>0&&!g.dog&&!zonePowered(g.x,g.y)?{angle:g.angle,arc:.26,range:SIGHT.stand}:null;}
 function flashlightSees(g,a){
  const beam=guardFlashlight(g);if(!beam||dist(g,a)>beam.range)return false;
  const delta=Math.atan2(a.y-g.y,a.x-g.x)-beam.angle;
  return Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<=beam.arc&&clearSight(g,a);
 }
 const openAir=makeOpenAir(()=>api,floorKind);
 function detectRange(a,g){return fogEyes(state,openAir,g??a,a)*(a.crouch?SIGHT.crouch+(SIGHT.stand-SIGHT.crouch)*(g&&flashlightSees(g,a)?1:lightAt(a.x,a.y)):SIGHT.stand);}
 // A sight line is smoked out when it passes through (or ends inside) a cloud.
 function smokeBlocks(p,q){
  for(const c of state.smokes){const dx=q.x-p.x,dy=q.y-p.y,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((c.x-p.x)*dx+(c.y-p.y)*dy)/l2)):0;if(Math.hypot(p.x+dx*t-c.x,p.y+dy*t-c.y)<c.r)return true;}
  return false;
 }
 const clearSight=(p,q)=>sight(p,q)&&!smokeBlocks(p,q);
 // In a guard's uniform only suspicious behaviour or a close look gives you away.
 const suspicious=a=>a.dragging!=null||a.carrying!=null||!!a.hack||state.carrier===state.agents.indexOf(a);
 const passes=(a,d)=>!!a.disguised&&!suspicious(a)&&d>DISGUISE.close;
 function previewDisguise(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const g=a.dragging!=null?(state.guards[a.dragging]?.stripped?null:state.guards[a.dragging]):state.guards.filter(o=>o.hp===0&&!o.dog&&!o.stripped&&!o.stashed&&o.draggedBy==null&&dist(o,a)<=TAKEDOWN_RANGE+.15&&sight(o,a)).sort((p,q)=>dist(p,a)-dist(q,a))[0];
  const ap=turnMode?AP_COST.disguise:0;
  const reason=state.phase!=='active'?'inactive':a.disguised?'already':!g?'none':a.hack?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,guard:g?state.guards.indexOf(g):-1};
 }
 function disguise(index=state.selected){
  const plan=previewDisguise(index);if(!plan?.ok)return false;
  const a=state.agents[index],g=state.guards[plan.guard];
  if(turnMode&&!spend(a,plan.ap))return false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);g.stripped=true;a.disguised=true;a.masked=false;state.disguises++;
  notify(a.name+': uniforme puesto. Solo te descubren de cerca.');return true;
 }
 function blowCover(a,why){if(!a.disguised)return;a.disguised=false;notify(a.name+': '+why);}
 function sees(g,a){if(g.dog)return dogSees(g,a,{sight,clearSight});if(g.hp===0||a.hp===0||a.hidden!=null)return false;const d=dist(g,a),ang=Math.atan2(a.y-g.y,a.x-g.x);if(passes(a,d)||g.dozing&&d>DOZE_SIGHT||d>breakSight(g))return false;return d<=detectRange(a,g)&&Math.abs(Math.atan2(Math.sin(ang-g.angle),Math.cos(ang-g.angle)))<.62&&clearSight(g,a);}
 // Read-only snapshot of current sight lines. This uses the same guard and
 // camera eligibility as detection, including smoke, disguises and power.
 function currentWatch(){
  const watched=state.agents.map(()=>({guards:0,cameras:0}));
  for(const g of state.guards)for(let i=0;i<state.agents.length;i++)if(sees(g,state.agents[i]))watched[i].guards++;
  for(const camera of state.security.sensors){
   if(!cameraPowered(camera))continue;
   const i=state.agents.findIndex(a=>a.hidden==null&&!passes(a,Infinity)&&sensorSees(camera,a,state.time,clearSight));
   if(i>=0)watched[i].cameras++;
  }
  return watched;
 }
 // Air vents: an operative at one grate crawls out of the other. Guards never use them.
 const VENT_REACH=.95;
 function previewVent(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  let found=null;for(const v of state.vents)for(let k=0;k<2;k++){const e=v.ends[k],d=dist(a,e);if(d<=VENT_REACH&&(!found||d<found.d))found={v,k,d};}
  const ap=turnMode?AP_COST.vent:0,exit=found?found.v.ends[1-found.k]:null;
  const reason=state.phase!=='active'?'inactive':!found?'none':state.rescue?.leader===index||a.hack||a.dragging!=null||a.carrying!=null||a.hidden!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,vent:found?.v.id??null,entry:found?{...found.v.ends[found.k]}:null,exit:exit?{...exit}:null};
 }
 function crawl(index=state.selected){
  const plan=previewVent(index);if(!plan?.ok)return false;
  const a=state.agents[index];if(turnMode&&!spend(a,plan.ap))return false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.x=plan.exit.x;a.y=plan.exit.y;a.crouch=true;
  state.ventCrawls++;notify(a.name+': sale por el conducto en '+plan.exit.room+'.');return true;
 }
 function previewSmoke(index,x,y){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const p={x,y},d=dist(a,p),ap=turnMode?AP_COST.smoke:0,blocked=opaque(Math.floor(x),Math.floor(y))||!sight(a,p);
  const reason=state.phase!=='active'?'inactive':!(a.smokes>0)?'empty':d>SMOKE.range?'range':blocked?'blocked':a.hack||a.dragging!=null||a.carrying!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,ap,distance:d,smokes:a.smokes||0,radius:SMOKE.radius,x,y};
 }
 function throwSmoke(index,x,y){
  const plan=previewSmoke(index,x,y);if(!plan?.ok)return false;
  const a=state.agents[index];
  if(turnMode){if(!spend(a,plan.ap))return false;state.turn.stage='action';state.turn.remaining=.3;}
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.angle=Math.atan2(y-a.y,x-a.x);recordConsumableRemoval(a,'smoke');a.smokes--;state.smokesThrown++;
  state.smokes.push({x,y,r:SMOKE.radius,left:turnMode?SMOKE.rounds:SMOKE.seconds,total:turnMode?SMOKE.rounds:SMOKE.seconds,born:state.time});
  notify(a.name+': granada de humo.');return true;
 }
 function previewMedkit(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0||!ready())return null;
  const ap=turnMode?AP_COST.medkit:0,healing=Math.max(0,Math.min(medkitHealing(a.skills),a.maxHp-a.hp));
  const reason=a.loadout.medkits<=0?'empty':healing===0&&!isMarked(a)?'healthy':turnMode&&a.ap<ap?'budget':!turnMode&&!state.paused?'pause':null;
  return {ok:reason===null,reason,ap,healing};
 }
 // An operative at 0 HP is downed, not lost: it drops what it carries and
 // bleeds out unless revived in time. Both down, or a bleed-out, fails the mission.
 function downOperative(a){
  unhide(a);a.dragging!=null&&dropBody(a);a.carrying!=null&&dropTeammate(a);a.hack=null;a.overwatch=false;a.disguised=false;a.downed=true;a.bleed=turnMode?BLEED.rounds:BLEED.seconds;
  const i=state.agents.indexOf(a);if(state.rescue?.leader===i){state.rescue.leader=null;escortRoute=null;}if(state.carrier===i){state.carrier=null;objective.x=a.x;objective.y=a.y;}
  if(state.agents.every(o=>o.hp<=0)){state.phase="failed";notify("Escuadra fuera de combate. Extracción fallida.");return;}
  notify(a.name+" abatido. Reanímalo con un botiquín antes de que se desangre.");
 }
 // An open wound costs health every round. The squad is never finished off by
 // it, there is always time for a medkit; a rival nobody looks after can drop.
 function bleedRound(){
  for(const a of state.agents)if(isBleeding(a)&&!a.downed){const lost=Math.min(LIMB.bleed,Math.max(0,a.hp-1));a.hp-=lost;a.record.damageTaken+=lost;}
  for(const g of state.guards){
   if(!isBleeding(g)||g.outside)continue;
   g.hp=Math.max(0,g.hp-LIMB.rivalBleed);if(g.hp>0)continue;
   if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
   if(dies({zone:'torso',critical:true},state.combatRollSeed,state.shotCount*31+state.turn.round))g.dead=true;
   g.mode='down';g.route=[];g.engaged=false;g.lastSeen=null;g.downSpot={x:g.x,y:g.y};delete g.fleeing;state.neutralized++;notify((g.profile?.name??'Un rival')+' se desploma: había perdido mucha sangre.');
  }
 }
 function bleedOut(a){a.downed=false;a.bleed=null;state.phase="failed";notify(a.name+" se ha desangrado. Extracción fallida.");}
 function previewRevive(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  const t=state.agents.find(o=>o!==a&&o.downed&&dist(o,a)<=BLEED.reach&&sight(o,a)),ap=turnMode?reviveAp(a.skills):0;
  const reason=state.phase!=='active'?'inactive':!t?'none':a.loadout.medkits<=0?'empty':a.hack||a.dragging!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  const base=t?Math.min(t.maxHp??100,reviveHealing(a.skills)):0;
  const bonus=t?Math.max(0,Math.min(companionRecoveryBonus(state,a,t),(t.maxHp??100)-base)):0;
  return {ok:reason===null,reason,ap,target:t?state.agents.indexOf(t):-1,hp:base+bonus,bleed:t?.bleed??null,...(bonus?{companionBonus:bonus}:{})};
 }
 function revive(index=state.selected){
  const plan=previewRevive(index);if(!plan?.ok)return false;
  const a=state.agents[index],t=state.agents[plan.target];if(turnMode&&!spend(a,plan.ap))return false;
  if(t.carriedBy!=null)dropTeammate(state.agents[t.carriedBy]);recordConsumableRemoval(a,'medkit');a.loadout.medkits--;a.record.healing+=plan.hp;a.record.revives=(a.record.revives||0)+1;state.rescues=(state.rescues||0)+1;t.hp=plan.hp;t.downed=false;t.bleed=null;if(t.limbs){delete t.limbs.bleeding;if(!normalizeLimbs(t.limbs))delete t.limbs;}t.exposure=0;
  if(plan.companionBonus)state.companionRecovery.used=true;
  notify(a.name+' reanima a '+t.name+'.'+(plan.companionBonus?' Cohesión de pareja: +'+plan.companionBonus+' HP.':''));return true;
 }
 // Carry a downed teammate: slow and crouched like dragging a body, but it
 // can bring them into cover or all the way to extraction.
 function dropTeammate(a){const t=state.agents[a.carrying];if(t)t.carriedBy=null;a.carrying=null;}
 function previewRescue(index=state.selected){
  return rescueEscortPlan(state.rescue,state.agents,index,{ready:turnMode&&ready(),visible:sight,ap:AP_COST.grab});
 }
 function escortRescue(index=state.selected){
  const plan=previewRescue(index);if(!plan.ok||!spend(state.agents[index],plan.ap))return false;
  state.rescue.released=true;state.rescue.leader=index;escortRoute=null;
  notify(state.agents[index].name+': escolta de '+state.rescue.name+' iniciada.');return true;
 }
 function previewRescueTreatment(index=state.selected){
  const a=state.agents[index];
  return rescueTreatmentPlan(state.rescue,state.agents,index,{ready:turnMode&&ready(),visible:sight,ap:AP_COST.medkit,healing:a?medkitHealing(a.skills):0});
 }
 function treatRescue(index=state.selected){
  const plan=previewRescueTreatment(index);if(!plan.ok||!spend(state.agents[index],plan.ap))return false;
  recordConsumableRemoval(state.agents[index],'medkit');state.agents[index].loadout.medkits--;state.rescue.hp+=plan.healing;
  state.turn.stage='action';state.turn.remaining=.3;
  notify(state.rescue.name+': tratamiento aplicado (+'+plan.healing+' salud).');return true;
 }
 function previewCarry(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0)return null;
  if(a.carrying!=null)return {ok:state.phase==='active',reason:state.phase==='active'?null:'inactive',action:'drop',ap:0,target:a.carrying};
  const t=state.agents.find(o=>o!==a&&o.downed&&o.carriedBy==null&&dist(o,a)<=BLEED.reach&&sight(o,a)),ap=turnMode?AP_COST.grab:0;
  const reason=state.phase!=='active'?'inactive':!t?'none':a.hack||a.dragging!=null||a.hidden!=null?'busy':turnMode&&!ready()?'phase':turnMode&&a.ap<ap?'budget':null;
  return {ok:reason===null,reason,action:'carry',ap,target:t?state.agents.indexOf(t):-1};
 }
 function carry(index=state.selected){
  const plan=previewCarry(index);if(!plan?.ok)return false;
  const a=state.agents[index],t=state.agents[plan.target];
  if(plan.action==='drop'){dropTeammate(a);notify(a.name+': deja a '+t.name+' en el suelo.');return true;}
  if(turnMode&&!spend(a,plan.ap))return false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);a.crouch=true;a.carrying=plan.target;t.carriedBy=index;state.rescues=(state.rescues||0)+1;
  notify(a.name+' carga con '+t.name+'. Movimiento lento.');return true;
 }
 function trailTeammate(a){
  if(a.carrying==null)return;const t=state.agents[a.carrying];
  if(a.hp<=0||!t||!t.downed){dropTeammate(a);return;}
  const d=dist(t,a),gap=.45;if(d>gap){t.x=a.x+(t.x-a.x)*gap/d;t.y=a.y+(t.y-a.y)*gap/d;}
 }
 function useMedkit(index=state.selected,uid=null){
  const plan=previewMedkit(index);if(!plan?.ok)return false;
  const a=state.agents[index],removal=consumableRemovalPlan(state,a,'medkit',uid);
  if(!removal)return false;
  if(turnMode&&!spend(a,plan.ap))return false;
  a.consumableContainers=removal.placements;a.loadout.medkits--;a.hp+=plan.healing;delete a.limbs;a.record.healing+=plan.healing;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+': botiquín utilizado (+'+plan.healing+' salud).');return true;
 }
 // Armory is a deployment-time action, not a way to refill magazines mid-mission.
 let deploymentSealed=false;
 function sealDeployment(){if(deploymentSealed)return;for(const a of state.agents)for(const slot of Object.values(a.loadout.slots))slot.reserve=deploymentReserve(slot.reserve,state.difficulty);deploymentSealed=true;dropIn();}
 // Glass first, then the rope. Rain on the roof covers most of it.
 function dropIn(){
  const roof=state.roof;if(!roof||roof.done||!turnMode)return;roof.done=true;
  for(const a of state.agents)a.ap=Math.max(1,a.ap-roof.ap);emitNoise(state.agents[0],roof.noise,'glass');notify('Abajo. El cristal ha sonado: moveos.');
 }
 // Save/restore for surviving a page reload: the whole mission lives in `state`
 // plus door states and the deployment seal; everything else is transient.
 const SAVE_VERSION=1;
 function snapshot(){return {v:SAVE_VERSION,state:JSON.parse(JSON.stringify(state)),doors:[...doors.values()].map(d=>({x:d.x,y:d.y,open:d.open,locked:!!d.locked,progress:d.progress,openedBy:d.openedBy??null,noticed:!!d.noticed})),sealed:deploymentSealed};}
 // Copy a saved tree into the live one in place, so agents, guards and other
 // objects keep their identity (the renderer keys sprites by them).
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const accessor=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return !!d&&!('value' in d);};
 function adopt(target,source){
  for(const k of Object.keys(target))if(!(k in source)&&!accessor(target,k))delete target[k];
  for(const [k,v] of Object.entries(source)){
   if(accessor(target,k))continue;
   const cur=target[k];
   if(plain(cur)&&plain(v))adopt(cur,v);
   else if(Array.isArray(cur)&&Array.isArray(v)&&cur.length===v.length&&v.every((x,i)=>plain(x)&&plain(cur[i]))){for(let i=0;i<v.length;i++)adopt(cur[i],v[i]);}
   else target[k]=v;
  }
 }
 const freshPolice=state.police?JSON.parse(JSON.stringify(policeGuards(state))):[];
 function restore(snap){
  if(!snap||snap.v!==SAVE_VERSION||!snap.state||!Array.isArray(snap.doors))return false;
  // Saves from before the police could come have nobody waiting outside.
  if(state.police&&snap.state?.police===undefined&&snap.state.guards?.length===state.police.from)snap={...snap,state:{...snap.state,guards:[...snap.state.guards,...JSON.parse(JSON.stringify(freshPolice))],police:createPolice(police,state.guards.length)}};
  if(!validPolice(snap.state?.police,state.police)||snap.state.agents?.length!==state.agents.length||snap.state.guards?.length!==state.guards.length||snap.doors.length!==doors.size)return false;
  if(snap.doors.some(d=>!doors.has(key(d.x,d.y))))return false;
  // Legacy saves used the callsign as their identity. A save from an old
  // roster must not overwrite the identity of a replacement operative.
  const identities=snap.state.agents.map(serviceIdentity),expected=state.agents.map(serviceIdentity);
  if(identities.some((id,i)=>!id||id!==expected[i])||new Set(identities).size!==identities.length)return false;
  if((snap.state.eliminateAll===true)!==!!eliminateAll||(snap.state.rescueOnly===true)!==!!rescueOnly||!validPlanSnapshot(snap.state.plan,state.plan)||!validRescueSnapshot(snap.state.rescue,rescue,snap.state.agents)||snap.state.rescue?.extracted===true&&snap.state.phase!=='won')return false;
  if(snap.state.civilians!==undefined&&!(state.civilians&&(snap.state.civilians.length===0||validCivilians(snap.state.civilians,createCivilians(civilians)))))return false;
  if(snap.state.drawers!==undefined&&!validDrawers(snap.state.drawers,state.drawers))return false;
  const incoming=JSON.parse(JSON.stringify(snap.state)),sealedDrawers=state.drawers;
  if(!Number.isSafeInteger(incoming.combatRollSeed))incoming.combatRollSeed=0;
  for(const unit of [...(incoming.agents??[]),...(incoming.guards??[])])if(unit&&Object.hasOwn(unit,'limbs')){const limbs=normalizeLimbs(unit.limbs);if(limbs)unit.limbs=limbs;else delete unit.limbs;}
  incoming.agents.forEach((a,i)=>{a.serviceId=identities[i];});
  // A save from before the building had bystanders simply stays empty.
  if(state.civilians&&incoming.civilians===undefined)incoming.civilians=[];
  if(sealedDrawers&&incoming.drawers===undefined)incoming.drawers=sealedDrawers.map(d=>({...d,open:true,cash:0}));
  adopt(state,incoming);escortRoute=null;escortNavigator=null;
  for(const d of snap.doors)Object.assign(doors.get(key(d.x,d.y)),{open:d.open,locked:d.locked,progress:d.progress,openedBy:d.openedBy??null,noticed:!!d.noticed});
  deploymentSealed=!!snap.sealed;opening.clear();
  if(state.mode==='realtime')state.paused=true;
  return true;
 }
 function canConfigureArmory(){
  return !deploymentSealed&&ready()&&state.time===0&&state.events.length===0&&state.shotCount===0&&state.carrier===null&&
   (turnMode?state.turn.round===1&&state.agents.every(a=>a.ap===a.apMax):state.paused)&&
   // Old wounds come from earlier jobs: they never mean this one has started.
   state.agents.every(a=>a.hp>0&&!a.route.length&&!a.waypoints.length&&a.target===null&&!a.overwatch&&!a.holdAt&&!a.waiting);
 }
 function armoryEquip(index,key,id){
  const a=state.agents[index];if(!a||!canConfigureArmory()||!weaponDefinition(id)||!configureWeapon(a.loadout,key,id))return false;
  state.message=a.name+': '+weaponDefinition(id).name+' asignada en armería.';return true;
 }
 function armoryAccessory(index,key,id,owned){
  const a=state.agents[index];if(!a)return {ok:false,reason:'invalid-operative'};
  return configureAccessory(a.loadout,key,id,owned,{allowed:canConfigureArmory()});
 }
 function previewEquip(next,index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0||!ready())return null;
  const ap=turnMode?AP_COST.equip*characterOf(a.loadout.slots[next]?.weapon).draw:0;
  const reason=!['primary','secondary'].includes(next)?'invalid':!weaponDefinition(a.loadout.slots[next].weapon)?'empty':a.loadout.activeSlot===next?'equipped':a.overwatch?'reserved':turnMode&&a.ap<ap?'budget':!turnMode&&!state.paused?'pause':null;
  return {ok:reason===null,reason,ap};
 }
 function equip(next,index=state.selected){
  const plan=previewEquip(next,index);if(!plan?.ok)return false;
  const a=state.agents[index];if(turnMode&&!spend(a,plan.ap))return false;
  switchWeapon(a.loadout,next);a.target=null;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+': '+equipmentSlotLabel(a.loadout.slots[a.loadout.activeSlot])+' equipada.');return true;
 }
 function previewReload(index=state.selected){
  const a=state.agents[index];if(!a||a.hp<=0||!ready())return null;
  const plan=reloadPlan(a.loadout),ap=turnMode?reloadApFor(a):0;
  const reason=!plan.ok?plan.reason:turnMode&&a.ap<ap?'budget':!turnMode&&!state.paused?'pause':null;
  return {...plan,ap,ok:reason===null,reason};
 }
 function reload(index=state.selected){
  const plan=previewReload(index);if(!plan?.ok)return false;
  const a=state.agents[index];if(turnMode&&!spend(a,plan.ap))return false;
  reloadMagazine(a.loadout);a.target=null;a.record.reloads++;
  if(turnMode){state.turn.stage='action';state.turn.remaining=.3;}
  notify(a.name+(plan.jammed?': arma despejada'+(plan.rounds?' y recargada.':'.'):': cargador recargado.'));return true;
 }
 // A stationary security prop uses a single committed shot, not the guard damage/kill path.
 function previewCameraJam(index,id){
  const a=state.agents[index],camera=state.security.sensors.find(s=>s.id===id);
  if(!camera)return null;
  const ap=CAMERA_JAM.ap,distance=a?dist(a,camera):Infinity;
  const reason=!camera.active?'disabled':!turnMode?'mode':!ready()?'phase':!a||a.hp<=0?'inactive':a.hack||a.dragging!=null||a.carrying!=null?'busy':camera.jamRounds>0?'jammed':!(a.jammers>0)?'empty':distance>CAMERA_JAM.range?'range':!clearSight(a,camera)?'blocked':a.ap<ap?'budget':null;
  return {ok:reason===null,reason,target:id,ap,rounds:CAMERA_JAM.rounds,left:a?.jammers||0};
 }
 function jamCamera(index,id){
  const plan=previewCameraJam(index,id);if(!plan?.ok)return false;
  const a=state.agents[index],camera=state.security.sensors.find(s=>s.id===id);
  if(!spend(a,plan.ap))return false;
  recordConsumableRemoval(a,'jammer');a.jammers--;delete a.jammerLootSource;camera.jamRounds=plan.rounds;camera.alerted=false;
  a.route=[];a.waypoints=[];a.target=null;clearHold(a);
  state.turn.stage='action';state.turn.remaining=.3;
  notify(a.name+': cámara inhibida durante '+plan.rounds+' turnos.');return true;
 }
 function previewCameraShot(index,id){
  const a=state.agents[index],camera=state.security.sensors.find(s=>s.id===id);
  if(!camera)return null;
  const ap=AP_COST.shot,weapon=a&&activeWeapon(a.loadout),distance=a?dist(a,camera):Infinity;
  const reason=!camera.active?'disabled':!turnMode?'mode':!ready()?'phase':!a||a.hp<=0||!weapon?'inactive':a.hack?'busy':weaponJammed(a.loadout)?'jammed':a.loadout.magazine<1?(a.loadout.reserve>0?'ammo':'dry'):!clearSight(a,camera)?'blocked':a.overwatch&&a.loadout.magazine<=1?'reserved':a.ap<ap?'budget':null;
  return {ok:reason===null,reason,target:id,ap,rounds:1,distance};
 }
 function shootCamera(index,id){
  const plan=previewCameraShot(index,id);if(!plan?.ok)return false;
  const a=state.agents[index],camera=state.security.sensors.find(s=>s.id===id),weapon=activeWeapon(a.loadout);
  if(!spend(a,plan.ap))return false;
  const round=roundEffect(consumeRoundQuality(a.loadout.slots?.[a.loadout.activeSlot]),{suppressed:isSuppressor(weapon.accessory)});spendRound(a.loadout);recordEquipmentUse(a,a.loadout.activeSlot);
  unhide(a);blowCover(a,'disparo: el disfraz ya no sirve.');clearHold(a);a.route=[];a.waypoints=[];a.target=null;
  a.angle=Math.atan2(camera.y-a.y,camera.x-a.x);a.cooldown=.65;a.record.shots++;
  camera.active=false;camera.alerted=false;camera.jamRounds=0;camera.destroyed=true;
  const from={x:a.x,y:a.y},to={x:camera.x,y:camera.y};
  const shot={id:++state.shotCount,sourceIndex:index,targetIndex:-1,from,to,impact:'surface',actualDamage:0,downed:false,hostile:false,weaponCategory:weapon.category,time:state.time,cover:'none',damage:0,reaction:false};
  state.shots.push(shot);recordCasing(state,a);state.playerShots++;state.compromised=true;
  emitNoise(from,shotNoise(shot)*gunNoise(weapon)*round.noise,'shot');
  state.turn.stage='action';state.turn.remaining=.3;notify(a.name+': cámara destruida.');return true;
 }
 // Neglect only counts in turn-based play; older real-time saves are untouched.
 const gunWear=(unit,hostile=false)=>conditionEffects(!turnMode?undefined:hostile?guardGunCondition(unit):slotCondition(unit?.loadout?.slots?.[unit.loadout.activeSlot]),hostile?enemyWeaponModel(unit)?.id:unit?.loadout?.weapon);
 // What this turn's earlier shots still cost the next one.
 const kickOn=a=>turnMode?kickPenalty(activeWeapon(a.loadout).recoil*characterOf(a.loadout.weapon).kick,kickShots(a,state.turn.round),a.crouch):0;
 function previewAttack(index,mode='single'){
  if(!turnMode||!ready())return null;
  const a=selectedAgent(),g=state.guards[index];
  if(!g||g.hp<=0||a.hp<=0||g.outside&&state.police)return null;
  const spec=fireMode(a.loadout,mode);if(!spec)return null;
  const distance=dist(a,g),optimal=weaponRange(a),protection=attackProtection(geometry,a,g),visible=protection.kind!=='full'&&!smokeBlocks(a,g),available=a.ap,ap=spec.ap;
  const wear=gunWear(a),kick=kickOn(a),chanceOf=round=>shotProfile({distance,optimal,handling:activeWeapon(a.loadout).handling,recoil:activeWeapon(a.loadout).recoil,skill:a.skills?.marksmanship,cover:protection.kind,crouched:a.crouch,round,modifier:reachBonus(a.loadout.weapon,distance,optimal)-wear.hit-kick-aimWound(a),scatter:isScatter(activeWeapon(a.loadout))}),profile=chanceOf(0);
  // The round on top of the magazine decides the shot: expanding rounds hit harder.
  const round=roundEffect(topRoundQuality(a.loadout.slots?.[a.loadout.activeSlot]));
  const perRound=Math.round(activeWeapon(a.loadout).damage*round.damage*wear.damage*spec.damageScale*profile.damageMultiplier),rounds=spec.rounds;
  // Armor stops part of a torso hit; the rest of the body is open.
  const armor=armorOf(g),torso=armor?armoredDamage(perRound,armor,activeWeapon(a.loadout).caliber,topRoundQuality(a.loadout.slots?.[a.loadout.activeSlot])):perRound;
  const reason=weaponJammed(a.loadout)?'jammed':!visible?'blocked':a.loadout.magazine<rounds?'ammo':a.overwatch&&a.loadout.magazine-rounds<1?'reserved':available<ap?'budget':null;
  const damage=Math.min(g.hp,perRound*rounds),criticalRound=Math.round(perRound*CRITICAL.basic);
  return {index,mode,rounds,distance,optimal,inRange:true,visible,available,ap,ok:reason===null,reason,criticalRound,hitChance:visible?profile.hitChance:0,lastHitChance:visible?chanceOf(rounds-1).hitChance:0,damage,remainingHp:null,hp:g.hp,neutralizes:false,...(armor?{armor:armor.name,torsoDamage:Math.min(g.hp,torso*rounds)}:{}),cover:protection.kind,...(wear.hit?{wear}:{}),...(kick?{kick}:{}),...(visible&&knocksDown(isScatter(activeWeapon(a.loadout)),distance)?{knockdown:true}:{})};
 }
 function previewAimedAttack(index,zone){
  const basic=previewAttack(index,'single'),a=selectedAgent();
  if(!basic||!a||state.guards[index]?.dog)return null;
  const quote=aimedShotQuote(zone,{skill:a.skills?.marksmanship,handling:activeWeapon(a.loadout).handling,crouched:a.crouch,distance:basic.distance,range:weaponRange(a),cover:basic.cover,damage:zone==='torso'?basic.torsoDamage??basic.damage:basic.damage,scatter:isScatter(activeWeapon(a.loadout)),modifier:reachBonus(a.loadout.weapon,basic.distance,weaponRange(a))-gunWear(a).hit-kickOn(a)-aimWound(a),critical:characterOf(a.loadout.weapon).aimed});
  if(!quote)return null;
  const reason=basic.reason|| (a.ap<quote.ap?'budget':null);
  return {...basic,...quote,hitChance:basic.visible&&basic.inRange?quote.hitChance:0,ok:reason===null,reason};
 }
 function aimedAttack(index,zone){
  const plan=previewAimedAttack(index,zone);
  if(!plan?.ok)return false;
  const a=selectedAgent(),g=state.guards[index];
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  if(!spend(a,plan.ap))return false;
  const outcome=resolveAimedShot(plan,gameShotRoll(state.combatRollSeed,state.shotCount,0),gameShotRoll(state.combatRollSeed,state.shotCount,1));
  const start=state.shots.length;
  fire(a,g,false,false,fireMode(a.loadout,'single'),outcome);addKick(a,state.turn.round);
  notifyShots(a,start);
  state.turn.stage='action';state.turn.remaining=.3;
  return true;
 }
 function attack(index,mode=null){
  const guard=state.guards[index];
  if(!ready()||!guard||guard.hp===0)return false;
  if(turnMode){
   mode??='single';
   const plan=previewAttack(index,mode);
   if(!plan?.ok){notify(plan?.reason==='jammed'?'Arma encasquillada. Recarga para despejarla.':plan?.reason==='ammo'?'Munición insuficiente. Recarga el arma.':plan?.reason==='reserved'?'Última bala reservada para Overwatch.':plan?.reason==='budget'?'AP insuficientes: necesitas '+plan.ap+' AP.':'Objetivo fuera de alcance o visión.');return false;}
   const a=selectedAgent();if(!spend(a,plan.ap))return false;
   const spec=fireMode(a.loadout,mode),start=state.shots.length;
   for(let i=0;i<plan.rounds&&guard.hp>0&&!weaponJammed(a.loadout);i++)fire(a,guard,false,false,spec,null,i);
   addKick(a,state.turn.round);
   notifyShots(a,start);
   state.turn.stage='action';state.turn.remaining=.3;return true;
  }
  const eligible=selection().filter(a=>a.hp>0&&a.loadout.magazine>0&&(!mode||fireMode(a.loadout,mode))&&clearSight(a,guard));
  if(!eligible.length){notify(selection().every(a=>a.loadout.magazine<=0)?'Cargador vacío. Recarga el arma.':'Objetivo fuera de alcance o visión.');return false;}
  for(const a of eligible){clearHold(a);a.target=index;a.targetRounds=mode==='single'?1:mode==='burst'?FIRE_MODES.burst.rounds:null;a.route=[];a.waypoints=[];}
  return true;
 }
 // A guard that sees a comrade open fire joins in at once, without the
 // halt: it turns to the comrade's target and engages it.
 // Once a combat zone is loud it pushes back: every round the two nearest idle
 // rivals advance on the squad. It also spares combing the map for the last man.
 const RUN_PACE=1.5;
 // Who is on the way to a panel, where it is and how many enemy phases are left.
 // Alone, hurt or scared, a rookie gives up or runs. True when that used the turn.
 function breakDown(g,target,shaken,dt){
  // The jumpy ones do not wait to be alone.
  const bolt=bolts(g,{shaken});
  if(!bolt&&!loseNerve(g,{shaken,alone:!state.guards.some(o=>o!==g&&o.hp>0&&!o.outside&&dist(o,g)<=BODY_SIGHT&&clearSight(o,g))}))return false;
  const name=(g.profile?.name??'Un rival')+' novato';
  if(!bolt&&dist(g,target)<=BREAK.surrender){handsUp(g,target);notify(name+' se ha quedado solo: tira el arma y se rinde.');return true;}
  const help=g.fled?null:fleeFor(g);if(!help)return false;
  g.fled=true;g.fleeing=help.i;g.fleeRound=state.turn.round;g.route=help.route;g.engaged=false;g.tacticalStep=null;delete g.alarmRun;
  notify(name+' pierde los nervios y corre a buscar ayuda. ¡Que no llegue!');return runForHelp(g,dt);
 }
 // The first thing an old hand does is make sure he is not alone in this.
 // Going round with a blade (rivalStalk.js). True when his turn goes on it.
 function stalk(g,dt){
  if(!stalks(g)||!(g.engaged||g.stalk))return false;
  // At the last corner he looks where he believes them to be.
  if(g.lastSeen&&g.stalk&&g.stalk.round!==state.turn.round)g.angle=Math.atan2(g.lastSeen.y-g.y,g.lastSeen.x-g.x);
  const people=state.rescue?.released&&state.rescue.hp>0?[...state.agents,state.rescue]:state.agents,inSight=coordinatesGang(encounterTier)?gangMeleeContact(g,people,state.guards,{sees,sight:clearSight}):closingTarget(g,people),round=state.turn.round;
  if(inSight)g.lastSeen={x:inSight.x,y:inSight.y};
  if(inSight&&dist(g,inSight)<=guardReach(g)){delete g.stalk;return false;}
  if(g.stalk?.round===round)return true;
  const spot=g.lastSeen;
  if(!spot||(g.stalk?.rounds??0)>=STALK.rounds||!inSight&&dist(g,spot)<1.8&&clearSight(g,spot)){delete g.stalk;return false;}
  if(inSight&&breakDown(g,inSight,guardShaken(g,state.guards,o=>inView(g,o,BODY_SIGHT)&&clearSight(g,o)),dt))return true;
  // Where he believes the guns are: what the gang can see between them, and
  // for the rest, the place he last knew of.
  const known=state.agents.map((a,i)=>!armed(a)?null:a.hidden==null&&state.guards.some(o=>o.hp>0&&(o===g||o.engaged)&&dist(o,a)<=STALK.watch&&clearSight(o,a))?{i,x:a.x,y:a.y,angle:a.angle}:g.stalk?.guns?.find(m=>m.i===i)??null).filter(Boolean),guns=known,target=inSight??{...spot};
  const route=stalkRoute({sight:clearSight,clearTravel:geometry.clearTravel},g,target,{guns,mates:state.guards.filter(o=>o.engaged&&steelOf(o)&&dist(o,target)<STALK.watch),occupied:p=>[...people,...state.guards].some(o=>o!==g&&o.hp>0&&dist(o,p)<.6)});
  if(!route?.length){delete g.stalk;return false;}
  const step=Math.max(0,state.turn.remaining-dt)*GUARD_TACTICS.speed*paceFactor(g)*STALK.pace,holds=g.stalk?.holds??0,plan=stalkStretch(g,route,step,{hidden:unseen(clearSight,g,guns),holds});
  if(!g.stalk&&state.agents.some(a=>a.hp>0&&clearSight(a,g)))notify((g.profile?.name??'Rival')+' busca un costado para acercarse con su arma blanca.');
  g.mode='combat';g.stalk={round,rounds:(g.stalk?.rounds??0)+1,holds:plan.wait?holds+1:holds>=STALK.holds?holds:0,wait:plan.wait,guns:known};
  if(plan.wait){g.route=[];g.angle=Math.atan2(target.y-g.y,target.x-g.x);return true;}
  g.tacticalStep='stalk';g.route=plan.route;move(g,GUARD_TACTICS.speed*paceFactor(g)*STALK.pace,dt);return true;
 }
 function callOut(g,target){
  if(!shouts(g))return false;g.shouted=true;
  const near=state.guards.map(o=>({o,d:dist(o,g)})).filter(({o,d})=>o!==g&&o.hp>0&&!o.outside&&!o.engaged&&!o.surrendered&&d<=SHOUT.reach).sort((a,b)=>a.d-b.d).slice(0,SHOUT.most);
  let came=0;for(const {o} of near){const route=path(o,target);if(!route?.length)continue;o.alerted=true;o.mode='investigate';o.lastSeen={x:target.x,y:target.y};o.searchTime=BODY_SEARCH;o.route=route;came++;}
  if(came)notify((g.profile?.name??'Un rival')+' pide refuerzos a gritos: '+(came===1?'viene uno más.':'vienen dos más.'));
  return false;
 }
 // Hurt, he goes where nobody can see him and waits there with the gun up.
 function pullBack(g,dt){
  if(!pullsBack(g)||guardDisrupted(g,state.turn.round))return false;
  const route=backRoute({...geometry,sight:clearSight},g,state.agents.filter(a=>a.hp>0),p=>path(g,p),{occupied:p=>[...state.agents,...state.guards].some(o=>o!==g&&o.hp>0&&dist(o,p)<.6)});if(!route)return false;
  g.backed=state.turn.round;g.backedSeen=state.agents.some(a=>a.hp>0&&clearSight(a,g));g.tacticalStep='back';g.route=route;g.cooldown=ENEMY_SECONDS+1;g.engaged=false;g.mode='suspect';
  notify((g.profile?.name??'Un rival')+' está herido y se retira. Os espera a la vuelta.');move(g,GUARD_TACTICS.speed*paceFactor(g)*BACK.pace,dt);return true;
 }
 // Nobody runs through a person: an operative in the doorway shuts it.
 const wayPast=(g,to)=>path(g,to,(x,y)=>state.agents.some(a=>a.hp>0&&a.hidden==null&&Math.floor(a.x)===x&&Math.floor(a.y)===y));
 // A scared rookie runs to the nearest colleague who has not seen the squad yet.
 function fleeFor(g){
  let best=null;
  for(const [i,o] of state.guards.entries()){
   if(o===g||o.hp<=0||o.outside||o.engaged)continue;
   const route=wayPast(g,o);if(!route?.length)continue;
   let length=0,at=g;for(const p of route){length+=dist(at,p);at=p;}
   if(!best||length<best.length)best={i,route,length};
  }
  return best;
 }
 function runForHelp(g,dt){
  if(!Number.isInteger(g.fleeing))return false;
  const friend=state.guards[g.fleeing];
  if(!friend||friend.hp<=0){delete g.fleeing;g.route=[];return false;}
  if(dist(g,friend)<=BREAK.help&&clearSight(g,friend)){
   delete g.fleeing;g.route=[];g.mode='investigate';
   if(g.lastSeen&&!friend.engaged){friend.alerted=true;friend.mode='investigate';friend.lastSeen={...g.lastSeen};friend.searchTime=BODY_SEARCH;friend.route=path(friend,friend.lastSeen)||[];}
   notify((g.profile?.name??'Un rival')+' novato ha avisado a un compañero: vienen hacia vosotros.');return true;
  }
  if(!g.route.length||g.fleeRound!==state.turn.round){g.fleeRound=state.turn.round;g.route=wayPast(g,friend)||[];if(!g.route.length){delete g.fleeing;return false;}}
  move(g,GUARD_TACTICS.speed*paceFactor(g)*RUN_PACE,dt);return true;
 }
 function alarmRunner(){
  const g=turnMode?state.guards.find(o=>o.hp>0&&o.alarmRun):null,panel=g&&state.security.alarms.find(p=>p.id===g.alarmRun);
  if(!panel||panel.hacked||state.lockdown)return null;
  const spot=center(Math.floor(panel.x),Math.floor(panel.y));let at=g,length=0;for(const p of path(g,spot)??[]){length+=dist(at,p);at=p;}
  return {guard:g,panel,turns:Math.max(1,Math.ceil((length-.45)/(ENEMY_SECONDS*GUARD_TACTICS.speed*RUN_PACE*paceFactor(g))))};
 }
 // A site guard runs to the nearest live panel instead of shooting it out.
 function runForAlarm(g,dt){
  if(!g.alarmRun){
   if(!g.engaged||g.haltWarning||!state.compromised)return false;
   const panel=alarmRun(g,state.guards,state.security,state.lockdown);if(!panel)return false;
   const spot=center(Math.floor(panel.x),Math.floor(panel.y));g.alarmTried=true;
   if(dist(g,spot)>.3&&!wayPast(g,spot)?.length)return false;
   g.alarmRun=panel.id;notify((g.profile.name??'Un vigilante')+' corre a dar la alarma. ¡Páralo!');
  }
  const panel=state.security.alarms.find(p=>p.id===g.alarmRun);
  if(!panel||panel.hacked||state.lockdown){delete g.alarmRun;g.route=[];return false;}
  const spot=center(Math.floor(panel.x),Math.floor(panel.y));
  if(dist(g,spot)<=.45){delete g.alarmRun;g.route=[];notify((g.profile.name??'Un vigilante')+' llega al panel.');triggerLockdown(g.lastSeen??g);return true;}
  if(guardDisrupted(g,state.turn.round))return true;
  g.mode='combat';if(!g.route.length)g.route=wayPast(g,spot)||[];
  if(!g.route.length){delete g.alarmRun;return false;}
  move(g,GUARD_TACTICS.speed*paceFactor(g)*RUN_PACE,dt);return true;
 }
 // The gang from the street: gate open, straight for the squad.
 function openRaid(){
  const raid=state.raid,gate=doors.get(key(...raid.gate));raid.arrived=true;raid.left=0;
  if(gate){gate.locked=false;gate.open=true;gate.progress=0;gate.openedBy='guard';state.doorEvents++;}
  for(const g of state.guards)if(g.outside&&!g.face?.arrives){delete g.outside;g.raider=true;}
  notify('¡Se abre el portón! La banda de la calle ya está dentro.');huntSquad(state.guards.filter(g=>g.raider));
 }
 function takeObjective(i){
  leavePrint(state,state.agents[i],'objective');state.carrier=i;const first=state.objectiveSalvageRecovered!==true;state.objectiveSalvageRecovered=true;const reactiveWindow=first&&startIntelWindowOnPrimary(state);notify((state.eliminateAll?"Alijo de la banda recuperado.":state.siege?"Transmisión completa: tenéis los datos.":"Expediente recuperado.")+(first&&objectiveSalvage('primary',state).length?" Material del alijo: "+salvageDisplayLabel(objectiveSalvage('primary',state))+".":"")+(api?.level?.requiresIntel&&!state.intel?.collected?" Recupera también la inteligencia requerida.":state.eliminateAll?"":" Extrae a ambos agentes.")+(reactiveWindow?" Ventana de inteligencia secundaria: "+state.intel.roundsAfterPrimary+" rondas.":""));
 }
 function checkRaid(){
  if(!raidWaiting(state))return;
  if(doors.get(key(...state.raid.gate))?.open||state.guards.some(g=>g.outside&&(g.hp<=0||g.hp<(g.maxHp??100)))){openRaid();return;}
  if(callRaid(state))notify('Han avisado a los de la calle: entran por el portón en '+state.raid.left+' turnos.');
 }
 function raidRound(){
  if(state.raid?.arrived){huntSquad(state.guards.filter(g=>g.raider));return;}
  const step=advanceRaid(state);if(step==='due')openRaid();
 }
 // A room to hold: the transfer starts at the set and runs while it is manned.
 function openWave(wave){
  const gate=doors.get(key(...wave.gate));wave.arrived=true;
  if(gate){gate.locked=false;gate.open=true;gate.progress=0;gate.openedBy='guard';state.doorEvents++;}
  const people=waveGuards(state,wave);for(const g of people){delete g.outside;g.raider=true;}
  notify('¡Se abre un portón! Entran '+people.filter(g=>g.hp>0).length+' más a por vosotros.');huntSquad(people);
 }
 function checkSiege(){
  if(!state.siege)return;
  for(const w of state.siege.waves)if(!w.arrived&&(doors.get(key(...w.gate))?.open||waveGuards(state,w).some(g=>g.hp<(g.maxHp??100))))openWave(w);
  if(state.siege.started!==null||!state.agents.some(a=>a.hp>0&&dist(a,objective)<.48))return;
  state.siege.started=state.turn.round;
  notify('Transmisión en marcha: aguantad '+state.siege.rounds+' turnos en '+state.siege.room+'. Si no queda nadie dentro, se para. Os han oído y vienen.');
 }
 // Somebody rang. They arrive in a few turns, at the door the squad came in by.
 function ringPolice(who){if(callPolice(state))notify(who+'. '+policeForce().name+', en '+state.police.left+' turnos.');}
 // Free ground around the way in, nearest first, for whoever comes from the street.
 function streetSpots(){
  const door={x:exitTile.x+.5,y:exitTile.y+.5},alive=state.agents.filter(a=>a.hp>0),spots=[];
  for(let y=Math.max(0,exitTile.y-4);y<=Math.min(h-1,exitTile.y+4);y++)for(let x=Math.max(0,exitTile.x-4);x<=Math.min(w-1,exitTile.x+4);x++){
   const p=center(x,y);if(!clearTravel(p,p)||doorAt(x,y)||alive.some(a=>dist(a,p)<2.2)||state.guards.some(g=>!g.outside&&g.hp>0&&dist(g,p)<.8))continue;
   const way=dist(p,door)<.1?[]:path({...p},door);if(way===null||way===undefined||dist(p,door)>=.1&&!way.length)continue;
   spots.push({p,far:dist(p,door)});
  }
  return spots.sort((a,b)=>a.far-b.far);
 }
 function openPolice(){
  const spots=streetSpots(),people=policeGuards(state).filter(g=>g.outside);
  // The door is taken: they wait for room and try again next turn.
  if(spots.length<people.length)return false;
  people.forEach((g,i)=>{delete g.outside;g.raider=true;Object.assign(g,spots[i].p);g.points=[[Math.floor(spots[i].p.x),Math.floor(spots[i].p.y)]];g.index=0;});
  state.police.arrived=true;state.police.left=0;state.compromised=true;notify('¡Policía! Han entrado y no vienen a hablar.');huntSquad(people);return true;
 }
 function policeRound(){
  if(!state.police)return;
  if(state.police.arrived){huntSquad(policeGuards(state));return;}
  if(state.lockdown&&state.police.left===null)ringPolice('La alarma está conectada con comisaría');
  else if(advancePolice(state)==='due')openPolice();
 }
 function siegeRound(){
  const out=advanceSiege(state,state.turn.round);if(!out)return;
  huntSquad(state.guards.filter(g=>g.raider));
  if(out.step==='stopped')notify('La transmisión se ha parado: volved a '+state.siege.room+'.');
  else if(out.step==='done')takeObjective(out.holder);
  else if(out.step==='running')notify('Transmisión: '+state.siege.done+' de '+state.siege.rounds+'.');
  for(const w of out.due)openWave(w);
 }
 function failPlan(line){state.phase='failed';state.planFailed=true;notify(line);}
 // Somebody paid to find the crew does not wait at his post.
 function hunterRound(){
  const late=state.guards.find(o=>hunterComing(o,state.turn.round)!==null),left=late?hunterComing(late,state.turn.round):null;
  if(left===1)notify('Un coche se ha parado en la entrada. No es de la casa.');
  else if(left!==null&&left<=0){
   const spot=streetSpots()[0];if(!spot)return;
   delete late.outside;Object.assign(late,spot.p);late.points=[[Math.floor(spot.p.x),Math.floor(spot.p.y)]];late.index=0;late.route=[];late.face.started=true;
   notify(late.profile.name+' ha entrado por vuestra puerta. Viene a por vosotros.');huntSquad([late]);return;
  }
  // They named the place, so they do not sit and wait: they come together.
  const pair=state.guards.filter(o=>o.face?.duel&&hunterDue(o,state.turn.round)&&!o.engaged&&!guardDisrupted(o,state.turn.round));
  if(pair.length){if(!pair[0].face.started)notify('Un silbido, y otro que contesta. Ya saben que habéis llegado.');for(const g of pair){g.face.started=true;g.alerted=true;}huntSquad(pair);return;}
  const g=state.guards.find(o=>hunterDue(o,state.turn.round));if(!g||g.engaged||guardDisrupted(g,state.turn.round))return;
  if(!g.face.started){g.face.started=true;notify('Alguien más os busca esta noche, y no trabaja para la casa.');}
  huntSquad([g]);
 }
 // What nobody planned for tonight.
 // Nobody stops for a cigarette in a doorway, nor right next to one.
 const breakRound=()=>advanceBreaks(state,{fits:g=>![...doors.values()].some(d=>dist(g,center(d.x,d.y))<1.3),sight});
 const nightRound=()=>advanceNight(state,{exit,reach:(g,p)=>!!path(g,p)?.length,zones:((api?.level??api?.scenario)?.zones??[]).map(z=>z.kind)});
 function planRound(){
  const step=advancePlan(state),plan=state.plan;if(!step)return;
  if(step==='late')return failPlan(SWOOPS[plan.haul].late);
  if(step==='blast')return failPlan('Las cargas han saltado con vosotros dentro.');
  if(step==='leaves'){plan.leaving=true;notify(plan.name+' se marcha: va hacia la salida.');return;}
  // They open the door and nobody is there: two of them start looking.
  plan.found=true;const from=center(...missionPlan.starts[0]);
  const near=state.guards.filter(g=>g.hp>0&&!g.dog&&!g.outside&&!g.engaged).map(g=>({g,route:path(g,from)})).filter(c=>c.route?.length).sort((a,b)=>dist(a.g,from)-dist(b.g,from)).slice(0,2);
  for(const {g,route} of near){g.alerted=true;g.mode='investigate';g.lastSeen={...from};g.searchTime=Math.max(g.searchTime||0,BODY_SEARCH);g.route=route;}
  notify(plan.trail?'Han dado con vuestras huellas. Os buscan.':'Han abierto la puerta y no estáis. Os buscan.');
 }
 // The marked man on his way out. He does not stop to shoot; he can be stopped.
 function walkOut(g,index,dt){
  const plan=state.plan;if(!plan?.leaving||index!==plan.guard)return false;
  if(dist(g,exit)<.7){plan.gone=true;failPlan(plan.name+' se ha marchado. No habrá otra noche como esta.');return true;}
  if(guardDisrupted(g,state.turn.round))return true;
  if(plan.stepRound!==state.turn.round||!g.route.length){plan.stepRound=state.turn.round;g.route=wayPast(g,exit)||[];}
  // Somebody stands in the only doorway: he fights like anybody else.
  if(!g.route.length)return false;
  g.tacticalStep=null;delete g.alarmRun;delete g.fleeing;
  move(g,GUARD_TACTICS.speed*paceFactor(g)*(state.compromised?HUNT_PACE.run:HUNT_PACE.walk),dt);return true;
 }
 // Somebody with his own errand: another crew's man after the same goods, or the
 // one being followed. Neither stops to fight; both can be stopped.
 function walkOwnWay(g,index,dt){
  const plan=state.plan;if(!plan||plan.kind==='hunt'||planWalker(plan)!==index||planDone(state)||plan.kind==='tail'&&plan.arrived)return false;
  if(guardDisrupted(g,state.turn.round))return true;
  const spots=(state.security.charges??[]).filter(c=>!c.hacked),to=plan.kind==='tail'?center(...missionPlan.stops[plan.stop]):spots.map(c=>({c,way:path(g,c)})).filter(w=>w.way?.length).sort((a,b)=>a.way.length-b.way.length)[0]?.c;
  if(!to)return false;
  if(dist(g,to)<.7){
   if(plan.kind==='tail'){if(++plan.stop>=missionPlan.stops.length){plan.arrived=true;return true;}}
   else{to.hacked=true;to.lost=true;notify(joined('Los otros se han llevado lo de '+to.room+'.'));if(planShort(state)){failPlan(SWOOPS.rivals.short);return true;}}
   g.route=[];plan.stepRound=null;return true;
  }
  if(plan.stepRound!==state.turn.round||!g.route.length){plan.stepRound=state.turn.round;g.route=path(g,to)||[];}
  if(!g.route.length)return false;
  g.tacticalStep=null;delete g.alarmRun;delete g.fleeing;move(g,GUARD_TACTICS.speed*paceFactor(g)*(WALKS[plan.haul??plan.kind]??1),dt);return true;
 }
 // Followed from too far he is lost; from too near, he turns round.
 function tailRound(){
  const plan=state.plan;if(plan?.kind!=='tail'||planDone(state)||state.phase!=='active')return;
  const g=state.guards[plan.guard];if(!(g?.hp>0)||state.compromised||g.surrendered)return failPlan(plan.name+' sabe que le siguen. Esta noche no se verá con nadie.');
  const near=state.agents.filter(a=>a.hp>0&&a.hidden==null&&dist(a,g)<=TAIL_REACH&&sight(a,g));
  if(near.some(a=>dist(a,g)<=TAIL_CLOSE&&sees(g,a))){if(plan.wary)return failPlan(plan.name+' se ha girado otra vez y os ha visto. Se acabó la cita.');plan.wary=true;notify(plan.name+' se ha girado. Otra como esa y se marcha.');}
  if(near.length)plan.seen++;
  if(!plan.arrived)return;
  if(plan.seen<plan.need)return failPlan(plan.name+' ha llegado a su cita y no sabéis ni con quién. Lo habéis perdido.');
  plan.met=true;notify(plan.name+' se da la mano con '+plan.meets+'. Ya está. Fuera.');
 }
 function huntSquad(hunters){
  const alive=state.agents.filter(a=>a.hp>0&&a.hidden==null);if(!alive.length)return;
  for(const g of hunters){
   if(g.hp<=0||alive.some(a=>sees(g,a)))continue;
   const target=alive.reduce((b,a)=>dist(a,g)<dist(b,g)?a:b),p={x:target.x,y:target.y};
   g.alerted=true;g.haltWarning=false;g.engaged=false;g.mode='investigate';g.lastSeen=p;g.searchTime=Math.max(g.searchTime||0,NOISE_SEARCH);g.route=path(g,p)||[];
  }
 }
 function pressSquad(){
  const left=state.guards.filter(g=>g.hp>0),alive=state.agents.filter(a=>a.hp>0&&a.hidden==null);
  if(!state.eliminateAll||!state.compromised||!alive.length||!left.length)return;
  const reach=g=>Math.min(...alive.map(a=>dist(a,g))),idle=left.filter(g=>!alive.some(a=>sees(g,a))).sort((a,b)=>reach(a)-reach(b));
  for(const g of idle.slice(0,2)){
   const target=alive.reduce((b,a)=>dist(a,g)<dist(b,g)?a:b),p={x:target.x,y:target.y};
   g.alerted=true;g.haltWarning=false;g.engaged=false;g.mode='investigate';g.lastSeen=p;g.searchTime=Math.max(g.searchTime||0,NOISE_SEARCH);g.route=path(g,p)||[];
  }
  if(left.length<=2&&!state.lastStand){state.lastStand=true;notify('Quedan pocos: los últimos salen a por vosotros.');}
 }
 function joinFirefight(shooter,target){
  for(const o of state.guards){
   if(o===shooter||o.hp<=0||!inView(o,shooter,SIGHT.stand))continue;
   o.alerted=true;o.haltWarning=false;
   if(o.engaged)continue;
   o.engaged=true;o.mode='combat';o.route=[];o.lastSeen={x:target.x,y:target.y};o.angle=Math.atan2(target.y-o.y,target.x-o.x);
  }
 }
 // An engaged guard that sees an operative out of its weapon's reach walks
 // toward it until it has a shot; the route stops at the first tile in range.
 const guardReach=g=>guardFireRange(g)+(turnMode&&!steelOf(g)?LONG_SHOT:0);
 function closingTarget(g,candidates){
  return candidates.filter(a=>a.hp>0&&a.hidden==null&&sees(g,a)&&clearSight(g,a)).sort((x,y)=>dist(g,x)-dist(g,y))[0]??null;
 }
 function closingRoute(g,target){
  const route=path(g,{x:target.x,y:target.y})||[],range=guardReach(g)-.2;
  const stop=route.findIndex(p=>dist(p,target)<=range&&clearSight(p,target));
  return stop<0?route.slice(0,-1):route.slice(0,stop+1);
 }
 // A jam wastes the round and leaves no shot; only a reload clears it.
 function notifyShots(a,start){
  const shots=state.shots.slice(start),jam=weaponJammed(a.loadout)?a.name+': ¡arma encasquillada! Recarga para despejarla.':'';
  notify(shots.length?attackOutcomeText(a.name,shots)+(jam?' '+jam:''):jam||attackOutcomeText(a.name,shots));
 }
 function chamberRound(source){
  const slot=source.loadout.slots?.[source.loadout.activeSlot];
  // The top round leaves the magazine either way; only turn-based play rolls for jams.
  const quality=consumeRoundQuality(slot);
  const worn=gunWear(source).jam;
  // The first round of a full magazine is fed by hand: it always goes off.
  if(!turnMode||!quality&&!worn||state.reliableAmmo===true||source.loadout.magazine>=activeWeapon(source.loadout).capacity)return {quality,jammed:false};
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  const ordinal=Number.isSafeInteger(state.roundsChambered)?state.roundsChambered:0;state.roundsChambered=ordinal+1;
  if(!jamOccurs(quality,state.combatRollSeed,ordinal,worn))return {quality,jammed:false};
  spendRound(source.loadout);slot.jammed=true;state.jams=(state.jams??0)+1;
  return {quality,jammed:true};
 }
 // Their neglected guns fail too: the shot is lost and the click is heard.
 function rivalJams(guard,chance){
  if(state.reliableAmmo===true)return false;
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  const ordinal=Number.isSafeInteger(state.rivalRounds)?state.rivalRounds:0;state.rivalRounds=ordinal+1;
  if(gameShotRoll(state.combatRollSeed,ordinal,7)>=chance)return false;
  notify((guard.profile?.name??'Rival')+': ¡se le encasquilla el arma!');return true;
 }
 // No bang, no cases: a blow, and whoever is near hears the scuffle.
 function swing(source,target){
  source.angle=Math.atan2(target.y-source.y,target.x-source.x);source.haltWarning=false;source.cooldown=1.05;joinFirefight(source,target);
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  state.swings=(state.swings??0)+1;
  const steel=steelOf(source),captive=target===state.rescue,shield=captive?null:wornArmor(target),away=dist(source,target),thrown=away>STEEL_REACH,blow=resolveSteel(source,target,shield?.id??null,state.combatRollSeed,state.shotCount*31+state.swings,{distance:away,back:!captive&&behind(source,target),covered:thrown&&attackProtection(geometry,source,target).kind!=='none'}),the=/^(Machete|Bate|Cuchillo|Puño)/.test(steel.name)?'el ':'la ',name=source.profile?.name??'Un rival',before=target.hp;
  const mark=(actualDamage,downed)=>{state.blow={id:nextBlow(),blow:true,...(thrown?{thrown:true}:{}),blunt:!steel.blade,hostile:true,sourceIndex:state.guards.indexOf(source),targetIndex:state.agents.indexOf(target),from:{x:source.x,y:source.y},to:{x:target.x,y:target.y},impact:actualDamage?'actor':'none',actualDamage,downed};};
  if(thrown)source.thrown=(source.thrown??0)+1;
  emitNoise(source,MELEE.scuffle,'takedown',target);
  if(!blow.hit){mark(0,false);notify(thrown?name+' lanza un cuchillo a '+target.name+' y falla.':target.name+' esquiva '+the+steel.name.toLowerCase()+' de '+name.toLowerCase()+'.');return true;}
  target.hp=Math.max(0,before-blow.damage);mark(before-target.hp,target.hp===0);if(blow.stopped>0)damageArmor(target,Math.ceil(blow.stopped/2));if(!captive)target.record.damageTaken+=before-target.hp;
  notify(name+(thrown?' clava un cuchillo a '+target.name:' alcanza a '+target.name+(!captive&&behind(source,target)?' por la espalda':'')+' con '+the+steel.name.toLowerCase())+' · −'+(before-target.hp)+' de salud.');
  if(captive){if(target.hp===0){target.leader=null;escortRoute=null;state.phase='failed';notify('El '+target.name.toLowerCase()+' ha muerto. Rescate fallido.');}}
  else if(target.hp===0){target.route=[];target.waypoints=[];target.target=null;clearHold(target);downOperative(target);}
  return true;
 }
 function fire(source,target,hostile,reaction=false,spec=null,aimed=null,volleyRound=0){
  if(hostile&&steelOf(source))return swing(source,target);
  if(!hostile&&(weaponJammed(source.loadout)||source.loadout.magazine<=0))return false;
  const chambered=hostile?null:chamberRound(source),round=roundEffect(chambered?.quality,{suppressed:!hostile&&isSuppressor(activeWeapon(source.loadout).accessory)});
  if(chambered?.jammed){if(reaction)notify(source.name+': ¡arma encasquillada! Recarga para despejarla.');return false;}
  if(!hostile&&!spendRound(source.loadout))return false;
  if(!hostile)recordEquipmentUse(source,source.loadout.activeSlot);
  if(!hostile)blowCover(source,'disparo: el disfraz ya no sirve.');
  source.angle=Math.atan2(target.y-source.y,target.x-source.x);
  if(hostile){source.haltWarning=false;joinFirefight(source,target);}
  source.cooldown=hostile?1.05:.65;
  const wear=gunWear(source,hostile);
  if(hostile&&wear.jam&&rivalJams(source,wear.jam))return false;
  const weapon=hostile?null:activeWeapon(source.loadout),distance=dist(source,target);
  const protection=attackProtection(geometry,source,target);
  const profile=shotProfile({distance,optimal:hostile?guardFireRange(source):weaponRange(source),handling:(weapon??enemyWeaponModel(source))?.handling,recoil:(weapon??enemyWeaponModel(source))?.recoil,skill:(source.skills??source.ability)?.marksmanship,cover:protection.kind,crouched:source.crouch,round:volleyRound,scatter:isScatter(hostile?enemyWeaponModel(source):weapon),modifier:(hostile?0:reachBonus(source.loadout.weapon,distance,weaponRange(source)))-wear.hit-aimWound(source)-(hostile||reaction?0:kickOn(source))-(hostile&&reaction?WATCH.penalty:0)-(hostile?wildAim(source,distance):0)-(hostile&&turnMode&&guardPinned(source,state.turn.round)?COVER_ME.hitPenalty:0)});
  const baseDamage=Math.round((hostile?enemyGameDamage(source):weapon.damage*round.damage*(spec?.damageScale??1))*wear.damage*profile.damageMultiplier);
  if(!Number.isSafeInteger(state.combatRollSeed))state.combatRollSeed=Math.floor(Math.random()*4294967296);
  const hit=aimed?aimed.hit:gameShotRoll(state.combatRollSeed,state.shotCount,3)<profile.hitChance;
  const landed=aimed?Math.min(target.hp,aimed.damage):hit?baseDamage:0;
  // A rival's round lands somewhere too, and how badly depends on who fired it.
  const taken=hostile&&turnMode&&landed>0&&target!==state.rescue?rivalHit(source.rank,basicHitZone(gameShotRoll(state.combatRollSeed,state.shotCount,5)),gameShotRoll(state.combatRollSeed,state.shotCount,1)):null;
  const hitZone=!hostile&&turnMode&&landed>0?(aimed?.zone??basicHitZone(gameShotRoll(state.combatRollSeed??0,state.shotCount,2))):null;
  if(hitZone==='head')state.headshots=(state.headshots??0)+1;
  const critical=taken?taken.critical:aimed?aimed.critical===true:hitZone!==null&&basicCritical(hitZone,gameShotRoll(state.combatRollSeed,state.shotCount,1),characterOf(source.loadout.weapon).luck);
  const rawDamage=critical&&!aimed?Math.round(landed*CRITICAL.basic):landed;
  // An aimed quote already counts the armor.
  const armor=!hostile&&!aimed&&rawDamage>0&&(hitZone===null||hitZone==='torso')?armorOf(target):null;
  // The squad's own armor works the same way against the rival's rounds, and wears out.
  const shield=hostile&&rawDamage>0?wornArmor(target):null,covered=!!shield&&(taken?.zone??basicHitZone(gameShotRoll(state.combatRollSeed,state.shotCount,5)))==='torso';
  const dealt=armor?armoredDamage(rawDamage,armor,weapon.caliber,chambered?.quality):covered?armoredDamage(rawDamage,shield,enemyWeaponModel(source)?.caliber??'9 × 19 mm',source.inventory?.roundsQuality):rawDamage;
  const damage=taken?.critical?sparedDamage(target,dealt):dealt;
  if(covered&&dealt<rawDamage){damageArmor(target,rawDamage-dealt);notify(target.name+': '+armorTag(target)+' · frena '+(rawDamage-dealt)+' de daño.');}
  if(armor&&damage<rawDamage)target.armorAbsorbed=(target.armorAbsorbed??0)+rawDamage-damage;
  const before=target.hp??100;target.hp=Math.max(0,before-damage);if(!hostile&&before>target.hp)delete target.watch;
  const actual=before-target.hp,isCivilian=hostile&&target===state.rescue;if(hostile){if(!isCivilian)target.record.damageTaken+=actual;}else{source.record.shots++;source.record.damageDealt+=actual;if(before>0&&target.hp===0)source.record.neutralizations++;}
  if(!hostile&&before>0&&target.hp===0&&dies({zone:hitZone,over:damage-before,critical},state.combatRollSeed,state.shotCount))target.dead=true;
  const struck=taken?.zone??hitZone;if(struck&&actual>0&&target.hp>0){const was=limbWords(target).join(),limbs=limbsAfter(target.limbs,struck,critical);if(limbs)target.limbs=limbs;const now=limbWords(target);if(hostile&&now.join()!==was)notify(target.name+': '+now.join(' · ').toLowerCase()+'.');}
  const disrupted=!hostile&&turnMode&&actual>0&&(reaction||critical||knocksDown(isScatter(weapon),distance)||gameShotRoll(state.combatRollSeed,state.shotCount,13)<characterOf(source.loadout.weapon).topple)&&applyGuardDisruption(target,effectRound(target));
  const from={x:source.x,y:source.y},distanceToTarget=dist(source,target);
  // A missed shot follows a different ray, rather than passing through the
  // target's centre and merely pretending not to cause damage.
  const offset=hit?0:Math.max(.5,distanceToTarget*.1)*(gameShotRoll(state.combatRollSeed,state.shotCount,4)<50?-1:1);
  const aim=distanceToTarget?{x:target.x-(target.y-source.y)/distanceToTarget*offset,y:target.y+(target.x-source.x)/distanceToTarget*offset}:{x:target.x,y:target.y};
  const impact=resolveShotImpact(geometry,from,aim,{hit,range:Math.hypot(aim.x-from.x,aim.y-from.y)+Math.max(w,h)});
  state.shots.push({id:state.shotCount+1,sourceIndex:(hostile?state.guards:state.agents).indexOf(source),targetIndex:(hostile?state.agents:state.guards).indexOf(target),...(isCivilian?{targetKind:'rescue'}:{}),from,to:impact.point,impact:impact.kind,actualDamage:before-target.hp,downed:before>0&&target.hp===0,...(!hostile&&before>0&&target.dead?{killed:true}:{}),hostile,weaponCategory:hostile?null:activeWeapon(source.loadout).category,time:state.time,...(turnMode?{cover:protection.kind,damage,reaction}:{}) ,...(!hostile&&turnMode?{hitZone,critical,aimed:!!aimed,...(armor&&damage<rawDamage?{absorbed:rawDamage-damage}:{}),...(disrupted?{disrupted:true}:{})}: {}),...(taken?{hitZone:taken.zone,critical}:{})});
  state.shotCount++;if(!hostile){recordCasing(state,source);state.playerShots++;}
  emitNoise(from,shotNoise(state.shots.at(-1))*(hostile?1:gunNoise(activeWeapon(source.loadout))*round.noise),hostile?'hostile':'shot',target);
  if(hostile||round.noise*gunNoise(activeWeapon(source.loadout))>=.6)ringPolice('Los disparos se oyen en la calle');
  if(!hostile){state.compromised=true;target.engaged=true;target.mode=target.hp===0?"down":"combat";target.lastSeen={x:source.x,y:source.y};target.route=[];if(target.hp===0){target.discovered=true;target.shotDown=true;state.neutralized++;notify(target.dead?"Vigilante muerto.":"Vigilante herido, fuera de combate.");}}
  else if(isCivilian){if(target.hp===0){target.leader=null;escortRoute=null;state.phase='failed';notify('El '+target.name.toLowerCase()+' ha muerto. Rescate fallido.');}else if(actual>0)notify(target.name+': herido. Salud '+target.hp+'/100.');}
  else if(target.hp===0){target.route=[];target.waypoints=[];target.target=null;clearHold(target);downOperative(target);}
 }
 // Dogs pursue a visible or smelled operative and can be shut behind a door.
 const dogRoute=(g,to)=>path(g,to,(x,y)=>{const d=doorAt(x,y);return !!d&&!d.open;})||[];
 function stepDog(g,dt){
  const target=state.agents.filter(a=>dogSees(g,a,{sight,clearSight})).sort((a,b)=>dist(g,a)-dist(g,b))[0];
  if(target){
   if(!g.barking){g.barking=true;g.engaged=true;g.alerted=true;state.compromised=true;state.alert=1;state.warningEvents++;blowCover(target,'el perro te ha localizado.');notify('¡El perro de vigilancia ha dado la voz de alarma!');emitNoise(g,DOG.barkRadius,'hostile',g);}
   if(!g.lastSeen||dist(g.lastSeen,target)>.4)g.route=[];
   g.mode='combat';g.lastSeen={x:target.x,y:target.y};g.angle=Math.atan2(target.y-g.y,target.x-g.x);
   if(dist(g,target)<=DOG.reach&&clearSight(g,target)){g.route=[];if(g.cooldown===0){fire(g,target,true);if(turnMode)g.cooldown=ENEMY_SECONDS+1;}return;}
   if(!g.route.length){const route=dogRoute(g,target),stop=route.findIndex(p=>dist(p,target)<=DOG.reach&&clearSight(p,target));g.route=stop<0?route.slice(0,-1):route.slice(0,stop+1);}
   move(g,DOG.chasePace*legPace(g),dt);return;
  }
  if(g.lastSeen&&(g.engaged||g.mode==='investigate')){
   g.mode='investigate';if(!g.route.length)g.route=dogRoute(g,g.lastSeen);
   if(dist(g,g.lastSeen)<.4||g.route.length===0||g.route.length===1&&dist(g,g.route[0])<.1){g.lastSeen=null;g.engaged=false;g.barking=false;g.mode='patrol';g.route=[];}
   else{move(g,DOG.chasePace*legPace(g),dt);return;}
  }
  if(!g.route.length){g.route=dogRoute(g,center(...g.points[g.index]));g.index=(g.index+1)%g.points.length;}
  move(g,DOG.patrolPace*legPace(g),dt);
 }
 function expireExtraction(){if(state.phase==='active'&&extractionRemaining(state)===0){state.phase='failed';state.extractionExpired=true;notify('Ventana de extracción agotada. Operación fallida.');return true;}return false;}
 function tick(dt){if(state.paused||state.phase!=="active"||(turnMode&&state.turn.stage==="player"))return;dt=Math.max(0,Math.min(dt,.1));state.time+=dt;if(!turnMode&&expireExtraction())return;if(!turnMode){for(const a of state.agents)if(a.downed&&state.phase==='active'&&(a.bleed-=dt)<=0)bleedOut(a);if(state.smokes.length){for(const c of state.smokes)c.left-=dt;state.smokes=state.smokes.filter(c=>c.left>0);}state.radio.next-=dt;if(state.radio.next<=0){state.radio.next+=RADIO.seconds;radioCheck();}}opening.clear();state.shots=state.shots.filter(s=>state.time-s.time<.28);state.noises=state.noises.filter(n=>state.time-n.time<NOISE_VISIBLE);const playerPhase=!turnMode||state.turn.stage==="action",enemyPhase=!turnMode||state.turn.stage==="enemy",upkeep=enemyPhase&&(!turnMode||!state.turn.order||!!state.turn.order[state.turn.slot]?.env);for(const p of [...state.agents,...state.guards])p.cooldown=Math.max(0,(p.cooldown||0)-dt);
  if(playerPhase){
  progressHacks(dt);
  tread(state,openAir);
  for(const a of state.agents)if(a.hidden!=null&&(a.route.length||a.hack||a.target!=null||a.hp<=0))unhide(a);
  const strides=state.agents.map(a=>a.stride||0);
  for(const a of state.agents){move(a,a.dragging!=null||a.carrying!=null?MOVE_SPEED.drag:state.rescue?.leader===state.agents.indexOf(a)?MOVE_SPEED.sneak*rescueSpeedFactor(state.rescue):a.crouch?MOVE_SPEED.sneak:a.gait==='walk'?MOVE_SPEED.walk:MOVE_SPEED.run,dt);trailBody(a);trailTeammate(a);const step=Math.floor((a.stride||0)/NOISE_STRIDE);if(step>(a.noiseStep||0)){a.noiseStep=step;if(!a.crouch&&a.hp>0)emitNoise(a,a.gait==='walk'?NOISE.walk:NOISE.step,'step');}while(a.waypoints.length&&(dist(a,a.waypoints[0])<.08||!a.route.some(p=>dist(p,a.waypoints[0])<.001)))a.waypoints.shift();}
  watchersReact(strides);if(state.phase!=='active')return;
  if(state.rescue)followRescueTarget(state.rescue,state.agents,MOVE_SPEED.sneak*rescueSpeedFactor(state.rescue)*dt,geometry.clearWalk,findRescuePath);
  for(const a of state.agents){if(a.target===null||a.hp===0)continue;if(a.loadout.magazine<=0){a.target=null;notify(a.name+': cargador vacío.');continue;}const g=state.guards[a.target];if(!g||g.hp===0){a.target=null;continue;}if(clearSight(a,g)&&a.cooldown===0){const before=state.shotCount;fire(a,g,false);if(state.shotCount>before&&Number.isInteger(a.targetRounds)&&--a.targetRounds<=0)a.target=null;}}
  for(const a of state.agents){if(a.target!==null&&state.guards[a.target]?.hp===0)a.target=null;}
  }
  if(enemyPhase)reactOverwatch();
  if(enemyPhase)for(const [guardIndex,g] of state.guards.entries()){
   if(turnMode&&!guardActs(state.turn,guardIndex))continue;
   // A repair advances only on consecutive enemy updates at the assigned device.
   const previousRepair=g.breakerRepair;delete g.breakerRepair;
   if(g.hp===0)continue;
   if(g.outside){g.route=[];g.engaged=false;g.mode='patrol';continue;}
   if(g.dog){stepDog(g,dt);continue;}
   if(dozes(g)&&!state.agents.some(a=>sees(g,a))){g.route=[];continue;}
   if(g.closeDoor){const d=doors.get(g.closeDoor),c=d&&center(d.x,d.y);
    if(!d||!d.open||g.mode==='combat')g.closeDoor=null;
    else if(g.mode==='patrol'&&dist(g,c)>.95&&dist(g,c)<=1.8&&![...state.agents,...state.guards,...(state.civilians??[])].some(o=>o.hp>0&&dist(o,c)<.82)&&!(state.rescue&&dist(state.rescue,c)<.82)){d.open=false;d.progress=0;d.openedBy=null;d.noticed=false;state.doorEvents++;g.closeDoor=null;notify('Un vigilante cierra la puerta.');}}
   if(walkOut(g,guardIndex,dt)||walkOwnWay(g,guardIndex,dt)){if(state.phase!=='active')return;continue;}
   if(turnMode&&(runForHelp(g,dt)||runForAlarm(g,dt)))continue;
   if(turnMode&&g.tacticalStep){
    if(g.route.length){move(g,(GUARD_TACTICS.speed)*paceFactor(g)*(g.tacticalStep==='charge'?1.5:g.tacticalStep==='flank'?FLANK.pace:g.tacticalStep==='dive'?DIVE.pace:g.tacticalStep==='back'?BACK.pace:g.tacticalStep==='stalk'?STALK.pace:1),dt);if(g.route.length)continue;}
    g.tacticalStep=null;
   }
   if(turnMode&&stalk(g,dt))continue;
   // One moves while the other keeps the place in his sights, turn and turn about.
   if(turnMode&&g.mode==='investigate'&&g.lastSeen&&coversMate(g,state.guards,state.turn.round)&&!guardDisrupted(g,state.turn.round)&&!guardPinned(g,state.turn.round)&&!state.agents.some(a=>a.hp>0&&sees(g,a))&&(g.watch||startWatch(g,cornerOf(g,path(g,g.lastSeen),clearSight)??g.lastSeen,state.turn.round,state.agents.some(a=>a.hp>0&&clearSight(a,g)))))continue;
   if(turnMode&&g.backed!=null&&state.turn.round-g.backed<=BACK.holds&&!state.agents.some(a=>a.hp>0&&sees(g,a))){if(g.lastSeen&&!g.watch&&!startWatch(g,cornerOf(g,path(g,g.lastSeen),clearSight)??g.lastSeen,state.turn.round,g.backedSeen===true))g.angle=Math.atan2(g.lastSeen.y-g.y,g.lastSeen.x-g.x);continue;}
   if(g.engaged){const candidates=state.rescue?.released&&state.rescue.hp>0?[...state.agents,state.rescue]:state.agents;const target=chooseGuardTarget({...geometry,sight:clearSight},g,candidates,{range:guardReach(g),turnBased:turnMode,escort:state.rescue});if(target){g.mode="combat";g.route=[];g.lastSeen={x:target.x,y:target.y};
    if(turnMode&&g.tacticalRound!==state.turn.round&&g.cooldown===0){
     g.tacticalRound=state.turn.round;
     const shaken=guardShaken(g,state.guards,o=>inView(g,o,BODY_SIGHT)&&clearSight(g,o));
     if(breakDown(g,target,shaken,dt))continue;
     if(freezes(g,state.guards.indexOf(g),state.turn.round,{shaken})){
      g.froze=state.turn.round;g.moraleHesitationRound=state.turn.round;g.cooldown=ENEMY_SECONDS+1;
      if(state.agents.some(a=>a.hp>0&&clearSight(a,g)))notify((g.profile?.name??'Un rival')+' novato se bloquea: no dispara.');
      continue;
     }
     if(callOut(g,target)||pullBack(g,dt))continue;
     if(steelOf(g)){g.angle=Math.atan2(target.y-g.y,target.x-g.x);fire(g,target,true);g.cooldown=ENEMY_SECONDS+1;if(state.phase==='failed')return;continue;}
     if(coordinatesGang(encounterTier)&&!shaken&&!guardDisrupted(g,state.turn.round)&&!guardPinned(g,state.turn.round)&&gangCoveringFire(g,target,state.guards,{sight:clearSight,covered:(m,a)=>attackProtection(geometry,a,m).kind==='partial'})){
      g.supportRound=state.turn.round;if(state.agents.some(a=>a.hp>0&&clearSight(a,g)))notify((g.profile?.name??'Rival')+' mantiene el fuego mientras se acercan los de armas blancas.');
      fire(g,target,true);g.cooldown=ENEMY_SECONDS+1;if(state.phase==='failed')return;continue;
     }
     const blocked=p=>[...candidates,...state.guards].some(o=>o!==g&&o.hp>0&&dist(o,p)<.6);
     const flank=!g.face?.duel&&mayFlank(g,state.turn.round)&&!shaken&&!guardDisrupted(g,state.turn.round)&&g.hp>FLANK.hp?flankRoute({...geometry,sight:clearSight},g,target,p=>path(g,p),{range:guardReach(g),occupied:blocked}):null;
     if(flank){
      const again=g.flank&&state.turn.round-g.flank.round===1;
      if(!again&&state.agents.some(a=>a.hp>0&&clearSight(a,g)))notify((g.profile?.name??'Un rival')+' no dispara: os está buscando el costado.');
      g.flank={round:state.turn.round,walks:again?g.flank.walks+1:1,done:flank.done};g.tacticalStep='flank';g.route=flank.route;g.cooldown=ENEMY_SECONDS+1;
      move(g,GUARD_TACTICS.speed*paceFactor(g)*FLANK.pace,dt);continue;
     }
     const dive=!g.face?.duel&&mayDive(g,state.turn.round)&&!guardDisrupted(g,state.turn.round)?diveRoute({...geometry,sight:clearSight},g,target,p=>path(g,p),{range:guardReach(g),occupied:blocked}):null;
     if(dive){
      g.dive=state.turn.round;g.diving=!dive.done;g.tacticalStep='dive';g.route=dive.route;
      move(g,GUARD_TACTICS.speed*paceFactor(g)*DIVE.pace,dt);continue;
     }
     if(!shaken&&!guardDisrupted(g,state.turn.round)&&!guardPinned(g,state.turn.round)&&holdsFire({...geometry,sight:clearSight},g,target,state.guards,state.turn.round,guardReach(g))&&startWatch(g,target,state.turn.round,state.agents.some(a=>a.hp>0&&clearSight(a,g)))){
      g.cooldown=ENEMY_SECONDS+1;if(state.agents.some(a=>a.hp>0&&clearSight(a,g)))notify((g.profile?.name??'Un rival')+' no dispara: espera a que os mováis.');continue;
     }
     const step=guardDisrupted(g,state.turn.round)?null:chooseGuardStep({...geometry,sight:clearSight},g,target,{range:guardReach(g),knownThreats:state.agents.filter(a=>sees(g,a)),shaken,maxStep:Math.min(GUARD_TACTICS.maxStep,Math.max(0,(state.turn.remaining-dt)*GUARD_TACTICS.speed*paceFactor(g))),occupied:p=>[...candidates,...state.guards].some(o=>o!==g&&o.hp>0&&dist(o,p)<.6)});
     const rush=charges(g)&&!guardDisrupted(g,state.turn.round)?chargeRoute(g,target,path(g,{x:target.x,y:target.y}),{occupied:p=>[...candidates,...state.guards].some(o=>o!==g&&o.hp>0&&dist(o,p)<.6)}):null;
     if(rush){g.tacticalStep='charge';g.route=rush;move(g,(GUARD_TACTICS.speed)*paceFactor(g)*1.5,dt);continue;}
     if(step){g.tacticalStep=step.kind;g.route=[{x:step.x,y:step.y}];move(g,(GUARD_TACTICS.speed)*paceFactor(g),dt);continue;}
     if(consumePatrolHesitation(g,state.turn.round,{shaken,disrupted:guardDisrupted(g,state.turn.round)})){g.cooldown=ENEMY_SECONDS+1;continue;}
    }
    g.angle=Math.atan2(target.y-g.y,target.x-g.x);if(g.cooldown===0){fire(g,target,true);if(turnMode)g.cooldown=ENEMY_SECONDS+1;}if(state.phase==="failed")return;continue;}
    // In sight but beyond its weapon: close in rather than let go.
    const far=closingTarget(g,candidates);if(far){g.mode="combat";g.lastSeen={x:far.x,y:far.y};if(turnMode&&breakDown(g,far,guardShaken(g,state.guards,o=>inView(g,o,BODY_SIGHT)&&clearSight(g,o)),dt))continue;g.angle=Math.atan2(far.y-g.y,far.x-g.x);if(!g.route.length)g.route=closingRoute(g,far);move(g,(GUARD_TACTICS.speed)*paceFactor(g)*(steelOf(g)?2.1:1),dt);
     // Out of time to get closer: a long shot at whoever is in plain sight.
     if(turnMode&&!steelOf(g)&&g.cooldown===0&&state.turn.remaining<=.25&&clearSight(g,far)){g.angle=Math.atan2(far.y-g.y,far.x-g.x);g.route=[];fire(g,far,true);g.cooldown=ENEMY_SECONDS+1;if(state.phase==='failed')return;}
     continue;}
    g.engaged=false;g.haltWarning=false;g.mode="suspect";}
   // A guard that spots a downed colleague registers it even if it also sees an
   // operative (e.g. one dragging the body); with a live alarm panel it raises the
   // general alarm. Without an operative in view it then searches the spot.
   if(!g.alerted&&state.guards.some(o=>o!==g&&o.hp===0&&o.shotDown&&!o.stashed&&inView(g,o,BODY_SIGHT)))g.alerted=true;
   const body=state.guards.find(o=>o!==g&&o.hp===0&&!o.discovered&&!o.stashed&&inView(g,o,BODY_SIGHT));
   if(body){
    body.discovered=true;state.bodiesFound++;
    notify("Un vigilante ha encontrado a un compañero abatido.");
    if(!state.lockdown&&state.security.alarms.some(p=>!p.hacked))triggerLockdown(body);
   }
   const held=state.civilians?.find(c=>c.mode==='subdued'&&!c.discovered&&inView(g,c,BODY_SIGHT)&&clearSight(g,c));
   if(held){
    held.discovered=true;state.warningEvents++;notify('Un vigilante encuentra a un civil reducido.');
    if(!state.lockdown&&state.security.alarms.some(p=>!p.hacked))triggerLockdown(held);
   }
   const target=state.agents.filter(a=>sees(g,a)).sort((a,b)=>dist(g,a)-dist(g,b))[0];
   if(body&&!target){g.why='body';g.mode="investigate";g.searchTime=BODY_SEARCH;g.lastSeen={x:body.x,y:body.y};g.route=path(g,g.lastSeen)||[];continue;}
   // Visible physical camera damage is evidence, unlike a silent hack,
   // temporary interference or a local loss of power. Do not divert busy guards.
   if(!body&&!target&&g.mode==='patrol'){
    for(const camera of state.security.sensors){
     if(!camera.destroyed||camera.damageNoticed||!inView(g,camera,BODY_SIGHT)||!clearSight(g,camera))continue;
     const route=path(g,camera);if(!route?.length)continue;
     camera.damageNoticed=true;state.warningEvents++;
     g.mode='investigate';g.searchTime=BODY_SEARCH;g.lastSeen={x:camera.x,y:camera.y};g.route=route;g.checked=null;
     g.why='camera';notify('Un vigilante descubre una cámara destruida y va a revisar la zona.');
     break;
    }
    if(g.mode==='investigate')continue;
   }
   // A patrolling guard that sees a fresh smoke cloud walks over to check it
   // (one guard per cloud); inside the cloud it is as blind as anyone.
   const cloud=!body&&!target&&g.mode==="patrol"?state.smokes.find(c=>!c.noticed&&inView(g,c,SIGHT.stand+c.r)):null;
   // A door an operative left open catches a patrolling guard's eye: it walks
   // over, looks around and closes it on the way out.
   const ajar=!body&&!target&&!cloud&&g.mode==="patrol"?[...doors.values()].find(d=>d.open&&d.openedBy==='op'&&!d.noticed&&inView(g,center(d.x,d.y),BODY_SIGHT)):null;
   if(ajar){ajar.noticed=true;g.closeDoor=key(ajar.x,ajar.y);g.mode="investigate";g.searchTime=NOISE_SEARCH;g.lastSeen=center(ajar.x,ajar.y);g.route=path(g,g.lastSeen)||[];notify("Un vigilante ve una puerta abierta y va a revisarla.");g.why='door';continue;}
   // Somebody has been through the drawers. All that lies together is one find,
   // and a forced safe leaves no doubt about who came.
   const mess=!body&&!target&&!cloud&&g.mode==='patrol'&&!g.dog&&!g.dozing?(state.drawers??[]).find(d=>d.open&&d.front&&!d.noticed&&inView(g,d.front,BODY_SIGHT)&&clearSight(g,d.front)):null;
   if(mess){
    for(const d of state.drawers)if(d.open&&dist(d,mess)<=SAME_MESS)d.noticed=true;
    const forced=!!drawerPiece(mess).noise;if(forced)g.alerted=true;state.warningEvents++;g.why=forced?'safe':'drawer';
    g.mode='investigate';g.searchTime=NOISE_SEARCH;g.lastSeen={...mess.front};g.route=path(g,g.lastSeen)||[];g.checked=null;
    notify(forced?'Un vigilante ve la caja fuerte forzada.':'Un vigilante ve que han registrado '+drawerPiece(mess).name+'.');continue;
   }
   if(cloud){cloud.noticed=true;g.mode="investigate";g.searchTime=NOISE_SEARCH;g.lastSeen={x:cloud.x,y:cloud.y};g.route=path(g,g.lastSeen)||[];notify("Un vigilante ve humo y se acerca a revisar.");g.why='smoke';continue;}
   if(target){
    if(g.mode!=="suspect"){state.warningEvents++;g.route=[];}
    g.mode="suspect";g.lastSeen={x:target.x,y:target.y};g.searchTime=0;
    g.angle=Math.atan2(target.y-g.y,target.x-g.x);
    continue;
   }
   if(g.mode==="suspect"){
    g.mode="investigate";g.searchTime=2.8;
    g.route=path(g,g.lastSeen)||[];
   }
   if(g.mode==="investigate"){
    // Technical work requires a continuous inspection at the assigned breaker.
    const breaker=state.security.breakers.find(b=>b.hacked&&g.lastSeen&&dist(g.lastSeen,b)<.01&&dist(b,g)<=1.4&&sight(g,b));
    if(breaker){
     const duration=g.profile?.id==='specialist'?.8:2;
     const seconds=(previousRepair?.id===breaker.id?previousRepair.seconds:0)+dt;
     if(seconds+1e-8<duration){g.breakerRepair={id:breaker.id,seconds};continue;}
     breaker.hacked=false;notify('Un vigilante restablece la luz.');
    }
    if(cabinetCheck(g)&&g.mode!=="investigate")continue;
    // Search time is time spent inspecting the location, not travel time.
    if(g.route.length){move(g,(1.55)*paceFactor(g),dt);continue;}
    g.searchTime-=dt;
    if(g.searchTime>0){g.angle+=dt*1.8;continue;}
    g.mode="patrol";g.route=[];g.lastSeen=null;g.checked=null;delete g.why;
   }
   if(turnMode&&onBreak(g)){g.route=[];const mate=state.guards[g.break.with];if(mate)g.angle=Math.atan2(mate.y-g.y,mate.x-g.x);continue;}
   if(!g.route.length){g.route=path(g,center(...g.points[g.index]))||[];g.index=(g.index+1)%g.points.length;}
   move(g,(state.lockdown?LOCKDOWN.patrolSpeed:1.15)*paceFactor(g),dt);
  }
   if(upkeep&&turnMode&&state.civilians)stepCivilians(state,dt,{move,path,center,dist,notify,
   watches:(c,p)=>clearSight(c,p),threatFor:civilianThreat,refuges:()=>[...state.guards.flatMap(g=>g.outside?[]:g.points??[]),...state.civilians.flatMap(c=>c.points)],
   raiseAlarm:c=>{notify(c.profile.name+' pulsa la alarma.');ringPolice(c.profile.name+' ha llamado');if(!state.lockdown)triggerLockdown(c.threat);},
   warnGuard:(g,c)=>{g.alerted=true;state.warningEvents++;if(!g.engaged){g.mode='investigate';g.searchTime=BODY_SEARCH;g.lastSeen={...c.threat};g.route=path(g,g.lastSeen)||[];}notify(c.profile.name+' avisa a un vigilante, que va a mirar.');}});
 for(const door of doors.values()){if(!door.open){const op=opening.get(door);door.progress=op?Math.min(doorTime,door.progress+dt*op.rate):0;if(door.progress>=doorTime){door.open=true;door.progress=0;state.doorEvents++;door.openedBy=op.agent?'op':'guard';door.noticed=false;if(op.agent){op.agent.record.doors++;emitNoise({x:door.x+.5,y:door.y+.5},NOISE.door,'door');}}}}
  if(enemyPhase)reactOverwatch();
  const sensed=upkeep?sensorContacts():new Set();
  if(upkeep)for(const a of state.agents){const detected=sensed.has(a)||state.guards.some(g=>sees(g,a));if(a.hp>0&&a.hidden==null&&state.guards.some(g=>g.hp>0&&g.alerted&&sees(g,a)))a.exposure=1;a.exposure=Math.max(0,Math.min(1,a.exposure+dt*(detected?(a.crouch?.42:.8)*Math.max(...state.guards.filter(g=>sees(g,a)).map(reflexFactor),sensed.has(a)?1:0)*detectionFactor(a.skills)*armorExposure(a)*alertDifficultyFactor(state.difficulty)*(state.lockdown?LOCKDOWN.detection:1):-.55)));if(a.exposure>=1){state.alert=1;blowCover(a,'disfraz descubierto.');const openWar=state.eliminateAll===true&&state.compromised;if(!state.compromised){state.compromised=true;notify("Alarma: contacto hostil. Aún puedes completar la misión.");if(state.security.alarms.some(p=>!p.hacked)&&(sensed.has(a)||!turnMode||!state.guards.some(g=>g.profile?.id==='private-guard')))triggerLockdown(a);}for(const g of state.guards.filter(g=>sees(g,a))){if(!g.dog&&!g.engaged&&!openWar&&mustHalt(g)){g.halted=true;g.haltWarning=true;g.cooldown=Math.max(g.cooldown||0,ENEMY_SECONDS+1);notify(state.eliminateAll?COMBAT_HALT_NOTICE:HALT_NOTICE);}g.engaged=true;g.mode="combat";g.lastSeen={x:a.x,y:a.y};}}}
  state.alert=Math.max(state.alert,...state.agents.map(a=>a.exposure));
  if(playerPhase&&intelAvailable(state)&&state.agents.some(a=>a.hp>0&&dist(a,state.intel)<.48&&clearTravel(a,state.intel))){state.intel.collected=true;state.intelSalvageRecovered=true;const triggeredPower=startPowerEventOnIntel(state);notify("Inteligencia "+(api?.level?.requiresIntel?"requerida":"secundaria")+" recuperada."+(objectiveSalvage('intel',state).length?" Equipo: "+salvageDisplayLabel(objectiveSalvage('intel',state))+".":"")+" Asegúral"+(objectiveSalvage('intel',state).length?"o":"a")+" con la extracción."+(triggeredPower?" "+powerEventNotice(state):""));}
  if(panicPlan(state)&&!state.plan.leaving)notify(state.plan.name+' ha oído el jaleo: se marcha ya.');
  if(!state.rescueOnly&&!state.plan&&state.carrier===null&&siegeDone(state)){const i=state.agents.findIndex(a=>a.hp>0&&dist(a,objective)<.48);if(i>=0)takeObjective(i);}
  checkRaid();checkSiege();
  if(state.eliminateAll&&!state.zoneCleared&&state.guards.every(g=>g.hp<=0)){state.zoneCleared=true;notify('Zona despejada. Volved al punto de recogida.');}
  if((state.plan?planDone(state)&&planDelivered(state,exit)&&state.agents.every(a=>a.hp>0&&!a.downed):state.eliminateAll?state.zoneCleared===true:state.rescueOnly?state.agents.every(a=>a.hp>0&&!a.downed):state.carrier!==null&&(!api?.level?.requiresIntel||state.intel?.collected===true))&&state.agents.every(a=>dist(a,exit)<1.6)&&rescueAtExit(state.rescue,state.agents,exit)){state.phase="won";if(state.rescue)state.rescue.extracted=true;notify(state.compromised?"Operación completada bajo alarma.":"Operación completada sin alarma.");}
  if(turnMode&&state.phase==='active'){
   state.turn.remaining=Math.max(0,state.turn.remaining-dt);
   if(state.turn.stage==='action'&&!state.agents.some(a=>a.route.length)&&state.turn.remaining<=1e-8){state.turn.stage='player';resolveStrikes();}
   if(state.turn.stage==='enemy'&&state.turn.remaining<=1e-8&&!(state.turn.order&&beginBlock(state.turn.slot+1))){makeRoom();state.turn.stage='player';state.turn.round++;pressSquad();breakRound();followTracks(state,{sight,path});raidRound();siegeRound();policeRound();planRound();captiveRound();tailRound();if(state.phase!=='active')return;hunterRound();heldRound();helpUpRound();for(const camera of state.security.sensors)if(camera.jamRounds>0)camera.jamRounds--;if(expireExtraction())return;for(const g of state.guards){expireGuardDisruption(g,state.turn.round);if(g.tacticalStep){g.route=[];g.tacticalStep=null;}}bleedRound();const order=initiativeOrder(state.agents,state.guards);if(order){state.turn.order=order;state.turn.slot=0;for(const a of state.agents)a.ap=0;}else{delete state.turn.order;delete state.turn.slot;for(const a of state.agents){a.ap=freshPoints(a);a.overwatch=false;}}const wounded=state.agents.filter(a=>woundApPenalty(a)).map(a=>a.name);notify('Turno '+state.turn.round+(order?': se actúa por velocidad.':': AP restaurados.')+(wounded.length?' Heridas graves (-1 AP): '+wounded.join(', ')+'.':''));if(--state.radio.next<=0){state.radio.next=RADIO.rounds;radioCheck();}const intelNotice=intelWindowNotice(state);if(intelNotice)notify(intelNotice);const powerNotice=powerEventNotice(state);if(powerNotice&&!state.night?.some(e=>e.id==='blackout'&&e.began===state.turn.round))notify(powerNotice);for(const line of nightRound())notify(line);for(const c of state.smokes)c.left--;state.smokes=state.smokes.filter(c=>c.left>0);for(const a of state.agents)if(a.downed&&state.phase==='active'&&--a.bleed<=0)bleedOut(a);if(order&&state.phase==='active')beginBlock(0);else if(state.phase==='active')tellNews();}
  }
 }
 function abortMission(){
  if(state.phase!=='active')return false;
  state.aborted=true;state.phase='failed';state.paused=true;undoStack=[];
  notify('Retirada ordenada. Operación abandonada.');
  return true;
 }
  api={builtins,previewListen,listen,heardMarks,takeFinds:()=>finds.splice(0),guardReach,watchCrossed:(a,route,known)=>!turnMode?[]:watchedRoute(a,route,known.filter(g=>!guardDisrupted(g,state.turn.round)&&!guardPinned(g,state.turn.round)),{reach:guardReach,sight:clearSight,sees:(g,p)=>watchSees(g,{...a,x:p.x,y:p.y})}),aimCosts:a=>({kick:kickOn(a),wear:gunWear(a).hit}),openAt:(x,y)=>openAir(center(x,y)),previewHush,hush,inFog:(a,b)=>fogEyes(state,openAir,a,b)<1,previewRummage,rummage,previewCasingCleanup,collectCasings,previewAsk,ask,previewKnockout,knockout,previewFinish,finish,previewCivilianOrder,orderCivilian,runner:()=>{const g=turnMode?state.guards.find(o=>o.hp>0&&Number.isInteger(o.fleeing)):null;return g?{guard:g,to:state.guards[g.fleeing]}:null;},initiative:()=>initiativeLine(state.turn),previewStrike,strike,previewBrawl,brawl,alarmRunner,previewIntimidate,intimidate,abortMission,previewUndo,undo,previewRescue,escortRescue,previewRescueTreatment,treatRescue,previewCarry,carry,previewRevive,revive,previewVent,crawl,previewDisguise,disguise,previewSmoke,throwSmoke,smokeBlocks,currentWatch,previewSearch,searchBody,previewLootAccessory,useLootAccessory,previewLootWeapon,useLootWeapon,previewRestoreStowed,restoreStowed,previewDiscardLoot,discardLoot,previewTransferLoot,transferLoot,previewContainerMove,moveContainerItem,snapshot,restore:snap=>{undoStack=[];return restore(snap);},previewHide,hide,lightAt,cameraPowered,guardFlashlight,detectRange,state,geometry,previewHack,hack,previewCameraShot,shootCamera,previewCameraJam,jamCamera,previewTakedown,takedown,previewLure,throwLure,previewDrag,drag,order,tick,path,sight,sees,objective,exit,cell,w,h,selection,select,toggleCrouch,toggleGait,stop,doorAt,doors,opaque,canReachDoor,interactDoor,doorTime,attack,clearTravel,smoothRoute,hold,release,endTurn,movementWindow,canOrderMove,previewMove,reachableSamples,previewFindCover,findCover,previewCoverAt,takeCover,previewCoverMe,coverMe,previewSubdue,subdue,previewFrisk,frisk,previewAttack,previewAimedAttack,aimedAttack,previewDestinationProtection,toggleOverwatch,previewReload,reload,previewEquip,equip,previewMedkit,useMedkit,canConfigureArmory,armoryEquip,armoryAccessory,sealDeployment};
 return api;
}
