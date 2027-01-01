// The hideout is a picture, but not a dead one: the lamps breathe, the screens
// work, dust crosses the light and somebody's coffee is still hot. Nothing here
// can be clicked or read; only opacity and movement change, so it costs little.
const LIGHTS=Object.freeze([
 ['lamp',53,8.5,34,40],['lamp late',63.8,17.2,22,26],['bulb',46.7,29.5,7,13],['tube',61.2,25.5,11,9],
 ['screen',92.7,30,13,15],['screen late',87.5,35.5,8,12],['screen slow',93.4,38.4,9,9]
]);
const DUST=16,part=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
export function mountHideoutLife(scene){
 if(!scene||scene.querySelector('.hideout-life'))return null;
 const doc=scene.ownerDocument,box=doc.createElement('div');box.className='hideout-life';box.setAttribute('aria-hidden','true');
 const add=(cls,style)=>{const n=doc.createElement('i');n.className=cls;n.style.cssText=Object.entries(style).map(([k,v])=>k+':'+v).join(';');box.append(n);};
 for(const [cls,x,y,w,h] of LIGHTS)add('life-'+cls,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 for(let i=0;i<3;i++)add('life-steam',{left:38.5+i*.25+'%',top:'48.6%','animation-delay':-i*1.7+'s'});
 for(let i=0;i<DUST;i++)add('life-dust',{left:40+part(i,1)*36+'%',top:14+part(i,2)*40+'%','animation-delay':-(part(i,3)*26).toFixed(1)+'s','animation-duration':(18+part(i,4)*14).toFixed(1)+'s','--go':(part(i,5)*90-45).toFixed(0)+'px'});
 scene.querySelector('#hideout-art').after(box);return box;
}
