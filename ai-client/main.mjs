import { enabled, endpoint, translate as t, language } from './config.mjs';
import { mountQuotaPanel } from '../ai-service/dashboard.mjs';

if (enabled) {
  let panel;
  const confirmChange = message => new Promise(resolve => {
    const dialog=document.createElement('dialog'); dialog.id='aiPolicyConfirm';
    const heading=document.createElement('h2'); heading.textContent=t('确认 AI 设置','Confirm AI settings');
    const body=document.createElement('p'); body.textContent=message;
    const cancel=document.createElement('button'),confirm=document.createElement('button');
    cancel.type=confirm.type='button'; cancel.textContent=t('取消','Cancel'); confirm.textContent=t('确认保存','Save changes');
    let approved=false; cancel.onclick=()=>dialog.close(); confirm.onclick=()=>{approved=true;dialog.close();};
    dialog.addEventListener('close',()=>{dialog.remove();resolve(approved);},{once:true});
    dialog.append(heading,body,cancel,confirm); document.body.append(dialog); dialog.showModal(); cancel.focus();
  });
  window.openSpowerAIAdmin = () => {
    if (!window.__v2?.IS_ADMIN || !window.__v2?.ME) return;
    let dialog = document.getElementById('aiAdminDialog');
    if (!dialog) {
      dialog=document.createElement('dialog'); dialog.id='aiAdminDialog';
      const close=document.createElement('button'); close.type='button'; close.id='aiAdminClose'; close.textContent='关闭 / Close'; close.onclick=()=>dialog.close();
      const host=document.createElement('div'); host.id='aiAdminHost'; dialog.append(close,host); document.body.append(dialog);
      dialog.addEventListener('close',()=>{panel?.destroy(); panel=null;});
    }
    panel?.destroy();
    panel=mountQuotaPanel(document.getElementById('aiAdminHost'),{language:language(),endpoint:endpoint+'/api/ai/admin',token:async()=>window.__v2?.ME?.getIdToken(),confirmChange});
    dialog.showModal();
  };
  window.addEventListener('spower-auth-change',()=>{document.getElementById('aiPolicyConfirm')?.close();document.getElementById('aiAdminDialog')?.close();});
}
