// Stable read-only projection of fictional market rows. Availability refers
// to the seller, never the number of copies in the player's inventory.
export function sortMarketRows(rows,sort='catalog'){
 const result=[...rows];
 if(sort==='price-asc')result.sort((a,b)=>a.price-b.price);
 if(sort==='price-desc')result.sort((a,b)=>b.price-a.price);
 if(sort==='availability')result.sort((a,b)=>b.vendor-a.vendor);
 return result;
}
