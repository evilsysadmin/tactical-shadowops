// Visual projection of current abstract capacity; no extra mutable coordinates.
// Larger objects occupy contiguous display cells, with existing rules authoritative.
export function containerCells(zone,items){
 const columns=zone.id==='backpack'?4:zone.capacity, cells=[];
 const ordered=[...items].sort((a,b)=>b.load-a.load);
 let occupied=0;
 for(const item of ordered){
  if(item.load<=0||item.load>columns||occupied+item.load>zone.capacity)continue;
  cells.push({item,span:item.load});occupied+=item.load;
 }
 const reserved=Math.min(zone.reserved,zone.capacity-occupied);
 for(let i=0;i<reserved;i++){cells.push({reserved:true,span:1});occupied++;}
 while(occupied<zone.capacity){cells.push({span:1});occupied++;}
 return {columns,cells};
}
