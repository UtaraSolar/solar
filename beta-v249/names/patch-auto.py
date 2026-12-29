# Names pass by themselves: says so in the console, and reminds Wei in the tools centre. Runs on both packages; safe to run again.
import sys
B='/home/claude/v249/out/'
def edit(p,pairs):
    s=open(p).read()
    if 'name-due' in s or 'const auto=' in s:return print('already',p)
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(p,'w').write(s);print('done',p)
for o in ('beta/','release/'):
    edit(B+o+'account.mjs',[
     ("  entry.title=user?user.email:","  // Only the owner's own answer carries this number: names that passed by themselves and were not looked at yet.\n  const due=user&&review?.owner===true&&Number(review.check)||0;if(due){const c=document.createElement('em');c.className='name-due';c.textContent=due;c.style.cssText='display:inline-grid;place-items:center;min-width:20px;height:20px;margin-left:6px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#d6452f;color:#fff;font:700 12px/1 system-ui,sans-serif';c.setAttribute('aria-label',ms(due+' 个名字等您核查',due+' names to check',due+' nama perlu disemak'));entry.append(c)}\n  entry.title=user?user.email:"),
     ("' · komisen menunggu pengesahan')","' · komisen menunggu pengesahan')") if False else ("  note.textContent=err||","  const look=box.querySelector('#name-look');if(look){look.hidden=!due;look.textContent=ms(due+' 个名字是自动通过的，请到控制台「系统与 AI」→「同事名字」再核查。',due+' names passed automatically. Check them in Admin, System & AI, Colleagues.',due+' nama lulus secara automatik. Semak di Admin, System & AI, Colleagues.')}\n  note.textContent=err||"),
     ('<p id="note" role="status"></p>','<p id="note" role="status"></p><p id="name-look" hidden></p>'),
    ])
    edit(B+o+'admin/system/names.mjs',[
     ("let dialog,items=[],people='',busy=false;","let dialog,items=[],people='',busy=false,open=false;\n// Passed by the system and not looked at yet. Once an admin presses OK it counts as confirmed by hand.\nconst auto=x=>x.status!=='blocked'&&!x.checked&&!x.owner,doubt=x=>x.why?0:1;"),
     ("n=items.filter(x=>x.status==='watch').length","n=items.filter(auto).length"),
     ("' 个名字要看一下',' names to check'","' 个名字自动通过，请核查',' names passed automatically, please check'"),
     ("items=d.items;people=d.people;","items=d.items;people=d.people;open=d.open===true;"),
     ("info.append(el('b',row.name),el('small',row.email+' · '+when(row.updated_at)));","const name=el('b',row.name+' '),tag=el('small',row.owner?t('您自己','You'):row.status==='blocked'?t('已 Block','Blocked'):auto(row)?row.status==='watch'&&!open?t('等待确认','Waiting'):t('自动通过','Automatic'):t('管理员手动通过','Confirmed by admin'));tag.dataset.tag='';tag.style.cssText='display:inline-block;margin-left:6px;padding:2px 8px;border:1px solid currentColor;border-radius:9px;font-weight:600;'+(auto(row)?'color:#c47a00':'opacity:.75');name.append(tag);info.append(name,el('small',row.email+' · '+when(row.updated_at)));"),
     (" if(row.status==='watch')for(const w of"," if(auto(row)&&row.why)for(const w of"),
     ("if(row.status!=='approved')button(","if(row.status!=='approved'||auto(row))button("),
     ("t('没问题','No problem')","t('核查过，没问题','Checked, OK')"),
     ("for(const [key,zh,en] of [['watch','要看一下','Please check'],['approved','正常使用','In use'],['blocked','已 Block','Blocked']]){\n  const rows=items.filter(x=>x.status===key);if(!rows.length&&key!=='watch')continue;","for(const [key,zh,en] of [['auto','自动通过，请再核查','Passed automatically, please check'],['hand','已核查','Checked'],['blocked','已 Block','Blocked']]){\n  const rows=items.filter(x=>key==='auto'?auto(x):key==='blocked'?x.status==='blocked':x.status!=='blocked'&&!auto(x));if(key==='auto')rows.sort((a,b)=>doubt(a)-doubt(b)||b.updated_at-a.updated_at);if(!rows.length&&key!=='auto')continue;"),
     ("if(key==='watch')host.append(el('p',rows.length?t('他们已经能报价，只是还看不到佣金。','They can already quote; commission stays hidden.'):t('目前没有可疑的名字。','No doubtful names right now.')));","if(key==='auto')host.append(el('p',rows.length?open?t('他们填了名字就通过了，已经能报价，也看得到佣金范围。不认识的请按 Block。','They passed as soon as they gave a name: they can quote and see the commission range. Block anyone you do not know.'):t('他们已经能报价。标着「等待确认」的还看不到佣金。','They can already quote. Those marked Waiting do not see commission yet.'):t('没有要核查的名字。','No names to check.')));"),
    ])
