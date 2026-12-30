// The signed-in name and the time, very faint across the quotation page, so a screenshot shows whose screen it was.
// Screen only: it is a layer above the page, never part of a quotation, a saved record, a PDF or a print.
let layer=null,shown='';
const who=()=>{try{return window===top?'':String(parent.spowerApprovedName||'').trim().slice(0,40)}catch{return''}};
const two=n=>String(n).padStart(2,'0'),xml=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function lift(){try{if(!layer?.isConnected)return;if(layer.matches(':popover-open'))layer.hidePopover();layer.showPopover()}catch{}}
function draw(){
 const name=who();if(!name){layer?.remove();layer=null;shown='';return}
 const d=new Date(),words=`${name} · ${two(d.getDate())}/${two(d.getMonth()+1)} ${two(d.getHours())}:${two(d.getMinutes())}`;
 if(!layer){
  layer=document.createElement('div');layer.className='name-mark';layer.setAttribute('aria-hidden','true');layer.setAttribute('popover','manual');
  layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background-color:transparent;pointer-events:none;z-index:2147483000;overflow:hidden;color:transparent';
  const print=document.createElement('style');print.textContent='@media print{.name-mark{display:none!important}}.name-mark::backdrop{display:none}';layer.append(print);
 }
 if(!layer.isConnected){document.body.append(layer);lift()}
 if(words===shown)return;shown=words;
 const w=Math.max(230,[...words].reduce((a,c)=>a+(c.charCodeAt(0)>255?13:7.2),0)+190),h=230,t=(x,y)=>`<text x="${x}" y="${y}" transform="rotate(-20 ${x} ${y})">${xml(words)}</text>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h*2}"><g fill="#7d8794" fill-opacity=".06" font-family="system-ui,sans-serif" font-size="12" font-weight="500">${t(24,h-12)}${t(24-w/2,h*2-12)}${t(24+w/2,h*2-12)}</g></svg>`;
 layer.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
// Dialogs open above the page; the layer goes back on top of them.
new MutationObserver(list=>{if(layer&&list.some(m=>m.target.matches?.('dialog[open]')))lift()}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
try{parent.document.addEventListener('spower-approved-name',draw)}catch{}
setInterval(()=>{if(!document.hidden)draw()},15000);let n=0;const wait=setInterval(()=>{draw();if(++n>20||layer)clearInterval(wait)},500);draw();
