// Context menu for one physical weapon on the rack. It lives inside the depot
// dialog (top layer) and holds no state of its own beyond the open instance.
const node=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
let active=null;
export function closeRackMenu(restoreFocus=false){
 const menu=active;if(!menu)return;
 active=null;menu.listeners.abort();menu.root.remove();
 delete menu.anchor.dataset.menuOpen;
 if(menu.anchor.hasAttribute('aria-expanded'))menu.anchor.setAttribute('aria-expanded','false');
 if(restoreFocus&&menu.anchor.isConnected)menu.anchor.focus({preventScroll:true});
}
// Keep the whole menu on screen: flip to the left at the right edge, and slide
// up only as far as needed so it does not cover the rack above the pointer.
export function menuPosition(point,size,view,margin=8){
 const fit=(at,length,limit)=>Math.max(margin,Math.min(at,limit-length-margin));
 const left=point.x+size.width+margin>view.width?point.x-size.width:point.x;
 return {left:fit(left,size.width,view.width),top:fit(point.y,size.height,view.height)};
}
export function openRackMenu(host,anchor,point,{title,subtitle,sections}){
 closeRackMenu();
 const root=node('div','rack-menu');root.setAttribute('role','menu');root.setAttribute('aria-label','Acciones: '+title);
 const head=node('div','rack-menu-head');head.setAttribute('role','presentation');head.append(node('strong','',title),node('small','',subtitle));root.append(head);
 const items=[];
 let disarm=null;
 for(const section of sections){
  if(!section.items.length)continue;
  const group=node('div','rack-menu-group');group.setAttribute('role','group');group.setAttribute('aria-label',section.label);
  if(section.heading)group.append(node('small','rack-menu-title',section.label));
  for(const item of section.items){
   const button=node('button','rack-menu-item');button.type='button';button.tabIndex=-1;button.setAttribute('role','menuitem');button.dataset.menuAction=item.id;
   const copy=node('span','rack-menu-copy'),label=node('span','rack-menu-label',item.label);copy.append(label);
   const note=item.enabled?item.hint:item.reason;if(note)copy.append(node('small','',note));
   button.append(copy);if(item.price)button.append(node('b','rack-menu-price',item.price));
   // Refused actions stay focusable so the keyboard can reach their reason.
   if(!item.enabled)button.setAttribute('aria-disabled','true');
   const reset=()=>{delete button.dataset.armed;label.textContent=item.label;disarm=null;};
   button.onclick=()=>{
    if(!item.enabled)return;
    if(item.confirm&&button.dataset.armed!=='true'){disarm?.();button.dataset.armed='true';label.textContent=item.confirm;disarm=reset;return;}
    closeRackMenu(true);item.run();
   };
   button.onblur=()=>{if(button.dataset.armed)reset();};
   button.onpointerenter=()=>{if(document.activeElement!==button)button.focus({preventScroll:true});};
   items.push(button);group.append(button);
  }
  root.append(group);
 }
 const listeners=new AbortController(),{signal}=listeners;
 active={root,anchor,listeners};anchor.dataset.menuOpen='true';
 if(anchor.hasAttribute('aria-expanded'))anchor.setAttribute('aria-expanded','true');
 host.append(root);
 const box=root.getBoundingClientRect(),place=menuPosition(point,box,{width:document.documentElement.clientWidth,height:window.innerHeight});
 root.style.left=place.left+'px';root.style.top=place.top+'px';
 root.oncontextmenu=event=>event.preventDefault();
 root.onkeydown=event=>{
  const at=items.indexOf(document.activeElement);
  const next={ArrowDown:(at+1)%items.length,ArrowUp:(at<=0?items.length:at)-1,Home:0,End:items.length-1}[event.key];
  if(next!==undefined)items[next].focus();
  else if(event.key==='Escape'||event.key==='Tab')closeRackMenu(true);
  else return;
  event.preventDefault();event.stopPropagation();
 };
 document.addEventListener('pointerdown',event=>{if(!root.contains(event.target))closeRackMenu();},{capture:true,signal});
 document.addEventListener('scroll',event=>{if(!root.contains(event.target))closeRackMenu();},{capture:true,signal});
 window.addEventListener('resize',()=>closeRackMenu(),{signal});
 (items.find(button=>!button.hasAttribute('aria-disabled'))??items[0])?.focus({preventScroll:true});
}
