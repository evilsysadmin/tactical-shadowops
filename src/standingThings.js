// Cars, wagons, racks: the plan marks their squares as solid, like a wall, but
// they stand on a floor and nobody built them. For the eyes only: they still
// stop people, shots and sight exactly as the plan says.
export function standingCells(sim){
 const out=new Set();for(const b of sim?.builtins??[])for(let n=0;n<(b.span||1);n++)out.add((b.x+n)+','+b.y);return out;
}
export function builtCell(sim){const things=standingCells(sim);return things.size?(x,y)=>{const c=sim.cell(x,y);return c==='#'&&things.has(x+','+y)?'.':c;}:sim.cell;}
