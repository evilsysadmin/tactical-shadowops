const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function makeCamera(width,height,viewportWidth=width,viewportHeight=height,insets={left:0,right:0,top:0,bottom:0}){
 const fit=()=>({x:width/2,y:height/2,zoom:1});
 // A tall viewport can exceed the map along one axis. Center that axis
 // rather than clamp to an inverted interval or allow arbitrary void panning.
 // Panels over the field get their own margin, so nothing ends up under them.
 const axis=(p,extent,half,before,after)=>{const min=half-before,max=extent-half+after;return min>max?(extent+after-before)/2:clamp(p,min,max);};
 function bound(v){const z=clamp(v.zoom,1,2.5);return {zoom:z,x:axis(v.x,width,viewportWidth/(2*z),z>1?insets.left/z:0,z>1?insets.right/z:0),y:axis(v.y,height,viewportHeight/(2*z),z>1?insets.top/z:0,z>1?insets.bottom/z:0)};}
 function world(v,x,y){return {x:v.x+(x-viewportWidth/2)/v.zoom,y:v.y+(y-viewportHeight/2)/v.zoom};}
 function zoom(v,z,x=viewportWidth/2,y=viewportHeight/2){z=clamp(z,1,2.5);const at=world(v,x,y);return bound({zoom:z,x:at.x-(x-viewportWidth/2)/z,y:at.y-(y-viewportHeight/2)/z});}
 function pan(v,dx,dy){return bound({...v,x:v.x+dx/v.zoom,y:v.y+dy/v.zoom});}
 function fitBounds(rect){
  if(!rect||![rect.left,rect.right,rect.top,rect.bottom].every(Number.isFinite)||rect.right<=rect.left||rect.bottom<=rect.top)return fit();
  return bound({x:(rect.left+rect.right)/2,y:(rect.top+rect.bottom)/2,zoom:Math.min(viewportWidth/(rect.right-rect.left),viewportHeight/(rect.bottom-rect.top))});
 }
 // Explicit focus: preserve a useful close-up unless the selected squad
 // needs a wider framing. The map bounds remain authoritative.
 function focusPoints(v,points){
  const valid=points.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(!valid.length)return v;
  const xs=valid.map(p=>p.x),ys=valid.map(p=>p.y);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  const z=Math.min(Math.max(v.zoom,1.75),viewportWidth/(right-left+96),viewportHeight/(bottom-top+96));
  return bound({x:(left+right)/2,y:(top+bottom)/2,zoom:z});
 }
 return {fit,world,zoom,pan,fitBounds,bound,focusPoints};
}

// Browser pointer coordinates -> logical game canvas, independent of CSS scale.
export function canvasPoint(rect,x,y,width,height){
 if(!rect||rect.width<=0||rect.height<=0||![x,y,width,height].every(Number.isFinite))return null;
 const u=(x-rect.left)/rect.width,v=(y-rect.top)/rect.height;
 if(u<0||u>1||v<0||v>1)return null;
 return {x:u*width,y:v*height};
}
