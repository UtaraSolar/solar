document.addEventListener('DOMContentLoaded',()=>{
const $=s=>document.querySelector(s),body=document.body;
const make=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const back=make('button','backHome',''),review=make('button','reviewRoute',''),save=make('button','quickSave','');
$('.top-actions').prepend(save);
$('.steps').append(review);
const side=$('.summary'),reviewBody=make('section','reviewBody','<small>05 &nbsp; / &nbsp; REVIEW</small><h2></h2><div></div>');$('.editor').after(reviewBody);
let touched=false,reviewing=false;
const en=()=>document.documentElement.lang.startsWith('en'),t=(cn,eng)=>en()?eng:cn;
function labels(){
 $('.topbar .brand i').textContent='3.0';
 $('.topbar .brand span').textContent=t('安装协议','Agreements');
 $('.studioTitle').textContent=t('协议工作台','Agreement desk');
 $('.studioHint').textContent=t('安装协议 · 正式模板','Agreement · Official template');
 $('.sheetbox .mast').textContent='SPOWER';
 save.textContent=t('保存','Save');review.textContent=t('最终核对','Review');
 $('.reviewBody h2').textContent=t('核对协议资料','Check agreement details');
 $('.tabs button:last-child').textContent=t('资料摘要','Summary');
 $('.sheetbox header b').textContent=t('填写摘要 · 非合同原件','Summary · Not the agreement');
}
function edit(){reviewing=false;body.classList.remove('atHome','reviewing','viewSheet');window.scrollTo(0,0)}
$('.steps').prepend(make('div','railTitle','<span>WORKSPACE</span><h2 class="studioTitle"></h2>'));
$('.steps').append(make('div','railFoot','<div class="solar"></div><div class="studioHint"></div>'));
$('.solar').remove();
const icons=['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a8 5 0 0 1 16 0v2','M5 4h14l3 13H2zM12 4v17M7 21h10M4 10h16','M4 20l1-5L17 3l4 4L9 19zM14 6l4 4','M5 3h14v18H5zM9 8h6M9 12h6M9 16h3','M4 12l5 5L20 6'];
$('.steps').querySelectorAll('button').forEach((b,i)=>b.style.setProperty('--symbol','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="black" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>')+'")'));
const status=make('div','docStatus','');status.role='status';$('.sheetbox').append(status);
const sync=()=>{const n=$('#missingCount').textContent;status.textContent=t('待填必填项：','Required fields left: ')+n};
new MutationObserver(sync).observe($('#missingCount'),{subtree:true,childList:true});sync();
$('.sheetbox article').append(make('div','fold',''));
$('.sheetbox .progress').removeAttribute('aria-live');
const box=$('.sheetbox article');box.tabIndex=0;box.setAttribute('aria-label','Agreement summary');
const same=make('label','same','<input type="checkbox"><span></span>');
const ready=()=>{const addr=$('#icAddress');if(!addr)return;const field=addr.closest('label');field.before(same);
function match(){same.firstChild.checked=!addr.value.trim();field.hidden=same.firstChild.checked;same.lastChild.textContent=t('身份证或注册地址与安装地址相同','Use installation address for registration')}
same.firstChild.onchange=()=>{if(same.firstChild.checked&&addr.value.trim()){if(!confirm(t('清除单独填写的注册地址？','Clear the separate registration address?'))){same.firstChild.checked=false;return}addr.value='';addr.dispatchEvent(new Event('input',{bubbles:true}))}field.hidden=same.firstChild.checked;if(!field.hidden)addr.focus()};
match();document.addEventListener('click',e=>{if(e.target.closest('#language'))same.lastChild.textContent=t('身份证或注册地址与安装地址相同','Use installation address for registration')});
const revealAddress=()=>{if(addr.value.trim()){same.firstChild.checked=false;field.hidden=false}};
addr.addEventListener('input',revealAddress);
document.addEventListener('click',()=>requestAnimationFrame(revealAddress));
new MutationObserver(revealAddress).observe($('#status'),{subtree:true,childList:true})};
ready();
const heading=make('div','deskLabel','<span>AG &nbsp; / &nbsp; 01</span>');$('.editor').prepend(heading);
const title=()=>{let i=[...document.querySelectorAll('#agForm .panel')].findIndex(p=>!p.hidden);heading.textContent='AG  /  0'+(i+1)+'     —     '+['CUSTOMER','SYSTEM','SIGNING','TERMS'][i];};
new MutationObserver(title).observe($('#agForm'),{subtree:true,attributes:true,attributeFilter:['hidden']});title();
save.onclick=()=>$('#saveDraft').click();
document.addEventListener('input',()=>{touched=true;labels()});
function render(){
 const target=$('.reviewBody div');target.replaceChildren();
 for(const [i,p] of [...document.querySelectorAll('#agForm .panel')].entries()){
 const group=make('section','checkGroup','<button></button>');
 group.firstChild.textContent=$('[data-step="'+i+'"]').innerText.replace(/\s+/g,' ')+'   ↗';
 group.firstChild.onclick=()=>{$('[data-step="'+i+'"]').click();edit()};
 for(const field of p.querySelectorAll('.fields .field')){
 if(field.closest('[hidden]:not(.panel)')||field.style.display==='none')continue;
 const input=field.querySelector('input:not([type=hidden]),textarea,select');if(!input||input.disabled)continue;
 const line=make('div','checkRow','<span></span><strong></strong>');
 const key=input.id.replace(/Picker$/,'');
 const names={panelModel:t('太阳能板型号','Panel model'),inverterModel:t('逆变器型号','Inverter model'),batteryModel:t('电池型号','Battery model')};
 line.firstChild.textContent=names[key]||field.querySelector('span')?.textContent||field.firstChild?.textContent||key;
 const value=names[key]?document.getElementById(key)?.value:input.tagName==='SELECT'?input.selectedOptions[0]?.textContent:input.value;
 line.lastChild.textContent=value||'—';group.append(line)
 }
 if(i===3)group.append(t('条款改动：','Clause changes: ')+$('#changeCount').textContent);
 target.append(group);
 }
}
review.onclick=()=>{reviewing=true;body.classList.add('reviewing');body.classList.remove('viewSheet');render();window.scrollTo(0,0)};
document.addEventListener('click',e=>{
 if(e.target.closest('[data-step]')||e.target.closest('#newDraft,#loadDraft,#draftWorkbenchOpen')){edit();if(e.target.closest('#loadDraft,#draftWorkbenchOpen'))touched=true}
 requestAnimationFrame(()=>{labels();step();if(reviewing&&e.target.closest('#language'))render()})
},true);
document.addEventListener('focusin',e=>{if(e.target.closest('#agForm'))editIfNeeded()});
function editIfNeeded(){if(reviewing||body.classList.contains('viewSheet'))edit()}
new MutationObserver(()=>{if($('#agForm [aria-invalid=true]'))editIfNeeded()}).observe($('#agForm'),{subtree:true,attributes:true,attributeFilter:['aria-invalid']});
const final=make('button','goReview','');$('.step-footer').append(final);final.onclick=review.onclick;
for(const node of [$('.sheetbox header b')]){
 new MutationObserver(()=>{const name=node.matches('button')?t('资料摘要','Summary'):t('填写摘要 · 非合同原件','Summary · Not the agreement');if(node.textContent!==name)node.textContent=name}).observe(node,{childList:true})
}
const progress=make('span','goldProgress','');$('#stepLabel').after(progress);
function step(){final.hidden=$('[data-panel="3"]').hidden;final.textContent=t('最终核对 →','Review →');progress.textContent=(1+Number($('.panel:not([hidden])').dataset.panel))+' / 5';sync()}
new MutationObserver(step).observe($('#agForm'),{subtree:true,attributes:true,attributeFilter:['hidden']});step();labels();
const pdfPane=make('section','pdfPane','<div class="pdfBar"><b>PDF</b><button type="button">‹</button><span>—</span><button type="button">›</button><button type="button">⤢</button></div><div class="pdfPaper"></div><div class="pdfNote" role="status"></div>');
$('.sheetbox').before(pdfPane);
const paper=pdfPane.querySelector('.pdfPaper'),note=pdfPane.querySelector('.pdfNote'),[prev,forward,zoom]=pdfPane.querySelectorAll('button');
const modal=make('dialog','pdfFull','');body.append(modal);
let doc,page=1,stamp=0,paint=0,timer,running=false,pending=false,key='',library;
const pages=document.createElement('select');
const follow=make('button','followPage','');
pdfPane.insertBefore(follow,paper);
let auto=true,target='cover',locations={cover:1},intent=0;
function mode(on){
 auto=on;follow.setAttribute('aria-pressed',String(on));
 follow.textContent=on?t('✓ 跟随填写位置','✓ Follow form'):t('已固定页码 · 恢复跟随','Page pinned · Resume following');
}
async function locate(renderNow=true){
 if(!auto||!doc)return;
 const src=doc,which=target,token=++intent;
 if(!locations[which]){
  try{
   for(let i=src.numPages;i>0;i--){
    const text=(await(await src.getPage(i)).getTextContent()).items.map(x=>x.str).join('').replace(/\s/g,'').toUpperCase();
    if(token!==intent||src!==doc||!auto)return;
    if(text.includes('INWITNESSWHEREOF'))locations.sign=i;
    if(text.includes('DESCRIPTIONOFPRODUCTS')||text.startsWith('SCHEDULEI('))locations.system=i;
    if(locations[which])break;
   }
  }catch{return}
 }
 if(src===doc&&auto&&token===intent&&locations[which]&&page!==locations[which]){page=locations[which];controls();if(renderNow)draw()}
}
follow.onclick=()=>{mode(!auto);locate()};
function track(){
 const panel=document.querySelector('#agForm .panel:not([hidden])')?.dataset.panel;
 target=panel==='2'?'sign':panel==='1'||document.activeElement?.id==='icAddress'?'system':panel==='0'?'cover':null;
 if(target)locate();
}
document.addEventListener('focusin',e=>{if(e.target.closest('#agForm'))track()});
new MutationObserver(track).observe($('#agForm'),{attributes:true,subtree:true,attributeFilter:['hidden']});
pdfPane.querySelector('.pdfBar span').replaceWith(pages);
pages.onchange=()=>turn(Number(pages.value)-page);
function controls(){
 mode(auto);
 prev.disabled=!doc||page<=1;forward.disabled=!doc||page>=doc.numPages;
 pages.disabled=!doc;pages.setAttribute('aria-label',t('跳至页码','Go to page'));
 if(doc&&pages.options.length!==doc.numPages)pages.replaceChildren(...Array.from({length:doc.numPages},(_,i)=>new Option((i+1)+' / '+doc.numPages,i+1)));
 pages.value=String(page);
 pdfPane.querySelector('b').textContent=t('PDF 草稿','PDF draft');
 [prev.title,forward.title,zoom.title]=[t('上一页','Previous'),t('下一页','Next'),modal.open?t('收起','Close'):t('放大','Expand')];
 for(const b of [prev,forward,zoom])b.setAttribute('aria-label',b.title);
 zoom.textContent=modal.open?'×':'⤢';
 if($('.tabs button:last-child').textContent!=='PDF')$('.tabs button:last-child').textContent='PDF';
}
async function draw(){
 if(!doc||!paper.clientWidth)return;
 const id=++paint,src=doc,num=page;
 try{
 const pg=await src.getPage(num);if(id!==paint)return;
 const v=pg.getViewport({scale:Math.min(3,Math.max(1.35,paper.clientWidth*1.8/pg.getViewport({scale:1}).width))});
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
 await pg.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
 if(id!==paint||src!==doc)return;
 paper.replaceChildren(canvas);paper.removeAttribute('aria-busy');controls();
 note.textContent=t('仅供核对 · 未完成导出检查','Draft only · Export checks pending');
 }catch(e){if(id===paint){paper.replaceChildren();note.textContent=t('页面加载失败，请重试','Page error. Retry.');retry.hidden=false}}
}
const retry=make('button','pdfRetry','↻');retry.hidden=true;pdfPane.append(retry);
function queue(force=false){
 let next;
 try{next=JSON.stringify([data(),effectiveEdits()])}catch(e){next=String(e)}
 if(next===key&&!force)return;
 key=next;stamp++;paint++;clearTimeout(timer);pending=false;paper.setAttribute('aria-busy','true');
 const stale=doc;doc=null;stale?.destroy().catch(()=>{});controls();retry.hidden=true;
 note.textContent=t('正在更新预览…','Updating preview…');
 timer=setTimeout(start,typing()?Math.min(1800,Math.max(800,cost*4)):350);
}
/* The preview rebuilds the whole agreement, so it waits until typing has really stopped;
   the slower the computer, the longer it waits. The exported file is not affected. */
let cost=0,lastKey=0;
document.addEventListener('keydown',e=>{if(e.target.matches?.('input,textarea'))lastKey=performance.now()},true);
const typing=()=>performance.now()-lastKey<700;
const start=()=>window.requestIdleCallback?requestIdleCallback(()=>build(),{timeout:600}):build();
async function build(){
 if(running){pending=true;return}
 running=true;const id=stamp;
 try{
 const d=data(),edits=effectiveEdits(d);
 const began=performance.now(),blob=await buildAgOfficialPdf(AGCore.values(d));cost=performance.now()-began;
 if(id!==stamp)return;
 library??=await import(new URL('../vendor/ag-pdf-legacy.min.mjs',document.baseURI).href);
 library.GlobalWorkerOptions.workerSrc=new URL('../vendor/ag-pdf-legacy.worker.min.mjs',document.baseURI).href;
 const next=await library.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise;
 if(id!==stamp){await next.destroy();return}
 doc=next;locations={cover:1};page=Math.min(page,doc.numPages);controls();if(auto&&target)await locate(false);if(id===stamp)await draw();
 }catch(e){if(id===stamp){paper.replaceChildren();paper.removeAttribute('aria-busy');note.textContent=t('暂时无法预览：','Preview unavailable: ')+e.message;retry.hidden=false}}
 finally{running=false;if(pending){pending=false;build()}}
}
retry.onclick=()=>queue(true);
function turn(by){if(!doc)return;mode(false);page=Math.max(1,Math.min(page+by,doc.numPages));controls();draw()}
prev.onclick=()=>turn(-1);forward.onclick=()=>turn(1);
zoom.onclick=()=>{if(modal.open)return modal.close();modal.append(pdfPane);modal.showModal();controls();draw()};
modal.onclose=()=>{$('.sheetbox').before(pdfPane);controls();draw();zoom.focus({preventScroll:true})};
new ResizeObserver(()=>draw()).observe(paper);
for(const event of ['input','change','click'])document.addEventListener(event,()=>requestAnimationFrame(()=>{queue();controls()}));
new MutationObserver(()=>queue()).observe($('#status'),{childList:true,subtree:true});
queue();
});
