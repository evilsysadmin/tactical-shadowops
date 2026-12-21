// Stock counts («2 en propiedad · 0 asignadas · 2 libres») wrap only
// between counts, never between a number and its word. The text content
// stays exactly the joined line.
export const STOCK_COUNT_SEPARATOR=' · ';
export function renderStockCounts(node,parts){
 const doc=node.ownerDocument;
 node.replaceChildren();
 parts.forEach((part,i)=>{
  if(i)node.append(doc.createTextNode(STOCK_COUNT_SEPARATOR));
  const span=doc.createElement('span');span.className='stock-count';span.textContent=part;node.append(span);
 });
 return node;
}
