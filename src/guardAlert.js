// Rules of engagement for guards.
// A calm guard that spots an operative first shouts «¡Alto!» and holds fire
// for that enemy turn. A guard that has heard gunfire, or has seen a
// comrade shot down, is already alerted: it opens fire as soon as it sees
// an operative. How far either can shoot is set by the weapon it carries.
import {enemyEffectiveRange} from './enemyGameDamage.js';
export const ALERTING_NOISES=Object.freeze(['shot','hostile']);
export function alertedByNoise(kind){return ALERTING_NOISES.includes(kind);}
export function guardFireRange(guard){return enemyEffectiveRange(guard);}
// Whether a newly engaging guard must first give the halt.
export function mustHalt(guard){return !guard?.alerted&&!guard?.halted;}
export const HALT_NOTICE='Vigilante: «¡Alto!». Te ha visto: tienes un turno antes de que abra fuego.';
// Nobody challenges a stranger politely in a war zone; the grace turn is the same.
export const COMBAT_HALT_NOTICE='«¡Intrusos!». Os han visto: tenéis un turno antes de que abran fuego.';
