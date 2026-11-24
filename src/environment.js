// Static art only: the simulation remains authoritative for every blocked tile.
export function floorKind(x,y){return x<=10?(y>=7?'service':'concrete'):(y<=5?'office':'archive');}
export function tileNoise(x,y,salt=0){let n=Math.imul(x+19,374761393)^Math.imul(y+31,668265263)^Math.imul(salt+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
export function exposedEdges(cell,x,y){return {north:cell(x,y-1)!=='#',east:cell(x+1,y)!=='#',south:cell(x,y+1)!=='#',west:cell(x-1,y)!=='#'};}
export function wallFaces(edges,S){
 const t=S*.17,h=S*.035;
 const faces=[];
 if(edges.north)faces.push({rect:[0,0,S,t],highlight:[0,0,S,h]});
 if(edges.south)faces.push({rect:[0,S-t,S,t],highlight:[0,S-t,S,h]});
 if(edges.west)faces.push({rect:[0,0,t,S],highlight:[0,0,h,S]});
 if(edges.east)faces.push({rect:[S-t,0,t,S],highlight:[S-t,0,h,S]});
 return faces;
}
const palettes={concrete:[0x36434a,0x516067],service:[0x303a3b,0x4c5c57],office:[0x49483f,0x766955],archive:[0x353e46,0x54616b]};
export function drawEnvironment(g,sim,S){
 const {w,h,cell}=sim;
 const partitions=new Map(sim.geometry.obstacles.filter(o=>o.kind==='partition').map(o=>[Math.floor(o.x)+','+Math.floor(o.y),o]));
 g.fillStyle(0x172127);g.fillRect(0,0,w*S,h*S);
 // Continuous floor surfaces, subdued seams, stable deterministic grain.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;
  const bx=x*S,by=y*S,kind=floorKind(x,y),[base,detail]=palettes[kind];
  g.fillStyle(base);g.fillRect(bx,by,S,S);
  g.fillStyle(detail,tileNoise(x,y)*.055);g.fillRect(bx,by,S,S);
  if(kind==='office'){
   g.lineStyle(1,0x181d20,.14);
   for(let i=0;i<4;i++){const py=by+i*S/4;g.lineBetween(bx,py,bx+S,py);const joint=(x%2===(i+y)%2)?.35:.83;g.lineBetween(bx+S*joint,py,bx+S*joint,py+S/4);}
  }else{
   g.lineStyle(1,0x0d161b,.18);if(x%2===0)g.lineBetween(bx,by,bx,by+S);if(y%2===0)g.lineBetween(bx,by,bx+S,by);
  }
  for(let i=0;i<8;i++){g.fillStyle(i%2?0xd7dfd9:0x0c1519,.055);g.fillRect(bx+tileNoise(x,y,i*3+1)*(S-4),by+tileNoise(x,y,i*3+2)*(S-2),1+tileNoise(x,y,i*3+3)*4,1);}
  // Shadows are inside walkable floor tiles; no new collision.
  for(let j=0;j<3;j++){const alpha=.1-j*.025,offset=j*4;g.fillStyle(0x080d12,alpha);if(cell(x,y-1)==='#')g.fillRect(bx,by+offset,S,4);if(cell(x-1,y)==='#')g.fillRect(bx+offset,by,4,S);}
  const partition=partitions.get(x+','+y);
  if(partition){const horizontal=partition.w>partition.h;g.fillStyle(palettes[floorKind(x+(horizontal?0:1),y+(horizontal?1:0))][0]);if(horizontal)g.fillRect(bx,by+S/2,S,S/2);else g.fillRect(bx+S/2,by,S/2,S);}
  if(kind==='service'&&x%4===1&&y===8){g.lineStyle(2,0x9d9360,.22);g.lineBetween(bx+4,by+4,bx+S-4,by+4);}
 }
 // Layered ambient light, clipped to each non-wall tile.
 const lights=[[4.5,2.5,0xd9c3a1],[7.5,9.5,0xb3d5c7],[13.5,4.5,0xffdb9e],[17.5,9.5,0xa8bcd9]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(cell(x,y)==='#'&&!partitions.has(x+','+y))continue;for(let yy=0;yy<S;yy+=8)for(let xx=0;xx<S;xx+=8){let best=0,color=0;for(const [lx,ly,c] of lights){const d=Math.hypot(x+(xx+4)/S-lx,y+(yy+4)/S-ly);const a=Math.max(0,1-d/2.7)**2*.2;if(a>best){best=a;color=c;}}if(best>.006){g.fillStyle(color,best);g.fillRect(x*S+xx,y*S+yy,Math.min(8,S-xx),Math.min(8,S-yy));}}}
 // Dark inaccessible footprint with a slim continuous wall face on exposed edges.
 // Never paint ordinary floor under blocked cells: the darker band remains non-walkable.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(cell(x,y)!=='#')continue;
  const partition=partitions.get(x+','+y);
  if(partition){const px=partition.x*S,py=partition.y*S,pw=partition.w*S,ph=partition.h*S,horizontal=pw>ph;g.fillStyle(0x101a20,.24);if(horizontal)g.fillRect(px,py+ph,pw,4);else g.fillRect(px+pw,py,4,ph);g.fillStyle(0x4e6067);g.fillRect(px,py,pw,ph);g.fillStyle(0x899a9d,.7);if(horizontal)g.fillRect(px,py,pw,2);else g.fillRect(px,py,2,ph);g.fillStyle(0x26343c);if(horizontal)g.fillRect(px,py+ph-2,pw,2);else g.fillRect(px+pw-2,py,2,ph);continue;}
  const bx=x*S,by=y*S,e=exposedEdges(cell,x,y);
  g.fillStyle(0x172229);g.fillRect(bx,by,S,S);
  for(const face of wallFaces(e,S)){
   const [fx,fy,fw,fh]=face.rect;
   g.fillStyle(0x4e6067);g.fillRect(bx+fx,by+fy,fw,fh);
   const [hx,hy,hw,hh]=face.highlight;
   g.fillStyle(0x899a9d,.55);g.fillRect(bx+hx,by+hy,hw,hh);
  }
 }
}
