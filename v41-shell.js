/* V41 interface layer. Does not replace V40 routes or business functions. */
(function(){'use strict';
  const route=(key)=>{ if(typeof window.v2go==='function') window.v2go(key); };
  const rail=[['home','⌂','今日作战'],['kb','◉','客户中心'],['qg','▣','销售方案'],['atap','⌁','项目交付'],['lb','◈','团队经营'],['t3','✦','AI 与工具']];
  function makeRail(){if(document.getElementById('v41Rail'))return;const n=document.createElement('nav');n.id='v41Rail';n.setAttribute('aria-label','V41 主导航');rail.forEach(([key,icon,label])=>{const b=document.createElement('button');b.dataset.go=key;b.innerHTML='<i>'+icon+'</i><span>'+label+'</span>';b.onclick=()=>route(key);n.appendChild(b)});document.body.appendChild(n)}
  function mark(key){document.querySelectorAll('#v41Rail button').forEach(b=>b.classList.toggle('v41-on',b.dataset.go===key))}
  function addBrief(){const home=document.getElementById('v2Home');if(!home||document.getElementById('v41Brief'))return;const brief=document.createElement('section');brief.id='v41Brief';brief.innerHTML='<div class="v41-kicker">SPOWER · COMMAND CENTER</div><h1 class="v41-title">把今天最重要的太阳能项目，<br>推进到下一步。</h1><p class="v41-desc">保留全部 V40 工具与数据路径；新版只把入口和优先级重新整理，让团队更快找到下一步。</p><div class="v41-quick"><button data-route="kb">◉ 打开客户中心</button><button data-route="qg">▣ 创建销售方案</button><button data-route="atap">⌁ 查看项目交付</button><button data-route="t3">✦ 询问 AI 助手</button></div><a class="v41-customer" href="spower-customer-advisor.html" target="_blank" rel="noopener">☀ 顾客方案小测 <span>↗</span></a>';brief.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>route(b.dataset.route));home.insertBefore(brief,home.firstChild)}
  function removeLegacyGate(){const gate=document.getElementById('lockScreen');if(gate)gate.remove();}
  function boot(){makeRail();removeLegacyGate();addBrief();mark((location.hash||'#home').slice(1));}
  const old=window.v2go; if(typeof old==='function'&&!old.__v41){const wrapped=function(k){const out=old.apply(this,arguments);setTimeout(()=>{addBrief();mark(k)},0);return out};wrapped.__v41=true;window.v2go=wrapped}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,100));else setTimeout(boot,100);
})();
