// Everything found in the field stays filed under whoever carried it. A guard
// is one source; a bystander with a gun in a pocket is another, numbered after
// the last guard. Nobody else can hold loot, so the numbers never move.
const EMPTY=Object.freeze({hp:1});
export const lootSources=state=>{const guards=state?.guards??[],people=state?.civilians??[];return people.some(c=>c.pocket)?[...guards,...people.map(c=>c.pocket??EMPTY)]:guards;};
export const civilianSource=(state,civilian)=>(state?.guards?.length??0)+civilian;
