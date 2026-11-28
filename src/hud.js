// Only display states derived from the actual simulation.
export function operativeState(a,mode){
 if(a.hp<=0){
  if(!a.downed)return 'Caído';
  const left=Math.max(0,Math.ceil(a.bleed)),unit=mode==='turns'?(left===1?' turno':' turnos'):mode==='realtime'?' s':'';
  return (a.carriedBy!=null?'En rescate':'Abatido')+' · '+left+unit;
 }
 if(a.exposure>=1)return 'Detectado';
 if(a.carrying!=null)return 'Cargando compañero';
 if(a.hidden!=null)return 'Escondido';
 if(a.dragging!=null)return 'Arrastrando cuerpo';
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
