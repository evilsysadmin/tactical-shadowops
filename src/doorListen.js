// An ear to a closed door: who is moving about right behind it, more or less
// where, before anybody opens it. It makes no noise and sees nothing: a still
// room with somebody awake in a far corner sounds empty. Game balance only.
export const LISTEN=Object.freeze({ap:1,reach:1.55,clear:7,muffled:3,lasts:1});
const COUNT=['','una persona','dos personas','tres personas','cuatro personas'];
export function heardBeyond({door,from,sideways,people,sight}){
 const cx=door.x+.5,cy=door.y+.5,side=Math.sign(sideways?from.x-cx:from.y-cy)||1,past={x:cx-(sideways?side*.7:0),y:cy-(sideways?0:side*.7)};
 return people.filter(p=>p.hp!==0&&!p.outside&&((sideways?p.x-cx:p.y-cy)*side<-.2)).filter(p=>{
  const d=Math.hypot(p.x-cx,p.y-cy);return d<=LISTEN.muffled||d<=LISTEN.clear&&sight(past,p);
 // Only the square is known: a voice, not a face.
 }).map(p=>({x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5,kind:p.dog?'dog':p.dozing?'snore':'person'}));
}
export function heardWords(name,heard){
 const n=k=>heard.filter(h=>h.kind===k).length,people=n('person'),parts=[people&&(COUNT[people]??'bastante gente'),n('dog')&&(n('dog')>1?'perros':'un perro'),n('snore')&&'un ronquido'].filter(Boolean);
 if(!parts.length)return name+' escucha: al otro lado no se oye a nadie cerca.';
 const last=parts.pop();return name+' escucha: al otro lado, '+(parts.length?parts.join(', ')+' y ':'')+last+'.';
}
