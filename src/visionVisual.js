// Presentation only. The simulation supplies the angles, range and clipped rays.
const patrol=Object.freeze({color:0xeab35f,fill:.055,edge:.27});
const guards=Object.freeze({
 patrol,
 investigate:Object.freeze({color:0xf5cc73,fill:.095,edge:.48}),
 suspect:Object.freeze({color:0xff8b63,fill:.15,edge:.68}),
 combat:Object.freeze({color:0xef5555,fill:.18,edge:.78})
});
const sensor=Object.freeze({color:0x8fd3ff,fill:.055,edge:.32});
const sensorAlert=Object.freeze({color:0xff6b6b,fill:.16,edge:.72});
export const guardVisionStyle=mode=>Object.hasOwn(guards,mode)?guards[mode]:patrol;
export const sensorVisionStyle=alerted=>alerted?sensorAlert:sensor;

// Draw the same occluded polygon as before, with a lighter fill and thin edge.
// Reuse the sampled path for the stroke: no second set of raycasts.
export function drawVisionFan(gfx,geometry,{x,y,angle,arc,range,samples,scale,style}){
 gfx.fillStyle(style.color,style.fill);
 gfx.lineStyle(1,style.color,style.edge);
 gfx.beginPath();
 gfx.moveTo(x*scale,y*scale);
 for(let i=0;i<=samples;i++){
  const a=angle-arc+2*arc*i/samples,r=geometry.rayDistance(x,y,a,range);
  gfx.lineTo((x+Math.cos(a)*r)*scale,(y+Math.sin(a)*r)*scale);
 }
 gfx.closePath();
 gfx.fillPath();
 gfx.strokePath();
}
