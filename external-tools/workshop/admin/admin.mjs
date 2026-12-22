const API='https://spower-tools-rates.weiqianchan33.workers.dev',KEY='AIzaSyCLVRqhcxcMm8I9CswOvcUsDbKObfFjLOQ';
const rateDrafts=new Map();
const $=id=>document.getElementById(id);let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh',token='',expires=0,base=[],rates=[],version=0,history=[],baseMetadata={};const t=(cn,en)=>lang==='zh'?cn:en;
async function call(path,options={},base=API){if(Date.now()>=expires){logout();throw Error('sign_in_required');}let r;try{r=await fetch(base+path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...options.headers},cache:'no-store',signal:AbortSignal.timeout(20000)});}catch{throw Error('backend_connection');}let data;try{data=await r.json();}catch{throw Error('backend_response');}if(!r.ok){const e=Error(data.error||'service_unavailable');if(typeof data.supportCode==='string'&&/^[a-z_0-9]{1,50}$/.test(data.supportCode))e.supportCode=data.supportCode;throw e;}return data;}
function logout(){rateDrafts.clear();token='';expires=0;rates=[];base=[];history=[];$('editor').hidden=true;$('login').hidden=false;$('rows').replaceChildren();$('password').value='';$('status').textContent='';window.spowerSystem?.stop();delete document.documentElement.dataset.adminLimited;feedbackItems=[];feedbackOffset=0;feedbackNext=null;$('feedbackItems').replaceChildren();}
function valid(){return rates.length===12&&rates.every((b,i)=>b.name===base[i]?.name&&Object.entries(b.rates).every(([m,r])=>typeof r==='number'&&Number.isFinite(r)&&r>=0&&r<100&&Math.abs(r*100-Math.round(r*100))<1e-8));}
function changes(){const list=[];rates.forEach((b,i)=>Object.entries(b.rates).forEach(([m,r])=>{if(r!==base[i]?.rates[m])list.push(b.name+' · '+m+t(' 个月：',' months: ')+base[i].rates[m]+'% → '+r+'%');}));return list;}
function state(){const list=changes();$('diff').textContent=list.join('\n');$('export').disabled=!valid()||!metadataValid()||(!list.length&&JSON.stringify(metadata().quickAmounts)===JSON.stringify(baseMetadata.quickAmounts));$('error').textContent=valid()?'':t('费率须为 0 至小于 100%，最多两位小数。','Use 0% to below 100%, with up to 2 decimals.');}
function draw(){const bank=rates[Number($('bank').value)||0];if(!bank)return;$('rows').replaceChildren(...Object.entries(bank.rates).map(([m,r])=>{const row=document.createElement('tr'),term=document.createElement('td'),cell=document.createElement('td'),example=document.createElement('td'),input=document.createElement('input');term.textContent=m;const draftKey=bank.name+'|'+m;input.type='text';input.inputMode='decimal';input.autocomplete='off';input.value=rateDrafts.has(draftKey)?rateDrafts.get(draftKey):String(r??'');input.setAttribute('aria-label',bank.name+' '+m+t(' 个月费率',' month rate'));function update(){rateDrafts.set(draftKey,input.value);bank.rates[m]=input.value===''?null:/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input.value)?Number(input.value):NaN;const okay=typeof bank.rates[m]==='number'&&bank.rates[m]>=0&&bank.rates[m]<100&&Math.abs(bank.rates[m]*100-Math.round(bank.rates[m]*100))<1e-8;input.setAttribute('aria-invalid',String(!okay));example.textContent=okay?'RM '+new Intl.NumberFormat('en-MY',{maximumFractionDigits:0}).format(30000/(1-bank.rates[m]/100)/Number(m)):'—';state();}input.oninput=update;example.className='sample';example.textContent=Number.isFinite(r)?'RM '+new Intl.NumberFormat('en-MY',{maximumFractionDigits:0}).format(30000/(1-r/100)/Number(m)):'—';cell.append(input);row.append(term,cell,example);return row;}));state();}
async function load(){const data=await call('/api/admin/rates');rateDrafts.clear();history=data.history;if(!history.length)throw Error('not_initialized');version=history[0].version;base=structuredClone(history[0].banks);rates=structuredClone(base);baseMetadata=history[0].metadata||{};$('reason').value='';$('effectiveDate').value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);$('effectiveDate').max=$('effectiveDate').value;$('quickAmounts').value=(baseMetadata.quickAmounts||[20000,30000,40000,50000]).join(', ');$('bank').replaceChildren(...rates.map((b,i)=>{const e=document.createElement('option');e.value=i;e.textContent=b.name;return e;}));$('history').replaceChildren(...history.map(v=>{const e=document.createElement('option');e.value=v.version;e.textContent='v'+v.version+' · '+v.updated_at;return e;}));draw();$('status').textContent=t('当前共享费率版本：v','Current shared rates: v')+version;}
const errors={admin_required:['此账号没有 Super Admin 权限。','This account does not have Super Admin access.'],sign_in_required:['登录已失效，请重新登录。','Please sign in again.'],version_conflict:['费率已被其他管理员更新。请刷新页面重新核对，当前修改没有发布。','Another admin updated the rates. Reload and review; your changes were not published.'],no_changes:['没有费率变化。','No rate changes.'],invalid_configuration:['配置不符合要求，未发布。','Invalid configuration; nothing published.']};function error(e){const diagnostic={credentials_invalid:['账号或密码不正确，请核对后重试。','The email or password is incorrect. Check and retry.'],account_disabled:['账号已停用，请联系管理员。','This account is disabled. Contact an administrator.'],login_limited:['登录尝试过于频繁，请稍后重试。','Too many sign-in attempts. Try again later.'],identity_connection:['无法连接账号验证服务，请检查连接后重试。','Cannot reach the sign-in service. Check the connection and retry.'],backend_connection:['无法连接工具后台，请稍后重试。','Cannot reach the tools backend. Try again later.'],backend_response:['工具后台返回异常，请稍后重试。','The tools backend returned an unexpected response. Try again later.'],service_unavailable:['后台验证或读取暂时异常，请保留诊断编号后重试。','Backend verification or loading is unavailable. Keep the diagnostic code and retry.'],identity_unavailable:['账号验证服务暂时异常，请稍后重试。','Sign-in service unavailable. Try again later.']};const copy=diagnostic[e.message]||errors[e.message];return copy?t(...copy):t('无法完成操作，请检查账号或连接后重试。','Unable to complete the action. Check the account or connection and retry.');}
$('loginForm').onsubmit=async e=>{e.preventDefault();$('signIn').disabled=true;let stage='identity';$('loginStatus').textContent=t('正在验证账号…','Verifying account…');try{let r;try{r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('email').value.trim(),password:$('password').value,returnSecureToken:true}),signal:AbortSignal.timeout(15000)});}catch{throw Error('identity_connection');}let d;try{d=await r.json();}catch{throw Error('identity_unavailable');}if(!r.ok||!d.idToken){const code=d.error?.message||'';throw Error(['INVALID_LOGIN_CREDENTIALS','EMAIL_NOT_FOUND','INVALID_PASSWORD','MISSING_PASSWORD','MISSING_EMAIL','INVALID_EMAIL'].includes(code)?'credentials_invalid':code==='USER_DISABLED'?'account_disabled':code.startsWith('TOO_MANY_ATTEMPTS')?'login_limited':'identity_unavailable');}token=d.idToken;expires=Date.now()+Number(d.expiresIn)*1000-60000;const systemOK=window.spowerSystem?window.spowerSystem.start({uid:d.localId,email:d.email,token:d.idToken,expires}).catch(()=>null):Promise.resolve(null);stage='permission';$('loginStatus').textContent=t('账号已验证，正在检查管理员权限…','Account verified. Checking administrator access…');
// One sign-in for both halves. The rates, notices and voting services answer only the live address,
// so elsewhere the desk opens with the system tools alone. Every service still checks the role itself.
// If those services are down, maintenance must still be reachable.
try{await call('/api/admin/session');stage='rates';$('loginStatus').textContent=t('权限已通过，正在读取共享费率…','Access verified. Loading shared rates…');await load();}
catch(x){if(['admin_required','sign_in_required'].includes(x.message))throw x;const system=await systemOK;if(!system)throw stage!=='permission'?x:Error(system===false?'admin_required':'address_unsupported');
 document.documentElement.dataset.adminLimited='';$('login').hidden=true;$('editor').hidden=false;$('loginStatus').textContent='';return;}
await systemOK;$('login').hidden=true;$('editor').hidden=false;loadFeedback();$('loginStatus').textContent='';}catch(e){logout();const stages={identity:t('账号验证','Account verification'),permission:t('管理员权限验证','Administrator verification'),rates:t('共享费率读取','Shared rate loading')};$('loginStatus').textContent=e.message==='address_unsupported'?t('账号和密码正确，但这个网址连不到管理后台。请改用正式网址，或稍后再试。','Your sign-in is correct, but the admin services cannot be reached from this address. Use the live site or try again later.'):stages[stage]+'：'+error(e)+t(' 诊断编号：',' Diagnostic code: ')+stage+'_'+(e.supportCode||e.message); }finally{$('password').value='';$('signIn').disabled=false;}};
$('bank').onchange=draw;$('logout').onclick=logout;$('reset').onclick=()=>{if(!confirm(t('丢弃未发布修改，恢复当前已发布费率？','Discard edits and restore the currently published rates?')))return;rateDrafts.clear();rates=structuredClone(base);$('quickAmounts').value=(baseMetadata.quickAmounts||[20000,30000,40000,50000]).join(', ');$('reason').value='';draw();};$('restore').onclick=()=>{const old=history.find(v=>v.version===Number($('history').value));if(!old)return;rateDrafts.clear();rates=structuredClone(old.banks);$('quickAmounts').value=(old.metadata?.quickAmounts||[20000,30000,40000,50000]).join(', ');draw();$('status').textContent=t('已载入历史版本作为待发布草稿；确认发布后才会生效。','History loaded as a draft. It takes effect only after confirmation and publishing.');};
$('export').onclick=async()=>{if(!valid()||!metadataValid()||(!changes().length&&JSON.stringify(metadata().quickAmounts)===JSON.stringify(baseMetadata.quickAmounts)))return;const draft=structuredClone(rates),expectedVersion=version,meta=metadata();if(!confirm(t('确认发布以下修改？所有使用工具中心的销售将读取新费率。\n','Publish these changes for everyone using the tools centre?\n')+changes().join('\n')+'\n'+meta.reason+'\n'+meta.effectiveDate+'\nRM '+meta.quickAmounts.join(', RM ')))return;$('export').disabled=true;try{await call('/api/admin/rates',{method:'POST',body:JSON.stringify({expectedVersion,banks:draft,metadata:meta})});await load();$('status').textContent=t('发布成功，全员将在打开或刷新计算器时读取新费率。','Published. Everyone receives the new rates when opening or refreshing the calculator.');}catch(e){$('status').textContent=error(e);state();}};
let feedbackItems=[],feedbackOffset=0,feedbackNext=null,feedbackBusy=false;
function feedbackLabels(){const labels={feedbackTitle:['意见反馈','Feedback inbox'],feedbackRefresh:['刷新意见','Refresh feedback'],feedbackPrev:['上一页','Previous page'],feedbackNext:['下一页','Next page']};for(const [id,v]of Object.entries(labels))$(id).textContent=t(...v);$('feedbackPrev').disabled=feedbackBusy||feedbackOffset===0;$('feedbackNext').disabled=feedbackBusy||feedbackNext===null;$('feedbackRefresh').disabled=feedbackBusy;const box=$('feedbackItems');box.replaceChildren();for(const item of feedbackItems){const article=document.createElement('article');article.style.cssText='border-top:1px solid #ffffff20;padding:18px 0;overflow-wrap:anywhere';const title=document.createElement('h3'),content=document.createElement('p'),info=document.createElement('p'),action=document.createElement('select');title.textContent=({centre:t('工具中心','Tools centre'),roi:'ROI',credit:t('分期','Instalments'),ag:'AG'}[item.tool]||item.tool)+' · '+({bug:t('问题','Problem'),suggestion:t('建议','Suggestion'),other:t('其他','Other')}[item.category]||item.category);content.textContent=item.message;content.style.whiteSpace='pre-wrap';info.textContent=item.created_at+' · '+item.id+(item.name?' · '+item.name:'')+(item.contact?' · '+item.contact:'');for(const [v,cn,en]of [['new','待查看','New'],['read','已读','Read'],['resolved','已处理','Resolved']]){const option=document.createElement('option');option.value=v;option.textContent=t(cn,en);action.append(option);}action.value=item.status;action.setAttribute('aria-label',t('处理状态','Review status'));action.onchange=async()=>{action.disabled=true;try{await call('/api/admin/feedback',{method:'POST',body:JSON.stringify({id:item.id,status:action.value})});item.status=action.value;$('feedbackStatus').textContent=t('状态已保存。','Status saved.');}catch(e){action.value=item.status;$('feedbackStatus').textContent=error(e);}finally{action.disabled=false;}};article.append(title,content,info,action);box.append(article);}}
async function loadFeedback(offset=feedbackOffset){if(feedbackBusy)return;feedbackBusy=true;feedbackLabels();$('feedbackStatus').textContent=t('正在读取意见…','Loading feedback…');try{const sessionToken=token;const data=await call('/api/admin/feedback?offset='+offset);if(!token||token!==sessionToken)return;if(!Array.isArray(data.items))throw Error('service_unavailable');feedbackItems=data.items;feedbackOffset=offset;feedbackNext=data.nextOffset;$('feedbackStatus').textContent=feedbackItems.length?t('本页意见：','Responses on this page: ')+feedbackItems.length:t('暂无意见。','No feedback yet.');}catch(e){$('feedbackStatus').textContent=error(e);}finally{feedbackBusy=false;feedbackLabels();}}
$('feedbackRefresh').onclick=()=>loadFeedback(0);$('feedbackPrev').onclick=()=>loadFeedback(Math.max(0,feedbackOffset-50));$('feedbackNext').onclick=()=>{if(feedbackNext!==null)loadFeedback(feedbackNext);};
function language(){document.documentElement.lang=lang==='zh'?'zh-Hans':'en';$('lang').textContent=lang==='zh'?'English':'中文';const labels={reasonLabel:['发布原因（必填）','Reason for publication (required)'],dateLabel:['生效日期','Effective date'],amountsLabel:['快捷金额（RM，以逗号分隔，最多8个）','Quick amounts (RM, comma-separated, up to 8)'],publishHelp:['确认后立即发布。生效日期不能晚于今天，不支持预约发布。','Publishes immediately after confirmation. Effective date cannot be in the future; scheduled publishing is not supported.'],title:['信用卡分期费率管理','Credit card instalment rates'],scope:['共享管理 · 仅现有 Super Admin 可发布。修改前先核对银行费率，发布后正式工具中心全员生效。','Shared administration · Existing Super Admins only. Verify bank rates before publishing to all tools-centre users.'],loginTitle:['管理员登录','Admin sign-in'],emailLabel:['账号邮箱','Account email'],passwordLabel:['密码','Password'],signIn:['登录并验证权限','Sign in and verify access'],bankLabel:['选择银行','Choose bank'],basis:['一次性手续费率；RM30,000 月付款预览。现有公式和舍入不变。','One-time processing fee. Monthly preview for RM30,000; existing formula and rounding.'],termLabel:['期数（月）','Months'],rateLabel:['费率（%）','Rate (%)'],exampleLabel:['月付款示例','Monthly example'],export:['确认并发布共享费率','Confirm and publish shared rates'],reset:['撤销未发布修改','Discard unpublished edits'],note:['只修改现有银行／期数的费率。不会改 AG、系统金额或银行确认还款数据。','Edit rates for existing banks and terms. AG, system amounts and bank-confirmed repayments are unchanged.'],logout:['退出登录','Sign out'],historyLabel:['历史版本／回退','History / restore'],restore:['载入历史版本待核对','Load historical version for review']};for(const [id,pair]of Object.entries(labels))$(id).textContent=t(...pair);draw();feedbackLabels();}$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';language();};language();
addEventListener('pagehide',()=>{token='';});setInterval(()=>{if(token&&Date.now()>=expires){logout();$('loginStatus').textContent=t('登录已过期，请重新登录。','Session expired. Sign in again.');}},30000);

function metadata(){return {reason:$('reason').value.trim(),effectiveDate:$('effectiveDate').value,quickAmounts:$('quickAmounts').value.split(/[,，]/).map(v=>Number(v.trim()))};}function metadataValid(){const m=metadata();return m.reason.length>0&&m.reason.length<=500&&/^\d{4}-\d{2}-\d{2}$/.test(m.effectiveDate)&&m.effectiveDate<=$('effectiveDate').max&&m.quickAmounts.length>=1&&m.quickAmounts.length<=8&&new Set(m.quickAmounts).size===m.quickAmounts.length&&m.quickAmounts.every(a=>Number.isInteger(a)&&a>=1&&a<=99999999);}for(const id of ['reason','effectiveDate','quickAmounts'])$(id).addEventListener('input',state);

import {mountAnnouncements} from './notice-admin.mjs?v=round2';
mountAnnouncements({host:document.getElementById('editor'),getToken:()=>Date.now()<expires?token:''});

const votingAPI = 'https://spower-update-voting.weiqianchan33.workers.dev';
const voteAdmin = document.createElement('section');
voteAdmin.innerHTML = '<h2>更新投票 / Update voting</h2><div class="actions"><button type="button" id="vote-admin-refresh">读取投票 / Load votes</button><button type="button" id="vote-admin-new">新增选项 / Add option</button></div><p role="status" id="vote-admin-status"></p><div id="vote-admin-list"></div>';
document.getElementById('editor').prepend(voteAdmin);
const voteStatus = voteAdmin.querySelector('#vote-admin-status');
const voteList = voteAdmin.querySelector('#vote-admin-list');
function optionEditor(item) {
  const box = document.createElement('section');
  const title = document.createElement('input');
  const help = document.createElement('input');
  const status = document.createElement('select');
  const save = document.createElement('button');
  title.value = item.title;
  title.maxLength = 90;
  title.setAttribute('aria-label','选项名称 / Option name');
  help.value = item.help;
  help.maxLength = 140;
  help.setAttribute('aria-label','说明 / Description');
  status.setAttribute('aria-label','状态 / Status');
  for (const [key,label] of [['pending','待审核 / Pending'],['active','开放投票 / Active'],['archived','下架 / Archived']]) status.add(new Option(label,key));
  status.value = item.status;
  save.type = 'button';
  save.textContent = '保存 / Save';
  const count = document.createElement('p');
  count.textContent = '票数 / Votes: ' + (item.votes || 0);
  save.onclick = async () => {
    save.disabled = true;
    try {
      await call('/admin',{method:'POST',body:JSON.stringify({id:item.id,title:title.value,help:help.value,status:status.value})},votingAPI);
      await loadVoteAdmin();
      voteStatus.textContent = '已保存 / Saved';
    } catch { voteStatus.textContent = '无法保存 / Unable to save'; }
    finally { save.disabled = false; }
  };
  box.dataset.state=item.status;box.append(count,title,help,status,save);
  return box;
}
async function loadVoteAdmin() {
  voteStatus.textContent = '读取中 / Loading';
  try {
    const result = await call('/admin',{},votingAPI);
    voteList.replaceChildren(...result.ideas.map(optionEditor));renderRound(result);
    voteStatus.textContent = '';
  } catch { voteStatus.textContent = '无法读取 / Unable to load'; }
}
voteAdmin.querySelector('#vote-admin-refresh').onclick = loadVoteAdmin;
voteAdmin.querySelector('#vote-admin-new').onclick = () => voteList.prepend(optionEditor({id:crypto.randomUUID(),title:'',help:'',status:'active'}));

const controls=document.createElement('section');
controls.id='round-controls';
voteList.before(controls);
function renderRound(data){
 const en=document.documentElement.lang==='en',t=(zh,eng)=>en?eng:zh;
 const local=iso=>new Date(Date.parse(iso)+28800000).toISOString().slice(0,16);
 const ended=Date.parse(data.closesAt)<=data.serverTime;
 const summary=document.createElement('strong'),label=document.createElement('label'),dt=document.createElement('input'),actions=document.createElement('div'),note=document.createElement('p');
 summary.textContent=t('第 '+data.round+' 轮','Round '+data.round)+' · '+(ended?t('已结束','Closed'):t('进行中','Open'))+' · '+data.ideas.reduce((n,i)=>n+Number(i.votes||0),0)+t(' 票',' votes')+' · '+data.ideas.filter(i=>i.status==='pending').length+t(' 项待审核',' pending');
 label.textContent=t('截止时间（马来西亚）','Deadline (Malaysia time)');
 dt.type='datetime-local';dt.value=local(data.closesAt);label.append(dt);actions.className='actions';
 note.textContent=t('续期保留票数。新一轮沿用开放选项，票数从零开始，旧票仍保留。','Extending keeps votes. A new round starts with active ideas and zero votes. Previous votes are retained.');
 controls.replaceChildren(summary,label,actions,note);
 for(const action of ended?['deadline','next']:['deadline']){
  const btn=document.createElement('button');btn.type='button';
  btn.textContent=action==='next'?t('开启新一轮','Start new round'):ended?t('续期本轮','Extend round'):t('更新截止时间','Update deadline');
  btn.onclick=async()=>{
   const at=Date.parse(dt.value+':00+08:00');
   if(!Number.isFinite(at)||at<=Date.now()||at>Date.now()+366*86400000){note.textContent=t('请选择未来一年内的截止时间。','Choose a future deadline within one year.');return}
   if(!confirm(btn.textContent+' · '+dt.value.replace('T',' ')+' MYT?'))return;
   try{for(const el of actions.children)el.disabled=true;
    await call('/admin',{method:'POST',body:JSON.stringify({action,round:data.round,previous:data.closesAt,closesAt:new Date(at).toISOString()})},votingAPI);
    await loadVoteAdmin()
   }catch{note.textContent=t('请确认有开放选项，重新读取后再试。','Check for active ideas and reload the poll.')}
   finally{for(const el of actions.children)el.disabled=false}
  };actions.append(btn)
 }
}
