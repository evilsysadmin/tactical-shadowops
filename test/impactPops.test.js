import test from 'node:test';
import assert from 'node:assert/strict';
import {missPops} from '../src/combatFx.js';
import {findPops} from '../src/rummage.js';
const at=()=>({x:3,y:4}),shot=(more={})=>({targetIndex:0,actualDamage:0,impact:'surface',hostile:false,...more});
test('a volley that hits nothing says so once over its target',()=>{
 assert.deepEqual(missPops([shot(),shot(),shot()],1,at).map(p=>[p.text,p.x,p.y]),[['FALLA',3,4]]);
 assert.equal(missPops([shot(),shot({actualDamage:12,impact:'actor'})],1,at).length,0,'one hit is enough');
 assert.equal(missPops([shot({impact:'actor'})],1,at).length,0,'stopped by armour is not a miss');
 assert.equal(missPops([shot({targetIndex:-1})],1,at).length,0,'a shot at a device has nobody under it');
 assert.equal(missPops([shot({blow:true})],1,at).length,0);assert.equal(missPops([shot()],1,()=>undefined).length,0);
});
test('a drawer shows what it held, and only that',()=>{
 const text=d=>findPops({x:2.5,y:2.5,...d},0).map(p=>p.text);
 assert.deepEqual(text({cash:12}),['+12 €']);assert.deepEqual(text({find:'knife'}),['Una navaja']);assert.deepEqual(text({cash:60,find:'watch'}),['+60 €','Un reloj']);
 assert.deepEqual(text({find:'tip'}),['Una nota']);assert.deepEqual(text({}),['Nada']);
});
