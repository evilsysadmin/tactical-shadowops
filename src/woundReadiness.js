// Fictional RPG balance: only living operatives at or below 25% health
// recover one fewer AP when a new round starts. Permanent capacity is intact.
export function woundApPenalty(a){
 return Number.isFinite(a?.hp)&&Number.isFinite(a?.maxHp)&&a.hp>0&&a.maxHp>0&&a.hp*4<=a.maxHp?1:0;
}
export function roundActionPoints(a){
 return Math.max(0,a.apMax-woundApPenalty(a));
}
