import shutil
B='/home/claude/v249/'
def ed(f,rs,copy=True):
    s=open(B+f,encoding='utf8').read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:90],s.count(a));s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s)
    if copy:shutil.copy(B+f,B+'out/beta/quotation/'+f.split('/')[-1])
ed('new/ci-ui.mjs',[
("let R,go,part='new',","let next='',before=null;\nlet R,go,part='new',"),
("<p id=\"carryV\"></p>","<p id=\"carryV\"></p><div id=\"carryP\" class=\"seg\" role=\"group\" hidden></div>"),
("  else if(a==='drop'){","""  else if(a==='pick'){const c=S.carry,x=c.alts[+b.dataset.i];Object.assign(c,{d:x.d,n:x.n,names:x.names,count:x.count,notes:x.notes,on:true});S.count=x.count;S.discount=0;S.mdWay='';store();later(0)}
  else if(a==='undo'){S={...before,discount:0};before=null;next='';kept=null;store();frame();later(0)}
  else if(a==='drop'){next='';"""),
("  else if(a==='sure'){S.carry.ok=true;store();paint()}","  else if(a==='sure'){S.carry.ok=true;store();paint();if(next==='full'){next='';full()}}"),
("$('[data-a=held]').setAttribute('aria-pressed',String(!!c.on));","""const P=$('#carryP'),alts=c.alts||[];P.hidden=alts.length<2||!c.on;P.innerHTML=P.hidden?'':alts.map((x,i)=>`<button type="button" data-a="pick" data-i="${i}" aria-pressed="${x.n===c.n&&x.d.join()===c.d.join()}">${x.n?t(x.n+' 粒电池',x.n+(x.n>1?' batteries':' battery'),x.n+' bateri'):t('不装电池','No battery','Tanpa bateri')}</button>`).join('');
 $('#carryU').hidden=!before;$('[data-a=sure]').textContent=next==='full'?t('没错，打开 11 页方案','Correct, open the 11 pages','Betul, buka 11 halaman'):t('没错，用这个','Correct, use this','Betul, guna ini');
 $('[data-a=held]').setAttribute('aria-pressed',String(!!c.on));"""),
("<ul id=\"carryN\" class=\"s\"></ul>","<ul id=\"carryN\" class=\"s\"></ul><div id=\"carryU\" hidden><button type=\"button\" data-a=\"undo\">${t('拿回刚才填的商业资料','Bring back my commercial details','Pulihkan maklumat komersial tadi')}</button></div>"),
("export function take(d){\n","""// then: open the 11 pages as soon as the hours and tariff are confirmed. What was typed here before can be brought back.
export function take(d){
 const c0=S.carry,same=c0?.on&&d.from&&c0.from===d.from&&c0.count===d.count&&+S.bill===+d.bill&&String(c0.d)===String(d.d)&&c0.n===d.n;next=d.then||'';
 if(same&&R){S.name=d.name||S.name;S.phone=d.phone||S.phone;S.address=d.address||S.address;store();frame();paint();if(next&&S.carry.ok){next='';full();return}paintCarry();(innerWidth<1000?$('#carry'):R.host).scrollIntoView({block:'start'});return}
 before=S.mine&&!S.carry?{...S}:null;
"""),
("names:d.names,from:d.from,notes:d.notes}};","names:d.names,from:d.from,notes:d.notes,alts:(d.alts||[]).map(({d,n,names,count,notes})=>({d,n,names,count,notes}))}};"),
("#carry .seg{display:grid;grid-template-columns:1fr 1fr}","#carry .seg{display:grid;grid-template-columns:1fr 1fr}#carry #carryP{grid-template-columns:none;grid-auto-columns:1fr}#carry #carryP[hidden]{display:none}"),
])
ed('new/ci.mjs',[("ci-ui.mjs?v=6'","ci-ui.mjs?v=7'")])
ed('new/quote-ui.mjs',[
("d=live&&shop(live,i);if(d)document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:d}))","d=live&&bundle(live,i);if(d)document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:d}))"),
("function toShop(card,q,i){","""// The chosen plan together with the other ticked ones, so the seller can still switch.
const bundle=(q,i)=>{const d=shop(q,i);return d&&{...d,alts:[...new Set([...q.input.plans,i])].sort((a,b)=>a-b).map(k=>shop(q,k)).filter(Boolean)}};
// The commercial proposal picked from the home editor's list: the home details go along; only the price and the saving are worked out again.
document.addEventListener('spower-home-ci',e=>{const q=[...document.querySelectorAll('#results-slot>*')].find(n=>n.quoteResult)?.quoteResult,x=e.detail||{},d=q&&bundle(q,q.plans[x.plan]?x.plan:q.input.plans[0]??0);
 document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:d?{...d,name:x.name||d.name,phone:x.phone||d.phone,address:x.address||d.address,then:'full'}:{full:true}}))});
function toShop(card,q,i){"""),
])
p=B+'out/beta/quotation/customer-pdf.mjs';s=open(p).read()
a="native.set.call(edition,mode||'personal');editor.querySelector('#proposal-close').click();document.dispatchEvent(new CustomEvent('spower-to-ci',{detail:{full:true}}));return}";assert s.count(a)==1
s=s.replace(a,"const v=k=>find(k)?.value.trim()||'',home={plan:favourite(),name:v('customerName'),phone:v('customerPhone'),address:v('address')};native.set.call(edition,mode||'personal');editor.querySelector('#proposal-close').click();document.dispatchEvent(new CustomEvent('spower-home-ci',{detail:home}));return}");open(p,'w').write(s)
