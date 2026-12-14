// Measured from the canonical 256px WebP cells, in E SE S SW W NW N NE order.
// Horizontal upper-body silhouette alignment relative to each actor's
// generic directional idle. Walk uses the median of its four phases, not
// a different origin per phase. Limit compensation to 12 source pixels.
// See docs/actor-art-anchor.md for the measurement and limitations.
const HEADINGS=['e','se','s','sw','w','nw','n','ne'];
const X_OFFSETS={
 'premium-idle-vega-pistol':[5,4,0,3,-5,0,0,-3],
 'premium-idle-vega-smg':[3,6,0,0,-3,3,0,0],
 'premium-idle-vega-rifle':[0,0,0,0,3,7,0,-6],
 'premium-walk-vega':[0,4,0,4,-3,0,0,0],
 'premium-walk-vega-pistol':[5,6,0,0,-4,0,0,0],
 'premium-walk-vega-smg':[0,0,0,0,0,0,0,0],
 'premium-walk-vega-rifle':[0,6,0,0,0,0,0,0],
 'premium-aim-vega-pistol':[8,11,0,-4,-11,-9,0,12],
 'premium-aim-vega-smg':[10,12,0,-3,-12,-10,0,12],
 'premium-aim-vega-rifle':[12,12,0,-5,-12,-11,0,12],
 'premium-idle-echo-pistol':[3,5,0,0,-4,-5,3,3],
 'premium-idle-echo-smg':[0,0,0,0,0,0,0,0],
 'premium-idle-echo-rifle':[-6,-7,-5,0,4,5,5,-3],
 'premium-walk-echo':[3,0,0,0,-3,-3,0,0],
 'premium-walk-echo-pistol':[7,6,0,-3,-6,-8,0,6],
 'premium-walk-echo-smg':[6,6,0,0,-6,-8,0,5],
 'premium-walk-echo-rifle':[4,4,0,0,-4,-6,3,4],
 'premium-aim-echo-pistol':[9,12,0,0,-6,-12,-5,6],
 'premium-aim-echo-smg':[12,12,0,-3,-12,-12,-4,8],
 'premium-aim-echo-rifle':[12,11,0,-6,-12,-12,0,12],
};
export function actorArtOriginX(texture,frame){
 if(!Object.hasOwn(X_OFFSETS,texture)||typeof frame!=='string')return .5;
 const walking=texture.startsWith('premium-walk-');
 const heading=walking?/^(e|se|s|sw|w|nw|n|ne)-[0-3]$/.exec(frame)?.[1]:frame;
 const index=HEADINGS.indexOf(heading);
 return index<0?.5:.5+X_OFFSETS[texture][index]/256;
}
