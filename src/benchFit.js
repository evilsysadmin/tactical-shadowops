import {weaponDefinition} from './loadout.js';
// Every drawing fills its own frame differently, so equal frames give unequal
// weapons. These are the edges of the weapon inside each picture:
// [frame width/height, left, right, top, bottom], as fractions of the frame.
export const WEAPON_EDGES=Object.freeze({
 'glock17':[1.875,0.169,0.831,0.047,0.953],
 'p226':[1.875,0.154,0.844,0.039,0.953],
 'mp5':[1.875,0.094,0.904,0.047,0.949],
 'sidearm':[1.875,0.146,0.854,0.051,0.949],
 'beretta-92fs-22':[1.875,0.146,0.854,0.051,0.949],
 'kyonshang':[1.421,0.071,0.932,0.064,0.923],
 'star-bm':[1.421,0.110,0.872,0.097,0.904],
 'torque-38':[1.421,0.118,0.887,0.164,0.839],
 'cobre-9':[1.421,0.068,0.934,0.083,0.915],
 'beretta-81':[1.421,0.220,0.780,0.250,0.806],
 'rata-9':[1.421,0.126,0.887,0.174,0.861],
 'usp':[1.875,0.150,0.848,0.031,0.969],
 'p90':[1.875,0.017,0.983,0.133,0.863],
 'mp7':[1.875,0.019,0.983,0.031,0.961],
 'veil-4':[1.875,0.146,0.852,0.031,0.965],
 'uzi':[1.875,0.077,0.967,0.074,0.922],
 'r870':[1.875,0.017,0.983,0.348,0.648],
 'zabala-12':[1.875,0.017,0.981,0.191,0.809],
 'ak47':[1.875,0.017,0.983,0.222,0.778],
 'scar-l':[1.875,0.017,0.983,0.154,0.846],
 'five-seven':[1.875,0.092,0.908,0.031,0.969],
 'tt33':[1.875,0.060,0.938,0.031,0.969],
 'makarov':[1.875,0.117,0.881,0.031,0.969],
 'ucp':[1.875,0.071,0.927,0.031,0.969],
 'cpw':[1.875,0.054,0.944,0.031,0.969],
 'm4a1':[1.875,0.017,0.983,0.195,0.801],
 'g36c':[1.875,0.017,0.983,0.141,0.859],
 'sks':[1.875,0.017,0.983,0.277,0.719],
 'vz58':[1.875,0.017,0.983,0.188,0.809],
 'spas12':[1.875,0.017,0.983,0.258,0.738],
 'beretta-950':[1.875,0.119,0.881,0.031,0.969],
 'baby-25':[1.875,0.117,0.881,0.031,0.969],
 'ppk':[1.875,0.115,0.885,0.031,0.969],
 'sw-10':[1.875,0.056,0.942,0.031,0.969],
 'detective':[1.875,0.154,0.844,0.031,0.969],
 'cz82':[1.875,0.119,0.879,0.031,0.969],
 'aps':[1.875,0.048,0.952,0.031,0.969],
 'cz52':[1.875,0.033,0.967,0.031,0.969],
 'ppsh':[1.875,0.017,0.983,0.219,0.781],
 'ruger-57':[1.875,0.069,0.929,0.031,0.969],
});
// The bench box, and the length each kind of weapon takes of its width.
const BOX=1.876,LENGTH=Object.freeze({pistols:.58,smgs:.72,shotguns:.94,rifles:.96}),TALLEST=.84,REST=.93;
// Scale and shift that bring a drawing to its kind's length, centred and
// resting on the mat. Null when there is no measured drawing.
export function benchFit(id){
 const edges=Object.hasOwn(WEAPON_EDGES,id)?WEAPON_EDGES[id]:null,length=LENGTH[weaponDefinition(id)?.category];
 if(!edges||!length)return null;
 const [ratio,left,right,top,bottom]=edges,frameW=Math.min(1,ratio/BOX),frameH=Math.min(1,BOX/ratio);
 const width=(right-left)*frameW,height=(bottom-top)*frameH,scale=Math.min(length/width,TALLEST/height);
 return {scale,x:-((left+right)/2-.5)*frameW*scale,y:REST-.5-(bottom-.5)*frameH*scale,width:width*scale,height:height*scale};
}
