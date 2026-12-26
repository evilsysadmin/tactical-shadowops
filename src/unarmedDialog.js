// Leaving base without a single round is allowed, but never by accident.
export function unarmedWarning(names){
 const who=names.join(' y ');
 return {title:'Vas a desplegar sin munición',text:who+(names.length>1?' salen':' sale')+' sin una sola bala: no '+(names.length>1?'podrán':'podrá')+' disparar, ni siquiera a las cámaras. Quedan el sigilo, los derribos y lo que '+(names.length>1?'encuentren':'encuentre')+' allí. ¿Te parece bien?'};
}
export function confirmUnarmed(names,onDeploy,doc=document){
 const {title,text}=unarmedWarning(names),dialog=doc.createElement('dialog');dialog.id='unarmed-dialog';dialog.setAttribute('aria-labelledby','unarmed-title');dialog.setAttribute('aria-describedby','unarmed-text');
 const box=doc.createElement('i'),head=doc.createElement('h2'),body=doc.createElement('p'),row=doc.createElement('div'),back=doc.createElement('button'),go=doc.createElement('button');
 box.setAttribute('aria-hidden','true');head.id='unarmed-title';head.textContent=title;body.id='unarmed-text';body.textContent=text;
 back.type=go.type='button';back.textContent='Revisar equipo';back.dataset.unarmed='back';go.textContent='Desplegar así';go.dataset.unarmed='deploy';
 back.onclick=()=>dialog.close();go.onclick=()=>{dialog.close();onDeploy();};
 dialog.addEventListener('close',()=>dialog.remove());
 row.append(back,go);dialog.append(box,head,body,row);doc.body.append(dialog);dialog.showModal();back.focus();return dialog;
}
