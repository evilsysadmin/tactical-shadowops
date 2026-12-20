// Presentation only: a camera grade over the tactical field. It never touches
// the simulation, the baked environment or any input geometry.
export const FIELD_ATMOSPHERE=Object.freeze({
 vignette:Object.freeze({x:.5,y:.5,radius:.88,strength:.42}),
 contrast:.14,
 saturation:-.08,
 brightness:.97
});
// WebGL cameras expose postFX; the Canvas renderer has none and keeps the plain look.
export function applyFieldAtmosphere(camera,settings=FIELD_ATMOSPHERE){
 const fx=camera?.postFX;
 if(!fx||typeof fx.addVignette!=='function'||typeof fx.addColorMatrix!=='function')return 'off';
 try{
  const grade=fx.addColorMatrix();
  grade.contrast(settings.contrast,true);
  grade.saturate(settings.saturation,true);
  grade.brightness(settings.brightness,true);
  const v=settings.vignette;
  fx.addVignette(v.x,v.y,v.radius,v.strength);
  return 'postfx';
 }catch{
  try{fx.clear();}catch{}
  return 'off';
 }
}
