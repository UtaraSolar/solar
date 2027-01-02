// Adds "take this plan to…" under every calculated plan. Numbers come from the
// calculation itself, never from the text on the card.
const app=document.getElementById('quote-app');
const say=(zh,en,ms)=>{const l=document.documentElement.lang;return l==='ms'?ms:l.startsWith('en')?en:zh};
const style=document.createElement('style');
style.textContent=`.carry-row{margin-top:14px;padding-top:12px;border-top:1px solid #ffffff24}
.carry-row>span{display:block;font-size:12px;opacity:.78;margin-bottom:8px}
.carry-row>div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.carry-row button{min-height:44px;padding:6px 4px;border:1px solid #e9c87d8c;border-radius:10px;background:#ffd98a1a;color:inherit;font:inherit;font-size:14px;font-weight:650;cursor:pointer}
.carry-row button:hover{background:#ffd98a33}.carry-row button:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
@media print{.carry-row{display:none}}`;
document.head.append(style);
const TOOLS=[['roi',()=>say('回本 →','Payback →','Balik modal →')],['credit',()=>say('分期 →','Instalments →','Ansuran →')],['ag',()=>say('协议 →','Agreement →','Perjanjian →')]];
function payload(result,index){
 const plan=result.plans[index],input=result.input,round=n=>Math.round(n);
 return {price:round(plan.original),net:round(plan.final),roi:round(input.paybackNet===false?plan.original:plan.final),annual:round(plan.annual),batteries:plan.batteries,
  battery:plan.batteries?{brand:result.battery?.brand||'',model:result.battery?.model||''}:null,
  panels:result.count,watt:Math.round(result.settings.panelKwp*1000),kwp:Number(result.kwp.toFixed(3)),
  inverter:{brand:result.device.brand||'',model:result.device.model||''},
  customer:{name:(input.name||'').trim(),address:(input.address||'').trim()}};
}
function dress(){
 const section=[...app.querySelectorAll('#results-slot > *')].find(node=>node.quoteResult);
 if(!section)return;
 for(const card of section.querySelectorAll('.plan-card')){
  const index=Number(card.dataset.plan),plan=section.quoteResult.plans[index];
  let row=card.querySelector('.carry-row');
  if(!plan?.available||!(plan.annual>0)){row?.remove();continue}
  if(!row){
   row=document.createElement('div');row.className='carry-row';row.setAttribute('data-html2canvas-ignore','true');
   const label=document.createElement('span'),group=document.createElement('div');
   for(const [tool] of TOOLS){
    const button=document.createElement('button');button.type='button';button.dataset.carry=tool;
    // Read the result at click time: customer details may have been typed later.
    button.onclick=event=>{event.stopPropagation();const live=button.closest('#results-slot > *')?.quoteResult;if(!live)return;
     const data=payload(live,index),field=name=>app.querySelector('[name="'+name+'"],#'+name)?.value.trim();
     data.customer.name=field('name')||data.customer.name;data.customer.address=field('address')||data.customer.address;
     parent.postMessage({type:'spower-carry',tool,data},location.origin)};
    group.append(button);
   }
   row.append(label,group);card.append(row);
  }
  const caption=say('带这套方案去，不用重填','Continue with this plan','Teruskan dengan pelan ini');
  if(row.firstChild.textContent!==caption)row.firstChild.textContent=caption;
  row.querySelectorAll('button').forEach((button,i)=>{const text=TOOLS[i][1]();if(button.textContent!==text)button.textContent=text});
 }
}
let queued=false;const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;dress()})};
new MutationObserver(schedule).observe(app,{childList:true,subtree:true});
new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
dress();
