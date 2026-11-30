// No save or player endpoints until authentication and ownership are defined.
export function healthHandler(ping){
 return async (req,res)=>{
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  const send=(status,body)=>{res.statusCode=status;res.end(JSON.stringify(body));};
  if(req.method!=='GET')return send(405,{status:'method-not-allowed'});
  if(req.url==='/api/health')return send(200,{status:'ok'});
  if(req.url!=='/api/ready')return send(404,{status:'not-found'});
  try{await ping();return send(200,{status:'ready'});}
  catch{return send(503,{status:'unavailable'});}
 };
}
