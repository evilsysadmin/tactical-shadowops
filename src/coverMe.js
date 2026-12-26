// "Cover me": one order for two operatives. The partner pins the rival that
// matters while the selected operative runs. Game balance, not real tactics.
export const COVER_ME=Object.freeze({ap:3,rounds:3,reach:6,spread:1.5,hitPenalty:35});
export const guardPinned=(guard,round)=>guard?.hp>0&&Number.isSafeInteger(round)&&guard.pinnedRound===round;
const REASONS=Object.freeze({'no-partner':'Tu compañero no puede cubrirte','no-threat':'No hay ningún rival a la vista',blocked:'tu compañero no tiene línea de tiro',range:'el rival queda lejos para tu compañero',ammo:'a tu compañero le faltan balas (necesita '+COVER_ME.rounds+')',jammed:'el arma de tu compañero está encasquillada','partner-ap':'tu compañero necesita '+COVER_ME.ap+' AP',move:'no puedes llegar ahí este turno'});
export function coverMeLabel(plan,agents){
 if(!plan)return '';
 if(!plan.ok)return 'Cúbreme: '+(REASONS[plan.reason]??'no disponible');
 return 'Cúbreme · '+agents[plan.mover].name+' corre '+plan.ap+' AP · '+agents[plan.partner].name+' cubre '+plan.partnerAp+' AP y '+plan.rounds+' balas';
}
