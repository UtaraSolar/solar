document.addEventListener('DOMContentLoaded',()=>{
 const $=s=>document.querySelector(s),el=(tag,cls,html)=>{const x=document.createElement(tag);x.className=cls;x.innerHTML=html;return x};
 const nav=$('.steps'),tools=$('.top-actions'),drawer=el('dialog','drawer','<button class="close">×</button><h2>草稿管理 · Drafts</h2>');
 document.body.append(drawer);drawer.append($('.nav-footer'));drawer.querySelector('.close').onclick=()=>drawer.close();
 drawer.addEventListener('click',e=>{if(e.target.closest('.nav-footer button'))drawer.close()});
 const btn=el('button','draftToggle','草稿管理');btn.onclick=()=>drawer.showModal();tools.prepend(btn);
 $('.brand').innerHTML='<b>SPOWER</b><span>Agreement Studio</span><i>3.0 PREVIEW</i>';
 const side=$('.summary'),box=el('section','sheetbox','<header><b></b><small>LIVE</small></header><article><div class="mast">SPOWER <small>SOLAR ENERGY</small></div><h3>Solar Installation<br>Agreement</h3><div class="meta"></div><div class="info"></div><footer>SCHEDULE I <span>• &nbsp; DRAFT</span></footer></article><div class="progress"><span></span><meter></meter></div></section>');
 side.prepend(box);
 const tabs=el('div','tabs','<button>填写</button><button>摘要与导出</button>');nav.after(tabs);
 const show=v=>document.body.classList.toggle('viewSheet',v);tabs.children[0].onclick=()=>show(false);tabs.children[1].onclick=()=>show(true);nav.onclick=()=>show(false);
 const rows=[['custName','Customer'],['icNo','ID / Registration'],['address','Installation site'],['sysSize','Capacity',' kWp'],['panelModel','Solar panels'],['inverterModel','Inverter'],['sysPrice','Price','', 'RM '],['salesName','Authorised signer']];
 const info=box.querySelector('.info');for(const [,name] of rows)info.append(el('div','line','<span>'+name+'</span><b></b>'));
 const restore=()=>{if(side.parentElement===document.body)$('.workspace').append(side);const details=$('#agExportDetails');if(details)details.open=true};
 new MutationObserver(restore).observe(document.body,{childList:true});
 window.addEventListener('resize',()=>requestAnimationFrame(restore));setTimeout(restore,200);
 function update(){
 const en=document.documentElement.lang.startsWith('en'),val=id=>$('#'+id)?.value?.trim()||'';
 btn.textContent=en?'Drafts':'草稿管理';tabs.children[0].textContent=en?'Edit':'填写';tabs.children[1].textContent=en?'Review & export':'摘要与导出';
 box.querySelector('header b').textContent=en?'Live summary · Not the final PDF':'实时摘要 · 非正式 PDF';
 box.querySelector('.meta').textContent=(val('invoiceNo')||'SP —')+'   /   '+val('agreeDateIso');
 let n=0;rows.forEach(([id,,unit='',prefix=''],i)=>{const v=val(id);if(v)n++;info.children[i].lastChild.textContent=v?prefix+v+unit:'—'});
 box.querySelector('meter').max=rows.length;box.querySelector('meter').value=n;box.querySelector('.progress span').textContent=(en?'Summary fields ':'摘要资料 ')+n+' / '+rows.length;
 }
 for(const name of ['input','change','click'])document.addEventListener(name,()=>requestAnimationFrame(update));
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
});
