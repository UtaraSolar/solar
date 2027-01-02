// 住宅／商业 switch of the quotation centre. The residential page is not touched: in commercial mode it is only hidden, and the
// commercial part is loaded the first time it is chosen. Both parts live in shadow roots, so the page's own style sheets do not reach them.
const root=document.documentElement,app=document.getElementById('quote-app'),KEY='spower:quote-kind';
const say=(zh,en,ms)=>root.lang==='ms'?ms:root.lang.startsWith('en')?en:zh;
let kind='home',ui=null,free=null,part='';try{const k=localStorage.getItem(KEY);if(k==='ci'||k==='free')kind=k}catch{}
const bar=document.createElement('div'),box=document.createElement('div'),mix=document.createElement('div');bar.id='ci-switch';box.id='ci-box';mix.id='mix-box';box.hidden=mix.hidden=true;
// The one-page residential PDF is a picture of the page (html2canvas), which cannot read colours inside our shadow roots: keep out of it.
for(const x of [bar,box,mix])x.setAttribute('data-html2canvas-ignore','');
const css=document.createElement('style');css.textContent='#ci-switch{display:block;width:min(1320px,calc(100% - 32px));margin:16px auto 0}#ci-box,#mix-box{display:block;width:min(1320px,calc(100% - 32px));margin:14px auto 40px}#ci-switch[hidden],#ci-box[hidden],#mix-box[hidden]{display:none!important}html[data-ci] body #quote-app#quote-app#quote-app#quote-app .app-shell>:is(.workspace,.status-message){display:none!important}@media print{#ci-switch,#ci-box,#mix-box{display:none!important}}';document.head.append(css);
const s=bar.attachShadow({mode:'open'});
s.innerHTML=`<style>div{position:relative;display:inline-grid;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:12px;background:var(--q-field,#090b20);border:1px solid var(--q-line,#ffffff24)}
i{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:9px;background:var(--q-gold,#f6ce89);transition:transform .38s cubic-bezier(.34,1.35,.64,1)}div[data-on=ci] i{transform:translateX(100%)}div[data-on=free] i{transform:translateX(200%)}div.two{grid-template-columns:1fr 1fr}div.two i{width:calc((100% - 8px)/2)}button[hidden]{display:none}
button{position:relative;min-height:44px;min-width:112px;padding:0 20px;border:0;background:none;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;color:var(--q-text,#f5f7fa);cursor:pointer;border-radius:9px;transition:color .2s,transform .12s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button[aria-pressed=true]{color:#1c1508}button:active{transform:scale(.96)}button:focus-visible{outline:2px solid var(--q-text,#fff);outline-offset:2px}
@media(max-width:600px){div{display:grid}button{min-width:0;padding:0 6px}}@media(prefers-reduced-motion:reduce){i,button{transition:none}}</style><div role="group"><i></i><button type="button" data-k="home"></button><button type="button" data-k="ci"></button><button type="button" data-k="free"></button></div>`;
const seg=s.querySelector('div'),buttons=[...s.querySelectorAll('button')];
for(const b of buttons)b.onclick=()=>{kind=b.dataset.k;try{localStorage.setItem(KEY,kind)}catch{}draw()};
// The switch belongs to "new quotation" and "records"; the product and settings tabs are shared. The first and the clock tab are found by place in the row.
const tab=()=>{const list=[...app.querySelectorAll('.top-tabs button')],on=list.find(b=>b.classList.contains('active'));return!on?'':on===list[0]?'new':/◷/.test(on.textContent)?'records':''};
async function draw(){
 const shell=app.querySelector('.app-shell'),nav=shell?.querySelector(':scope>.top-tabs');if(!nav)return;
 if(bar.previousElementSibling!==nav||box.parentElement!==shell||mix.parentElement!==shell){nav.after(bar);shell.append(box,mix)}
 part=tab();bar.hidden=!part;
 // The free calculator keeps no records, so the records tab shows only the two kinds that do.
 const now=kind==='free'&&part==='records'?'home':kind;seg.dataset.on=now;seg.classList.toggle('two',part==='records');buttons[2].hidden=part==='records';seg.setAttribute('aria-label',say('报价种类','Quotation type','Jenis sebut harga'));
 const words=[say('住宅','Residential','Kediaman'),say('商业','Commercial','Komersial'),say('自由组合','Free mix','Gabungan')];buttons.forEach((b,i)=>{if(b.textContent!==words[i])b.textContent=words[i];b.setAttribute('aria-pressed',String(b.dataset.k===now))});
 const on=now==='ci'&&!!part,open=now==='free'&&!!part;root.toggleAttribute('data-ci',on||open);root.toggleAttribute('data-mix',open);box.hidden=!on;mix.hidden=!open;
 if(open&&!free){if(!mix.shadowRoot){const r=mix.attachShadow({mode:'open'});r.innerHTML='<p style="color:var(--q-sub,#b9c4d0);padding:40px 0;text-align:center"></p>';r.firstChild.textContent=say('正在打开自由组合…','Opening the free mix…','Membuka gabungan bebas…')}
  try{free=await import('./free-ui.mjs?v=1');free.mount(mix.shadowRoot)}catch(e){console.error(e);if(mix.shadowRoot.firstChild)mix.shadowRoot.firstChild.textContent=say('打不开，请检查网络后重新整理。','Could not open. Check the connection and reload.','Tidak dapat dibuka. Semak sambungan dan muat semula.')}}
 if(!on)return;
 if(!ui){if(!box.shadowRoot){const r=box.attachShadow({mode:'open'});r.innerHTML='<p style="color:var(--q-sub,#b9c4d0);padding:40px 0;text-align:center"></p>';r.firstChild.textContent=say('正在打开商业报价…','Opening the commercial quotation…','Membuka sebut harga komersial…')}
  try{ui=await import('./ci-ui.mjs?v=10');ui.mount(box.shadowRoot,()=>{app.querySelector('.top-tabs button')?.click()})}catch(e){console.error(e);box.shadowRoot.firstChild.textContent=say('打不开，请检查网络后重新整理。','Could not open. Check the connection and reload.','Tidak dapat dibuka. Semak sambungan dan muat semula.');return}}
 ui.show(part);
}
// A home plan turned into a commercial one, or the full proposal asked for in commercial mode. The home page only sends the plan's own data.
const toCi=async work=>{kind='ci';try{localStorage.setItem(KEY,kind)}catch{}if(tab()!=='new')app.querySelector('.top-tabs button')?.click();await draw();for(let i=0;i<80&&(!ui||box.hidden);i++)await new Promise(d=>setTimeout(d,100));if(ui&&!box.hidden)work()};
document.addEventListener('spower-to-ci',e=>{const d=structuredClone(e.detail);toCi(()=>d.full?ui.full():ui.take(d))});
document.addEventListener('click',e=>{if(root.hasAttribute('data-ci')&&e.target.closest?.('#open-full-proposal')){e.stopImmediatePropagation();e.preventDefault();if(root.hasAttribute('data-mix')){free?.noPdf();return}toCi(()=>ui.full())}},true);
let queued=false;const soon=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;const p=tab();if(p!==part||bar.parentElement!==app.querySelector('.app-shell')||box.parentElement!==bar.parentElement||mix.parentElement!==bar.parentElement)draw()})}};
new MutationObserver(soon).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['lang']});draw();
