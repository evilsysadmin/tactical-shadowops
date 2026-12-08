const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function makeCamera(width,height,viewportWidth=width,viewportHeight=height){
 const fit=()=>({x:width/2,y:height/2,zoom:1});
 // A tall viewport can exceed the map along one axis. Center that axis
 // rather than clamp to an inverted interval or allow arbitrary void panning.
 const axis=(p,extent,half)=>half*2>=extent?extent/2:clamp(p,half,extent-half);
 function bound(v){const z=clamp(v.zoom,1,2.5);return {zoom:z,x:axis(v.x,width,viewportWidth/(2*z)),y:axis(v.y,height,viewportHeight/(2*z))};}
 function world(v,x,y){return {x:v.x+(x-viewportWidth/2)/v.zoom,y:v.y+(y-viewportHeight/2)/v.zoom};}
 function zoom(v,z,x=viewportWidth/2,y=viewportHeight/2){z=clamp(z,1,2.5);const at=world(v,x,y);return bound({zoom:z,x:at.x-(x-viewportWidth/2)/z,y:at.y-(y-viewportHeight/2)/z});}
 function pan(v,dx,dy){return bound({...v,x:v.x+dx/v.zoom,y:v.y+dy/v.zoom});}
 function fitBounds(rect){
  if(!rect||![rect.left,rect.right,rect.top,rect.bottom].every(Number.isFinite)||rect.right<=rect.left||rect.bottom<=rect.top)return fit();
  return bound({x:(rect.left+rect.right)/2,y:(rect.top+rect.bottom)/2,zoom:Math.min(viewportWidth/(rect.right-rect.left),viewportHeight/(rect.bottom-rect.top))});
 }
 return {fit,world,zoom,pan,fitBounds,bound};
}

// Browser pointer coordinates -> logical game canvas, independent of CSS scale.
export function canvasPoint(rect,x,y,width,height){
 if(!rect||rect.width<=0||rect.height<=0||![x,y,width,height].every(Number.isFinite))return null;
 const u=(x-rect.left)/rect.width,v=(y-rect.top)/rect.height;
 if(u<0||u>1||v<0||v>1)return null;
 return {x:u*width,y:v*height};
}
