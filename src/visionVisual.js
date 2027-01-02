// Presentation only. The simulation supplies the angles, range and clipped rays.
const patrol=Object.freeze({color:0xeab35f,fill:.11,edge:.52});
const guards=Object.freeze({
 patrol,
 investigate:Object.freeze({color:0xf5cc73,fill:.15,edge:.65}),
 suspect:Object.freeze({color:0xff8b63,fill:.21,edge:.8}),
 combat:Object.freeze({color:0xef5555,fill:.25,edge:.9})
});
const sensor=Object.freeze({color:0x8fd3ff,fill:.11,edge:.58});
const sensorAlert=Object.freeze({color:0xff6b6b,fill:.22,edge:.85});
// A gun kept on a place: the one cone that answers in the squad's own turn.
export const watchStyle=Object.freeze({color:0xffb52e,fill:.3,edge:1});
export const guardVisionStyle=mode=>Object.hasOwn(guards,mode)?guards[mode]:patrol;
export const sensorVisionStyle=alerted=>alerted?sensorAlert:sensor;

// Inner bands, as fractions of the range: sight is densest near the eyes and
// fades toward its limit.
export const VISION_BANDS=Object.freeze([.38,.7]);
// Keep the wall-clipped footprint readable over textured floors. Every band
// reuses the one set of sampled rays: no extra raycasts.
export function drawVisionFan(gfx,geometry,{x,y,angle,arc,range,samples,scale,style}){
 const rays=[];
 for(let i=0;i<=samples;i++){const a=angle-arc+2*arc*i/samples;rays.push([a,geometry.rayDistance(x,y,a,range)]);}
 const fan=limit=>{
  gfx.beginPath();gfx.moveTo(x*scale,y*scale);
  for(const [a,r] of rays){const d=Math.min(r,limit);gfx.lineTo((x+Math.cos(a)*d)*scale,(y+Math.sin(a)*d)*scale);}
  gfx.closePath();
 };
 gfx.fillStyle(style.color,style.fill*.55);
 for(const band of VISION_BANDS){fan(range*band);gfx.fillPath();}
 gfx.fillStyle(style.color,style.fill*.7);
 gfx.lineStyle(1.5,style.color,style.edge);
 fan(range);
 gfx.fillPath();
 gfx.strokePath();
}
