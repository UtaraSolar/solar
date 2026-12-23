
const valid=['quotation','roi','credit','ag'],origin=location.origin+'/tour-case',site=location.origin;
const paths={quotation:'/quotation/workbench-demo30',roi:'/roi/index-demo30',credit:'/instalment/index-demo30',ag:'/ag-beta/agreement/index-demo30'};
const words={zh:['报价','回本','分期','合约检查','正在准备工具样本…','样本暂时无法打开','重试','虚构案例 · 不保存、不上传'],en:['Quote','Payback','Instalments','AG check','Preparing the tool demo…','This demo is unavailable','Retry','Fictional case · nothing is saved or uploaded'],ms:['Sebut harga','Balik modal','Ansuran','Semakan AG','Menyediakan demo…','Demo tidak tersedia','Cuba lagi','Kes rekaan · tiada simpanan atau muat naik']};
const key='spower:synthetic-tool:v1';
export function createStations(root){
 const rail=document.createElement('ol');rail.className='flow7-progress';rail.setAttribute('aria-label','Stations');
 const surface=document.createElement('div');surface.className='flow7-surface'
 const status=document.createElement('div');status.className='flow7-stage-status';status.setAttribute('role','status');
 const note=document.createElement('span'),retry=document.createElement('button');retry.type='button';status.append(note,retry);surface.append(status);root.append(rail,surface);
 let owned=null,pending=null,seq=0,timing;
 function kill(w){if(w?.frame){w.frame.remove();w.frame=null}}
 function stop(){kill(owned);kill(pending);owned=pending=null;clearTimeout(timing);delete surface.dataset.stage;}
 function allowed(s){return s&&valid.includes(s.station)&&['zh','en','ms'].includes(s.lang)&&[0,1].includes(s.plan)&&[36,60].includes(s.months)&&[0,1,2].includes(s.bill)}
 // The wanted step is remembered until the tool says it is ready.
 function step(i){if(!owned)return;owned.step=i;if(surface.dataset.stage==='ready')owned.frame.contentWindow.postMessage({kind:key,type:'step',station:owned.station,index:i},'*')}
 function send(to){if(!to||!to.frame||!to.ready)return;to.seq=++seq;to.frame.contentWindow.postMessage({kind:key,type:'set',station:to.station,plan:to.state.plan,months:to.state.months,bill:to.state.bill,seq:to.seq},"*")}
 function prepare(s){
  const frame=document.createElement('iframe');frame.title=words[s.lang][valid.indexOf(s.station)]+' • Workshop sample';frame.hidden=true;

  frame.setAttribute('sandbox','allow-scripts');
  frame.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; payment 'none'; fullscreen 'none'");
  frame.referrerPolicy='no-referrer';frame.src=origin+paths[s.station]+'?lang='+s.lang;
  const w={frame,station:s.station,state:s,ready:false,seq:0};surface.append(frame);return w;
 }
 function prime(s){s={...s,station:'quotation'};if(location.origin===site&&allowed(s)&&!owned&&!pending)pending=prepare(s);}
 function stateText(s,failed=false){
  const l=words[s.lang],idx=failed?5:4;
  surface.dataset.stage=failed?'failed':'loading';note.textContent=l[idx];retry.hidden=!failed;retry.textContent=l[6];
  retry.onclick=()=>{stop();show(s)};
 }
 function show(s){if(!allowed(s))return;
  if(owned)kill(owned);owned=null;
  if(location.origin===site){
   if(pending?.station===s.station&&pending.state.lang===s.lang){owned=pending;pending=null;owned.state=s;}
   else{kill(pending);pending=null;owned=prepare(s);}
   owned.frame.hidden=false;
  }
  clearTimeout(timing);stateText(s);
  const l=words[s.lang];rail.replaceChildren(...l.slice(0,4).map((title,i)=>{const x=document.createElement('li');const b=document.createElement('b');b.textContent='0'+(i+1);x.append(b,' '+title);if(i===s.pos)x.setAttribute('aria-current','step');return x}));
  timing=setTimeout(()=>{stateText(s,true)},12000);
  send(owned);
 }
 window.addEventListener('message',e=>{
  if(e.origin!=='null')return;
  const w=[owned,pending].find(unit=>unit?.frame?.contentWindow===e.source);
  const m=e.data;if(!w||!m||m.kind!==key||m.station!==w.station)return;
  if(m.type==='ready'){w.ready=true;if(w===owned)send(w);return}
  if(w!==owned||!w.ready)return;
  if(m.type==='applied'&&m.seq===w.seq){clearTimeout(timing);surface.dataset.stage='ready';step(w.step||0);return}
  if(m.type==='acted'){w.state.onActed?.(m.index);return}
  if(w.station==='ag'&&m.type==='jump'&&[0,1,2].includes(m.index)){w.step=m.index;w.state.onJump?.(m.index);return}
  if(w.station==='quotation'&&m.type==='bill'&&[0,1,2].includes(m.bill)){w.state.bill=m.bill;w.state.onBill?.(m.bill)}
  if(['quotation','roi'].includes(w.station)&&m.type==='plan'&&[0,1].includes(m.plan)){w.state.plan=m.plan;w.state.onPlan?.(m.plan)}
  if(w.station==='credit'&&m.type==='months'&&[36,60].includes(m.months)){w.state.months=m.months;w.state.onMonths?.(m.months)}
 });
 window.addEventListener('pagehide',stop);
 return {stop,show,prime,step};
}

