// Drawing helpers for the move preview. Pure geometry, no Phaser.

// A partial move reaches `destination` this turn; the rest of the requested
// route continues from there. The reachable route is the requested route's
// first waypoints plus the sampled end point.
export function routeRemainder(preview){
 if(!preview?.partial||!Array.isArray(preview.requestedRoute)||!preview.destination)return [];
 const rest=preview.requestedRoute.slice(Math.max(0,preview.route.length-1));
 return rest.length?[preview.destination,...rest]:[];
}

// Split a polyline into dash segments of `dash` length separated by `gap`,
// carrying the pattern across corners so it never restarts at a waypoint.
export function dashSegments(points,dash=6,gap=5){
 const out=[];let on=true,left=dash;
 for(let i=1;i<points.length;i++){
  let [x,y]=[points[i-1].x,points[i-1].y];const tx=points[i].x,ty=points[i].y;
  let length=Math.hypot(tx-x,ty-y);
  while(length>1e-9){
   const step=Math.min(left,length),f=step/length,nx=x+(tx-x)*f,ny=y+(ty-y)*f;
   if(on)out.push([x,y,nx,ny]);
   x=nx;y=ny;length-=step;left-=step;
   if(left<=1e-9){on=!on;left=on?dash:gap;}
  }
 }
 return out;
}
