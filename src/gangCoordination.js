import {enemyWeaponModel,enemyEffectiveRange} from './enemyGameDamage.js';
import {steelOf,steelReach} from './rivalSteel.js';
import {withoutRegion} from './localGuns.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const gang=g=>g?.hp>0&&!g.dog&&!g.outside&&['thug','gang-soldier','lieutenant','biker'].includes(g.profile?.id);
export const coordinatesGang=tier=>['street','bikers'].includes(withoutRegion(tier));
const firing=(g,target,sight)=>gang(g)&&g.engaged&&!g.haltWarning&&enemyWeaponModel(g)&&g.lastSeen&&distance(g.lastSeen,target)<.8&&distance(g,target)<=enemyEffectiveRange(g)&&sight(g,target);
// A blade favours the nearby operative already occupied by an armed ally.
// A more distant contact never overrides an immediate threat, and hidden
// operatives are excluded by the caller's actual sight test.
export function gangMeleeContact(guard,candidates,mates,{sees,sight}){
 const visible=candidates.filter(a=>a.hp>0&&a.hidden==null&&sees(guard,a)).sort((a,b)=>distance(guard,a)-distance(guard,b));
 const near=visible[0];if(!near||!gang(guard)||!steelOf(guard))return near??null;
 return visible.find(a=>distance(guard,a)<=distance(guard,near)+1.5&&mates.some(m=>m!==guard&&firing(m,a,sight)))??near;
}
// One armed gang member holds a lane while a second closes with a blade. The
// firearm still gets its ordinary attack, never an extra shot or a damage bonus.
export function gangCoveringFire(guard,target,mates,{sight,covered}){
 if(!firing(guard,target,sight)||guard.hp<60&&!covered(guard,target))return false;
 const blade=mates.some(m=>m!==guard&&gang(m)&&m.engaged&&steelOf(m)&&m.lastSeen&&distance(m.lastSeen,target)<.8&&distance(m,target)>steelReach(m)&&distance(m,target)<=6&&sight(guard,m));
 if(!blade)return false;
 const first=mates.filter(m=>firing(m,target,sight)&&(m.hp>=60||covered(m,target))).sort((a,b)=>distance(a,target)-distance(b,target))[0];
 return first===guard;
}
