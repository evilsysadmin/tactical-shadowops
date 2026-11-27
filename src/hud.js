// Only display states derived from the actual simulation.
export function operativeState(a){
 if(a.hp<=0)return a.downed?'Abatido · '+Math.max(1,Math.ceil(a.bleed)):'Caído';
 if(a.exposure>=1)return 'Detectado';
 if(a.overwatch)return 'Overwatch';
 if(a.waiting)return 'En espera';
 if(a.target!=null)return 'Ataque';
 if(a.holdAt)return 'Rumbo a espera';
 if(a.exposure>.05)return 'Expuesto';
 if(a.disguised)return 'Disfrazado';
 if(a.route.length)return a.crouch?'Sigilo en marcha':'En marcha';
 return a.crouch?'Sigilo':'Listo';
}
export function doorLabel(doors){return !doors.length?'Puerta':doors.every(d=>d.open)?'Cerrar':doors.every(d=>!d.open)?'Abrir':'Puerta';}
