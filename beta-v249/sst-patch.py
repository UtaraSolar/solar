import shutil
B='/home/claude/v249/'
def ed(f,rs):
    s=open(B+f,encoding='utf8').read()
    for a,b in rs:
        assert s.count(a)==1,(f,a[:100],s.count(a));s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s);shutil.copy(B+f,B+'out/beta/quotation/'+f.split('/')[-1])
ed('new/ci-ui.mjs',[
("mdList:[],mdWay:''};","mdList:[],mdWay:'',who:'',fees:'yes'};"),
("council:n(s.council,0,0,1e6),","council:s.fees==='no'?0:n(s.council,0,0,1e6),"),
("const run=p=>","""// Quoted to a person: no SST. Quoted to a company: SST as the price service adds it. Nothing else changes, the commission included.
const FIRM=/\\bsdn\\b|\\bbhd\\b|berhad|enterprise|trading|holdings?\\b|industr|resources|\\bplt\\b|\\bllp\\b|\\bcompany\\b|\\bco\\.|公司|企业|贸易|实业/i;
const guess=()=>{if(!S.whoSet)S.who=FIRM.test(S.name)?'firm':''};
const taxed=got=>{if(S.who!=='person')return got;const off=p=>{if(!p||p.error&&p.total==null||!p.sst)return p;const total=Math.round((p.total-p.sst)*100)/100;return{...p,sst:0,total,payback:p.year>0?total/p.year:p.payback}},options=(got.options||[]).map(off),good=options.filter(p=>!p.error);
 return{...got,plan:off(got.plan),options,best:good.length?good.reduce((a,c)=>c.payback<a.payback-.005?c:a).count:got.best}};
const run=p=>"""),
("<details id=\"d-who\">","""<div id="who" class="l">${t('报价开给谁','Quoted to','Sebut harga kepada')}${radio('who',[['person',t('个人名字','A person','Individu')],['firm',t('公司名字','A company','Syarikat')]])}<span style="font-weight:500">${t('个人不加 SST，公司加 SST。','No SST for a person; SST is added for a company.','Tiada SST untuk individu; SST ditambah untuk syarikat.')}</span></div>
<div id="fees" class="l">${t('Council 和 Bomba 费','Council and Bomba fees','Yuran Council dan Bomba')}${radio('fees',[['yes',t('加进去','Include','Masukkan')],['no',t('不加','Leave out','Tidak perlu')]])}<label id="feeA"><span class="unit">RM<input data-k="council" class="n" ${NUM} min="0" value="${text(S.council)}" aria-label="${t('Council 和 Bomba 费','Council and Bomba fees','Yuran Council dan Bomba')}"></span></label></div>
<details id="d-who">"""),
("}${inp('council','Council, Bomba (RM)',NUM)}</div>","}</div>"),
("!['type','pdf','mdMode'].includes(k)","!['type','pdf','mdMode','who','fees'].includes(k)"),
("  if(['name','phone','address','type'].includes(k)){store();if(kept)kept.touched=true;paint();return}","""  if(k==='who'){S.whoSet=1;$('#who').classList.remove('ask');S.count??=data?.plan?.count??null;store();later(0);return}
  if(k==='fees'||k==='council'){S.count??=data?.plan?.count??null;store();later(k==='fees'?0:undefined);return}
  if(['name','phone','address','type'].includes(k)){const was=S.who;if(k==='name'){guess();if(S.who!==was){const r=S.who?$(`[name=who][value=${S.who}]`):null;for(const i of $$('[name=who]'))i.checked=i===r}}store();if(kept)kept.touched=true;paint();return}"""),
("if(got){data=got;","if(got){got=taxed(got);data=got;"),
(" const neu=S.mdMode==='new',"," $('#feeA').hidden=S.fees==='no';\n const neu=S.mdMode==='new',"),
("+line('Council, Bomba',p.council)+","+(p.council?line('Council, Bomba',p.council):'')+"),
("+line('SST',p.sst)+","+(p.sst?line('SST',p.sst):'')+"),
("rm(p.total,2)+w('（已含 SST）',' (SST included)',' (termasuk SST)')","rm(p.total,2)+(p.sst?w('（已含 SST）',' (SST included)',' (termasuk SST)'):'')"),
(" if(!S.years){$('#years').classList.add('ask');"," if(!S.who){askWho();return}\n if(!S.years){$('#years').classList.add('ask');"),
("const ask1=w=>","const askWho=()=>{$('#who').classList.add('ask');$('#who').scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});tell(t('先选报价开给个人还是公司，SST 会不同。','Choose first whether this is for a person or a company; the SST differs.','Pilih dahulu sama ada untuk individu atau syarikat; SST berbeza.'))};\nconst ask1=w=>"),
(" const box=document.createElement('dialog');box.id='full';"," if(!S.who){askWho();return}\n const box=document.createElement('dialog');box.id='full';"),
("S={...BLANK,...r.input};","S={...BLANK,...r.input,who:r.input.who||(r.plan.sst?'firm':'person'),whoSet:1};"),
(" kept=null;store();if(!R)return;"," S.whoSet=0;guess();kept=null;store();if(!R)return;"),
("#years.ask .seg{","#who.ask .seg,#years.ask .seg{"),
("import('./ci-pdf.mjs?v=5'),pages","import('./ci-pdf.mjs?v=6'),pages"),("import('./ci-pdf.mjs?v=5');","import('./ci-pdf.mjs?v=6');"),
])
ed('new/ci.mjs',[("ci-ui.mjs?v=7'","ci-ui.mjs?v=8'")])
ed('new/ci-pdf.mjs',[
("total:'总价（已含 SST）',","total:'总价（已含 SST）',bare:'总价',nofee:s=>`价格不包括 Council 与 Bomba 费；如有关当局要求，另行收费。${s?'CAS 费用以有关当局和顾问的实际要求为准。':''}`,"),
("total:'Total price (SST included)',","total:'Total price (SST included)',bare:'Total price',nofee:s=>`Council and Bomba fees are not included; if the authorities require them, they are charged separately.${s?' The CAS fee follows the actual requirements of the authorities and consultants.':''}`,"),
("total:'Jumlah harga (termasuk SST)',","total:'Jumlah harga (termasuk SST)',bare:'Jumlah harga',nofee:s=>`Yuran Council dan Bomba tidak termasuk; jika dikehendaki pihak berkuasa, caj dikenakan berasingan.${s?' Yuran CAS tertakluk pada keperluan sebenar pihak berkuasa dan perunding.':''}`,"),
("[[Y.council,'',p.council],","[...(p.council?[[Y.council,'',p.council]]:[]),"),
(",[Y.sst,'',p.sst]])",",...(p.sst?[[Y.sst,'',p.sst]]:[])])"),
("P.text(Y.total,a,y+57","P.text(p.sst?Y.total:Y.bare,a,y+57"),
("for(const v of Y.notes)","for(const v of p.council?Y.notes:[Y.notes[0],Y.nofee(p.study),Y.notes[2]])"),
])
