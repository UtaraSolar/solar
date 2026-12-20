/* Explicit, keyboard-accessible confirmations. Acknowledgements are never saved. */
(function(){
 'use strict';
 let active=false;
 window.AGConfirm=Object.freeze({ask({title,message,items=[],acknowledgement,confirmLabel,cancelLabel}){
  if(active)return Promise.resolve(false);
  active=true;
  return new Promise(resolve=>{
   const node=(tag,value)=>{const el=document.createElement(tag);if(value)el.textContent=value;return el;};
   const dialog=node('dialog');dialog.id='agConfirm';dialog.className='ag-confirm';
   const heading=node('h2',title);heading.id='agConfirmTitle';dialog.setAttribute('aria-labelledby',heading.id);
   const description=node('p',message);description.id='agConfirmMessage';dialog.setAttribute('aria-describedby',description.id);
   dialog.append(heading,description);
   if(items.length){const list=node('div');list.className='confirmation-changes';
    for(const item of items){const entry=node('article');entry.append(node('strong',item.title),node('p',item.before),node('p',item.after));list.append(entry);}
    dialog.append(list);
   }
   const label=node('label'),checkbox=node('input');checkbox.type='checkbox';checkbox.id='agConfirmCheck';
   if(acknowledgement){label.className='confirmation-check';label.append(checkbox,node('span',acknowledgement));dialog.append(label);}
   const actions=node('div');actions.className='confirmation-actions';
   const cancel=node('button',cancelLabel),accept=node('button',confirmLabel);cancel.type=accept.type='button';accept.id='agConfirmAccept';accept.className='primary';accept.disabled=!!acknowledgement;
   checkbox.onchange=()=>accept.disabled=!checkbox.checked;
   let approved=false;cancel.onclick=()=>dialog.close();accept.onclick=()=>{if(acknowledgement&&!checkbox.checked)return;approved=true;dialog.close();};
   dialog.addEventListener('close',()=>{dialog.remove();active=false;resolve(approved);},{once:true});
   actions.append(cancel,accept);dialog.append(actions);document.body.append(dialog);dialog.showModal();cancel.focus();
  });
 }});
})();
