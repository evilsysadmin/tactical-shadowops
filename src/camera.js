const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function makeCamera(width,height){
 const fit=()=>({x:width/2,y:height/2,zoom:1});
 function bound(v){const z=clamp(v.zoom,1,2.5);return {zoom:z,x:clamp(v.x,width/(2*z),width-width/(2*z)),y:clamp(v.y,height/(2*z),height-height/(2*z))};}
 function world(v,x,y){return {x:v.x+(x-width/2)/v.zoom,y:v.y+(y-height/2)/v.zoom};}
 function zoom(v,z,x=width/2,y=height/2){z=clamp(z,1,2.5);const at=world(v,x,y);return bound({zoom:z,x:at.x-(x-width/2)/z,y:at.y-(y-height/2)/z});}
 function pan(v,dx,dy){return bound({...v,x:v.x+dx/v.zoom,y:v.y+dy/v.zoom});}
 return {fit,world,zoom,pan};
}
