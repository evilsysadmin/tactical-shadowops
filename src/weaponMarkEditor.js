import {WEAPON_TAGS} from './weaponTag.js';
// Inline editor for a unit's alias and colour tag, inside its service record.
// Unidentified units take a tag only: their name is not known yet.
export function weaponMarkEditor(doc,{serial,nickname='',tag='',allowName=true,disabled=false,onSave}){
 const node=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const root=node('div','depot-mark');
 const toggle=node('button','secondary depot-action',allowName?(nickname||tag?'Cambiar alias o marca':'Bautizar o marcar'):(tag?'Cambiar marca':'Marcar con color'));
 toggle.type='button';toggle.disabled=disabled;toggle.dataset.renameSerial=String(serial);toggle.setAttribute('aria-expanded','false');
 const form=node('form','depot-mark-editor');form.hidden=true;form.dataset.markSerial=String(serial);
 let input=null;
 if(allowName){
  const label=node('label','depot-mark-field');label.append(node('span','','Alias'));
  input=node('input');input.type='text';input.maxLength=32;input.value=nickname;input.placeholder='Sin alias';input.autocomplete='off';input.spellcheck=false;input.dataset.markName='';
  label.append(input);form.append(label);
 }
 const swatches=node('div','depot-mark-swatches');swatches.setAttribute('role','radiogroup');swatches.setAttribute('aria-label','Marca de color');
 let chosen=tag;
 const options=[{id:'',label:'Sin marca',color:''},...WEAPON_TAGS];
 const buttons=options.map(option=>{
  const b=node('button','depot-mark-swatch');b.type='button';b.dataset.markTag=option.id;b.title=option.label;b.setAttribute('aria-label',option.label);b.setAttribute('role','radio');
  if(option.color)b.style.setProperty('--tag',option.color);
  b.onclick=()=>{chosen=option.id;sync();};return b;
 });
 const sync=()=>buttons.forEach(b=>b.setAttribute('aria-checked',String(b.dataset.markTag===chosen)));
 sync();swatches.append(...buttons);form.append(swatches);
 const actions=node('div','depot-mark-actions');
 const save=node('button','depot-action','Guardar');save.type='submit';save.dataset.markSave='';
 const cancel=node('button','secondary depot-action','Cancelar');cancel.type='button';
 actions.append(save,cancel);form.append(actions);
 const open=value=>{form.hidden=!value;toggle.setAttribute('aria-expanded',String(value));if(value)(input??buttons[0]).focus();else toggle.focus();};
 toggle.onclick=()=>open(form.hidden);
 cancel.onclick=()=>{if(input)input.value=nickname;chosen=tag;sync();open(false);};
 form.onsubmit=event=>{event.preventDefault();onSave?.({nickname:input?input.value:nickname,tag:chosen});};
 root.append(toggle,form);return root;
}
