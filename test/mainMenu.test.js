import test from 'node:test';
import assert from 'node:assert/strict';
import {keepPlaying,forgetPlaying,PLAYING_KEY,AWAY_AFTER,mountMainMenu,mainMenuSummary,shouldShowMainMenu,markMainMenuSeen,skipMainMenuOnce,freshStartPending,MENU_SEEN_KEY,FRESH_START_KEY,FRESH_START_TTL} from '../src/mainMenu.js';
import {ECONOMY_KEY,STARTING_CREDITS,quoteStoredCompanyHire,signStoredCompanyHire} from '../src/economy.js';
const store=(entries={})=>{const m=new Map(Object.entries(entries));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),map:m};};
test('a brand-new squad has no progress; a played one summarises funds, renown and operations',()=>{
 assert.equal(mainMenuSummary(store()).hasProgress,false);
 const played=mainMenuSummary(store({[ECONOMY_KEY]:JSON.stringify({version:1,starterWalletRepaired:true,balance:1840,issued:6,settled:6,mercenary:{reputation:12}})}));
 assert.equal(played.hasProgress,true);assert.equal(played.balance,1840);assert.equal(played.operations,6);assert.equal(played.mission,null);
});
test('a pre-mission hire is saved progress even when funds return to the opening balance',()=>{
 for(const funds of [STARTING_CREDITS,STARTING_CREDITS+70]){
  const s=funds===STARTING_CREDITS?store():store({[ECONOMY_KEY]:JSON.stringify({version:1,starterWalletRepaired:true,balance:funds})});
  const signed=signStoredCompanyHire(s,'marea',quoteStoredCompanyHire(s,'marea'));
  assert.equal(signed.accepted,true);
  const before=s.map.get(ECONOMY_KEY),summary=mainMenuSummary(s);
  assert.equal(summary.hasProgress,true);
  assert.equal(summary.operations,0);
  assert.equal(summary.balance,funds-70);
  assert.equal(s.map.get(ECONOMY_KEY),before,'summary is read-only');
 }
});
test('prepared funds or an issued but unsettled operation also count; pristine wallet does not',()=>{
 const s=fields=>store({[ECONOMY_KEY]:JSON.stringify({version:1,starterWalletRepaired:true,balance:STARTING_CREDITS,...fields})});
 assert.equal(mainMenuSummary(s({})).hasProgress,false);
 assert.equal(mainMenuSummary(s({balance:STARTING_CREDITS+22})).hasProgress,true);
 assert.equal(mainMenuSummary(s({issued:1,settled:0})).hasProgress,true);
});
test('a mission in progress is named with its turn',()=>{
 const s=store({'tactical-shadowops.mission.v1':JSON.stringify({scenario:'docks-v1',sim:{state:{turn:{round:4}}}})});
 assert.deepEqual(mainMenuSummary(s,{scenarioTitle:id=>id==='docks-v1'?'Muelle':null}).mission,{title:'Muelle',round:4});
 assert.equal(mainMenuSummary(store({'tactical-shadowops.mission.v1':'{broken'})).mission,null);
});
test('opening or reloading shows the title screen; in-game navigation does not',()=>{
 const session=store();
 for(const source of ['url','form','session','history'])assert.equal(shouldShowMainMenu(source,session),false,source);
 assert.equal(shouldShowMainMenu('fresh',session),true);
 assert.equal(shouldShowMainMenu('reload',session),true,'a tab that has not played yet');
 assert.equal(shouldShowMainMenu('reload',session),true,'continuing once does not hide it for the tab');
 skipMainMenuOnce(session);
 assert.equal(shouldShowMainMenu('reload',session),false,'a programmatic reload skips it once');
 assert.equal(shouldShowMainMenu('reload',session),true);
 markMainMenuSeen(session);assert.equal(session.map.get(MENU_SEEN_KEY),'seen');
 assert.equal(shouldShowMainMenu('fresh',session),false,'automation can suppress it');
 skipMainMenuOnce(session);assert.equal(session.map.get(MENU_SEEN_KEY),'seen');
 assert.equal(shouldShowMainMenu('fresh',{getItem(){throw Error('blocked');}}),true,'storage failure still offers the menu');
});
test('reloading while playing goes straight on; a long absence or an ended session says hello',()=>{
 const now=1e9,session=store({[PLAYING_KEY]:String(now-60000)});
 for(const source of ['reload','fresh'])assert.equal(shouldShowMainMenu(source,session,now),false,source);
 assert.equal(shouldShowMainMenu('reload',session,now+AWAY_AFTER),true);
 forgetPlaying(session);assert.equal(shouldShowMainMenu('fresh',session,now),true);
});
test('only playing keeps the mark fresh: not a hidden tab, the title screen or a return after hours',()=>{
 let at=1e9,title=null;const session=store(),on={},doc={hidden:false,getElementById:()=>title,addEventListener:(k,f)=>{on[k]=f;}},win={setInterval(f){on.tick=f;},addEventListener:(k,f)=>{on[k]=f;}};
 title={};keepPlaying(session,{doc,win,now:()=>at});assert.equal(session.map.has(PLAYING_KEY),false);
 title=null;on.tick();assert.equal(session.map.get(PLAYING_KEY),String(at));
 doc.hidden=true;at+=AWAY_AFTER+1;on.tick();doc.hidden=false;on.visibilitychange();on.tick();on.beforeunload();
 assert.equal(shouldShowMainMenu('reload',session,at),true);
});
test('a fresh-start mark is honoured only while recent',()=>{
 const now=1e9;
 assert.equal(freshStartPending(store({[FRESH_START_KEY]:JSON.stringify({at:now-1000})}),now),true);
 assert.equal(freshStartPending(store({[FRESH_START_KEY]:JSON.stringify({at:now-FRESH_START_TTL-1})}),now),false);
 assert.equal(freshStartPending(store(),now),false);
});

import {createCloudSaveBoot} from '../src/cloudSaveBoot.js';
test('after a new game the cloud boot replaces the account copy without asking, and consumes the mark',async()=>{
 const local=store({[FRESH_START_KEY]:JSON.stringify({at:Date.now()})}),saves=[];let asked=false;
 const transport={load:async()=>({status:'available',revision:5,snapshot:{version:1,slots:{economy:{version:1,balance:900,issued:3,settled:3,ownedWeapons:[],ownedAccessories:[]}}}}),
  save:async(revision,snapshot)=>{saves.push([revision,snapshot]);return {status:'saved',revision:revision+1};}};
 const doc={createElement(){asked=true;return {append(){},style:{},setAttribute(){}};},documentElement:{append(){}},body:{append(){}}};
 const boot=createCloudSaveBoot('12345678-1234-4234-8234-123456789abc',{storage:local,transport,doc});
 await boot.start();
 assert.equal(asked,false,'no restore prompt after an explicit new game');
 assert.deepEqual(saves,[[5,{version:1,slots:{}}]]);
 assert.equal(local.map.has(FRESH_START_KEY),false);
 boot.stop();
});

test('the new-game confirmation announces the account-save consequence and focuses Cancel',()=>{
 let active=null;
 const make=tag=>({tag,children:[],dataset:{},attrs:{},hidden:false,
  append(...children){this.children.push(...children);},
  setAttribute(name,value){this.attrs[name]=value;},
  addEventListener(){},showModal(){},focus(){active=this;}
 });
 const doc={createElement:make,body:make('body')};
 const {dialog}=mountMainMenu(doc,{summary:{hasProgress:true,balance:100,reputation:0,operations:1}});
 const [, ,actions,confirm]=dialog.children[0].children;
 actions.children.find(child=>child.dataset.menuAction==='new-game').onclick();
 assert.equal(confirm.hidden,false);
 assert.equal(active.dataset.menuAction,'cancel-new-game');
 const describedBy=confirm.attrs['aria-describedby'];
 const warning=describedBy&&confirm.children.find(child=>child.id===describedBy);
 assert.match(warning?.textContent??'',/tu cuenta.*se sustituye/);
});
