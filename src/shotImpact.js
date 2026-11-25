// Visual endpoint contract: a missed shot continues in its chosen straight
// direction until the first opaque surface or its range limit.
export function resolveShotImpact(geometry,from,aim,{hit=false,range=0}={}){
 const dx=aim.x-from.x,dy=aim.y-from.y,length=Math.hypot(dx,dy);
 if(!length)return {kind:'none',point:{...from}};
 const limit=hit?length:Math.max(length,Number.isFinite(range)?range:0);
 const distance=geometry.rayDistance(from.x,from.y,Math.atan2(dy,dx),limit);
 if(distance<limit-1e-7)return {kind:'surface',point:{x:from.x+dx/length*distance,y:from.y+dy/length*distance}};
 if(hit)return {kind:'actor',point:{...aim}};
 return {kind:'none',point:{x:from.x+dx/length*limit,y:from.y+dy/length*limit}};
}
