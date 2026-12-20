/* Presentation adapter. Original select/change handlers remain the source of truth. */
(()=>{
 const sources=new Map();let active=null,returnFocus=null;
 const en=()=>document.documentElement.lang==='en';
 const dialog=document.createElement('dialog');dialog.className='picker-beta-dialog';
 const head=document.createElement('div');head.className='picker-beta-head';
 const title=document.createElement('h2');title.id='pickerBetaTitle';dialog.setAttribute('aria-labelledby',title.id);
 const close=document.createElement('button');close.type='button';close.onclick=()=>dialog.close();head.append(title,close);
 const search=document.createElement('input');search.type='search';search.maxLength=150;
 const list=document.createElement('div');list.className='picker-beta-list';dialog.append(head,search,list);document.body.append(dialog);
 function draw(){
  list.replaceChildren();if(!active)return;const query=search.value.toLowerCase().trim();let lastGroup=null,count=0;
  for(const option of active.options){if(option.disabled||!option.textContent.toLowerCase().includes(query))continue;
   const group=option.parentElement.tagName==='OPTGROUP'?option.parentElement.label:(en()?'Other options':'其他选项');
   if(group!==lastGroup){const h=document.createElement('h3');h.textContent=group;list.append(h);lastGroup=group}
   const button=document.createElement('button');button.type='button';button.className='picker-beta-option';button.textContent=option.textContent;button.setAttribute('aria-pressed',String(option.selected));
   button.onclick=()=>{active.value=option.value;active.dispatchEvent(new Event('change',{bubbles:true}));sync();dialog.close()};list.append(button);count++;
  }
  if(!count){const empty=document.createElement('p');empty.textContent=en()?'No matching options. Try another keyword.':'没有匹配选项，请换个关键词。';list.append(empty)}
 }
 search.oninput=draw;dialog.addEventListener('close',()=>{returnFocus?.focus();active=null});
 function sync(){for(const [select,button]of sources){const text=select.selectedOptions[0]?.textContent||'';if(button.textContent!==text+' ▾')button.textContent=text+' ▾';button.disabled=select.disabled;button.setAttribute('aria-label',select.getAttribute('aria-label')||text)}}
 function scan(){
  document.querySelectorAll('#panelModelPicker,#inverterModelPicker,#microModel2Picker,#hybridModelPicker,#pcsModelPicker,#apStorageMode,#batteryModelPicker,#systemType,#clauseSection').forEach(select=>{
   if(sources.has(select))return;const button=document.createElement('button');button.type='button';button.className='picker-beta-trigger';button.setAttribute('aria-haspopup','dialog');
   select.classList.add('picker-beta-source');select.after(button);sources.set(select,button);
   select.addEventListener('change',sync);
   button.onclick=()=>{active=select;returnFocus=button;title.textContent=select.getAttribute('aria-label')||(en()?'Choose an option':'选择选项');close.textContent=en()?'Close':'关闭';search.placeholder=en()?'Search brand, model or section…':'搜索品牌、型号或章节…';search.setAttribute('aria-label',en()?'Search options':'搜索选项');search.value='';draw();dialog.showModal();search.focus()};
  });sync();
 }
 window.addEventListener('ag-equipment-ui-sync',sync);
 new MutationObserver(scan).observe(document.querySelector('main'),{childList:true,subtree:true});
 new MutationObserver(()=>{sync();if(dialog.open)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});scan();
})();
