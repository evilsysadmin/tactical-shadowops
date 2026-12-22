import test from 'node:test';
import assert from 'node:assert/strict';
import {patternLoad,planLoads} from '../src/magazinePlan.js';
import {readPatterns,writePattern,patternsFor,patternKey,MAGAZINE_PATTERNS_KEY} from '../src/magazinePatterns.js';
const need=(index,owner,magazine,reserve,weapon='kyonshang')=>({index,owner,key:'primary',weapon,caliber:'.25 ACP',magazine,reserve,rounds:magazine+reserve});
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),raw:m};};
test('a remembered load is followed where the stock allows, and topped up with the best left',()=>{
 const n=need(0,'vega',7,3),pattern={magazine:Array(7).fill('subsonic'),reserve:{hollow:3}};
 assert.deepEqual(patternLoad(pattern,{subsonic:9,hollow:5,standard:9},n),{magazine:Array(7).fill('subsonic'),reserve:{hollow:3}});
 assert.deepEqual(patternLoad(pattern,{subsonic:4,premium:1,surplus:20},n),{magazine:['subsonic','subsonic','subsonic','subsonic','premium','surplus','surplus'],reserve:{surplus:3}},'short of subsonic: still a full weapon');
 assert.deepEqual(patternLoad(pattern,{},n),{magazine:[],reserve:{}});
});
test('hand-loaded and remembered weapons take their rounds before the untouched ones',()=>{
 const stock={'25acp-premium':7,'25acp-surplus':40},needs=[need(0,'vega',7,0),need(1,'echo',7,0)];
 const plain=planLoads(stock,needs);assert.deepEqual(plain.loads[1].magazine,Array(7).fill('surplus'));
 const remembered=planLoads(stock,needs,[],[null,{magazine:Array(7).fill('premium'),reserve:{}}]);
 assert.deepEqual(remembered.loads[1].magazine,Array(7).fill('premium'));assert.deepEqual(remembered.loads[0].magazine,Array(7).fill('surplus'));
 assert.deepEqual(remembered.allocated,[7,7]);
});
test('preferences are stored per operative, slot and weapon, cleaned, and can be forgotten',()=>{
 const s=memory(),vega=need(0,'vega',7,7),echo=need(1,'echo',7,7);
 assert.ok(writePattern(s,vega,{magazine:['hollow','bogus','subsonic'],reserve:{premium:2,bogus:4,surplus:-1}}));
 assert.deepEqual(patternsFor(s,[vega,echo,{...vega,weapon:'sidearm'}]),[{magazine:['hollow','subsonic'],reserve:{premium:2}},null,null]);
 assert.equal(patternKey({...vega,index:5}),patternKey(vega),'it follows the operative, not the roster position');
 writePattern(s,vega,null);assert.deepEqual(readPatterns(s),{});
 s.setItem(MAGAZINE_PATTERNS_KEY,'not json');assert.deepEqual(readPatterns(s),{});
 assert.equal(writePattern(s,{key:'primary'},{magazine:[]}),false,'no owner, nothing stored');
 for(let i=0;i<80;i++)writePattern(s,need(0,'op'+i,7,7),{magazine:['premium'],reserve:{}});
 assert.equal(Object.keys(readPatterns(s)).length,64);assert.ok(readPatterns(s)['op79:primary:kyonshang']);
});
test('untouched weapons leave special rounds for the weapons given them',async()=>{
 const {defaultLoad}=await import('../src/magazinePlan.js');
 assert.deepEqual(defaultLoad({standard:3,subsonic:9,hollow:9,surplus:20},{magazine:7,reserve:7}),{magazine:['standard','standard','standard','surplus','surplus','surplus','surplus'],reserve:{surplus:7}});
 assert.deepEqual(defaultLoad({subsonic:9,hollow:2},{magazine:7,reserve:2}).magazine,['hollow','hollow','subsonic','subsonic','subsonic','subsonic','subsonic'],'with nothing else, specials still load');
});
