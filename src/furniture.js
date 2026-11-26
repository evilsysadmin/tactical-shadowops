// World-space footprints shared by collision geometry and interior art.
// Coordinates x/y below identify the original tile; width/height are actual extents.
export const FURNITURE=Object.freeze([
 {x:13,y:2,frame:'desk',w:.82,h:.86},
 {x:3,y:7,frame:'crate',w:.38,h:.38},
 {x:13,y:10,frame:'cabinet',w:.48,h:.82},
 {x:14,y:10,frame:'server',w:.62,h:.82},
 // Tall cabinets double as hiding spots; server racks as machinery.
 {x:1,y:5,frame:'cabinet',w:.48,h:.82},
 {x:18,y:3,frame:'cabinet',w:.48,h:.82},
 {x:18,y:9,frame:'cabinet',w:.48,h:.82},
 {x:1,y:11,frame:'cabinet',w:.48,h:.82},
 {x:9,y:10,frame:'server',w:.62,h:.82},
 {x:9,y:11,frame:'server',w:.62,h:.82}
].map(Object.freeze));
export function furnitureBounds(p){
 if(!Number.isFinite(p.w)||!Number.isFinite(p.h)||p.w<=0||p.h<=0||p.w>1||p.h>1)throw new RangeError('Invalid furniture footprint');
 return {x:p.x+(1-p.w)/2,y:p.y+(1-p.h)/2,w:p.w,h:p.h,kind:'furniture',frame:p.frame};
}
