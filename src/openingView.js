// The field as it opens on a wide screen: as large as the rooms allow beside
// the squad's cards, following whoever is selected up and down. Camera only.
export const NO_INSETS=Object.freeze({left:0,right:0,top:0,bottom:0});
// Tiles that hold something to look at, without the empty rim around them.
export function mapContent(cell,w,h){
 let left=w,right=0,top=h,bottom=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(cell(x,y)!=='#'){left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);}
 return right>left?{left:Math.max(0,left-.25),right:Math.min(w,right+.25),top:Math.max(0,top-.25),bottom:Math.min(h,bottom+.25)}:{left:0,right:w,top:0,bottom:h};
}
// Room kept free for panels lying on the field, from CSS pixels to its own.
export function fieldInsets(field,panels,scale){
 const over=r=>r&&r.width>0&&r.height>0&&r.right>field.left&&r.left<field.right&&r.bottom>field.top&&r.top<field.bottom;
 const {squad,banner,bar}=panels,gap=8;
 return {left:over(squad)&&squad.right-field.left<field.width*.35?(squad.right-field.left+gap)*scale:gap*scale,right:gap*scale,
  top:over(banner)?(banner.bottom-field.top+gap)*scale:gap*scale,bottom:over(bar)?(field.bottom-bar.top+gap)*scale:gap*scale};
}
// A map too wide to gain anything that way opens closer instead and follows
// sideways too, so nobody starts the night underneath the cards.
export const WIDE_ZOOM=1.2;
// Null when there is nothing to gain: no cards in the way and it all fits.
export function openingView(model,viewportW,viewportH,insets,content,size,point){
 const whole=Math.min(2.5,(viewportW-insets.left-insets.right)/((content.right-content.left)*size)),zoom=whole>1.04?whole:insets.left>60?WIDE_ZOOM:0;
 if(!zoom)return null;
 const from={x:point.x*size,y:point.y*size,zoom};
 return model.bound({zoom,x:followX(from,from.x,viewportW,insets,content,size),y:followY(from,from.y,viewportH,insets,content,size)});
}
// Still while they stay in the middle of the free space; then just enough.
function follow(at,zoom,p,viewport,before,after,low,high){
 const middle=(before-after)/2/zoom,slack=(viewport-before-after)*.22/zoom,seen=at+middle;
 let to=at;if(p<seen-slack)to=p+slack-middle;else if(p>seen+slack)to=p-slack-middle;
 const min=low+(viewport/2-before)/zoom,max=high-(viewport/2-after)/zoom;
 return min>max?(min+max)/2:Math.max(min,Math.min(max,to));
}
export const followY=(view,y,viewportH,insets,content,size)=>follow(view.y,view.zoom,y,viewportH,insets.top,insets.bottom,content.top*size,content.bottom*size);
export const followX=(view,x,viewportW,insets,content,size)=>follow(view.x,view.zoom,x,viewportW,insets.left,insets.right,content.left*size,content.right*size);
