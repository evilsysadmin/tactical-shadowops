// Cosmetic vent cover, derived from the existing endpoint and valid preview.
// Never marks a usable connection unless the simulation has approved it.
export function ventEndpointRole(endpoint,preview){
 if(!preview?.ok)return null;
 const matches=p=>p&&Math.hypot(p.x-endpoint.x,p.y-endpoint.y)<.01;
 return matches(preview.entry)?'entry':matches(preview.exit)?'exit':null;
}
export function drawVentHatch(g,endpoint,S,role=null){
 const x=endpoint.x*S,y=endpoint.y*S,k=S/48;
 const rect=(u,v,w,h,color,alpha=1)=>{g.fillStyle(color,alpha);g.fillRect(x+u*k,y+v*k,w*k,h*k);};
 rect(-15,-14,31,31,0x0b141a,.55);
 rect(-15,-15,30,30,0x111c22);
 rect(-14,-14,28,28,0x52636c);
 rect(-14,-14,28,2,0xa0b2b7,.8);
 rect(-14,12,28,2,0x17262d);
 rect(-11,-11,22,22,0x111a20);
 for(let v=-9;v<=8;v+=5){
  rect(-9,v,18,3,0x71878d);
  rect(-9,v,18,1,0xb0bec0,.7);
 }
 for(const u of [-12,11])for(const v of [-12,11])rect(u,v,1.5,1.5,0xc0cbcb,.8);
 if(role==='entry'||role==='exit'){
  const c=role==='entry'?0x83dbc1:0x9fd6e0;
  g.lineStyle(2,c,.95);g.strokeRect(x-16*k,y-16*k,32*k,32*k);
  // Opposite chevrons distinguish entry from exit independently of color.
  const sign=role==='entry'?1:-1;
  g.lineBetween(x-5*k,y-5*k*sign,x,y);
  g.lineBetween(x,y,x+5*k,y-5*k*sign);
 }
}
