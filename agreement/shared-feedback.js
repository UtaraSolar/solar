/* Shared feedback form; no access to customer fields or drafts. */
(()=>{
 const bar=document.querySelector('.top-actions');if(!bar)return;
 const origin='https://spower-tools.pages.dev';
 const button=document.createElement('button');button.type='button';button.className='ag-feedback-link';
 const dialog=document.createElement('dialog');dialog.className='ag-feedback-dialog';
 const close=document.createElement('button');close.type='button';close.className='ag-feedback-close';
 const frame=document.createElement('iframe');frame.title='SPOWER Feedback / 意见反馈';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');
 const lang=()=>document.documentElement.lang.startsWith('en')?'en':'zh';
 const labels=()=>{button.textContent=lang()==='en'?'Feedback':'意见反馈';close.textContent=lang()==='en'?'Close':'关闭';dialog.setAttribute('aria-label',button.textContent);if(frame.src)frame.contentWindow?.postMessage({lang:lang()},origin)};
 button.onclick=()=>{if(!frame.src)frame.src=origin+'/feedback/?tool=ag&lang='+lang();dialog.showModal();close.focus()};
 close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>button.focus());
 frame.addEventListener('load',labels);dialog.append(close,frame);document.body.append(dialog);bar.append(button);
 new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});labels();
})();
