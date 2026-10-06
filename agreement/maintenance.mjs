// Read only the public maintenance document. No employee login or CRM access.
const url='https://firestore.googleapis.com/v1/projects/spower-crm/databases/(default)/documents/settings/maintenance';
const layer=document.createElement('section');
layer.id='agMaintenance';layer.hidden=true;layer.setAttribute('role','alert');
const box=document.createElement('div'),icon=document.createElement('div'),title=document.createElement('h1'),message=document.createElement('p'),home=document.createElement('a');
icon.textContent='⚙';icon.className='maintenance-gear';home.href='../#home';
box.append(icon,title,message,home);layer.append(box);document.body.append(layer);
let active=false,busy=false,custom='';
function render(){
 const en=document.documentElement.lang==='en'||window.curLang==='en';
 title.textContent=en?'System maintenance in progress':'系统正在维修';
 message.textContent=custom||(en?'Please try again when maintenance is complete. Your existing form has not been cleared.':'请在维修完成后再使用。你已填写的资料不会被清空。');
 home.textContent=en?'Return to main site':'返回主站';layer.hidden=!active;
 for(const element of document.querySelectorAll('body > header, body > main'))element.inert=active;
}
async function check(){
 if(busy||document.hidden)return;busy=true;
 try{
  const response=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
  if(response.status===404){active=false;custom='';render();return;}
  if(!response.ok)throw Error('maintenance unavailable');
  const data=await response.json();active=data.fields?.active?.booleanValue===true;
  custom=typeof data.fields?.message?.stringValue==='string'?data.fields.message.stringValue.slice(0,1000):'';
  render();
 }catch{ /* Keep the last known state; an outage must not unlock an active notice. */ }
 finally{busy=false;}
}
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
render();check();setInterval(check,15000);
