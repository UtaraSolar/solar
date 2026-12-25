import re,subprocess
R='/home/claude/solar/external-tools/workshop/'
def load(p):
  try:return subprocess.check_output(['git','-C','/home/claude/solar','show','HEAD:external-tools/workshop/'+p],stderr=subprocess.DEVNULL).decode()
  except subprocess.CalledProcessError:
    return open({'festival/joy/companion.js':'/tmp/joy/companion.js','festival/joy/launch.js':'/tmp/launch.js','xmas26/live.mjs':'/tmp/wl/live.mjs','xmas26/season-pack.mjs':'/tmp/wl/season-pack.mjs','xmas26/joy/companion.js':'/tmp/wl/companion.js','ag-beta/agreement/christmas.mjs':'/tmp/wl/agx.mjs'}[p],newline='').read()
class F:
  def __init__(s,p):s.p=p;s.t=load(p)
  def r(s,a,b,n=1):
    assert s.t.count(a)==n,(s.p,a[:80],s.t.count(a));s.t=s.t.replace(a,b)
  def save(s):open(R+s.p,'w',newline='').write(s.t)
WIN='["raya","2027-03-08","2027-03-13"]';NEW=WIN+',["merdeka","2027-08-24","2027-09-01"],["midautumn","2027-09-08","2027-09-16"]'
f=F('festival/boot.js');f.r(WIN,NEW);f.save()
f=F('xmas26/season-pack.mjs');f.r(WIN,NEW);f.save()
f=F('workspace.mjs');f.r("'countdown','cny','raya']","'countdown','cny','raya','merdeka','midautumn']");f.save()
f=F('ag-beta/agreement/christmas.mjs');f.r("['countdown','cny','raya']","['countdown','cny','raya','merdeka','midautumn']",2);f.save()
f=F('xmas26/live.mjs');f.r("'countdown','cny','raya'].includes","'countdown','cny','raya','merdeka','midautumn'].includes");f.r("raya:'Selamat Hari Raya'})","raya:'Selamat Hari Raya',merdeka:en?'Happy National Day':'国庆日快乐',midautumn:en?'Happy Mid-Autumn':'中秋快乐'})");f.save()
f=F('festival/joy/launch.js');f.r("({raya:'Selamat Hari Raya',","({merdeka:say('国庆日快乐','Happy National Day','Selamat Hari Merdeka'),midautumn:say('中秋快乐','Happy Mid-Autumn','Selamat Pesta Tanglung'),raya:'Selamat Hari Raya',");f.save()
for p in('festival/joy/companion.js','xmas26/joy/companion.js'):
  f=F(p);f.r("raya:[7,9,7,4,2,4,0,null,4,7,9,12,9,7,4,null]}","raya:[7,9,7,4,2,4,0,null,4,7,9,12,9,7,4,null],merdeka:[0,4,7,7,9,7,4,null,5,9,12,12,11,9,7,null],midautumn:[12,9,7,null,4,7,9,null,7,4,2,null,0,2,4,null]}")
  f.r(" raya:'<path fill",""" merdeka:'<path fill="#16247c" stroke="#ffcc00" stroke-width="3" d="M60 52Q66 14 108 18T148 62Z"/><path d="M62 47Q104 38 147 57" stroke="#d8202f" stroke-width="9" fill="none"/><path d="M63 52Q104 44 146 63" stroke="#fff" stroke-width="4" fill="none"/><path d="M106 21l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3Z" fill="#ffcc00"/>',
 midautumn:'<path d="M74 52C56 22 58 -8 72 -4C86 0 90 26 92 48Z" fill="#fff6e6" stroke="#e8b9a8" stroke-width="3"/><path d="M118 50C120 20 132 -8 146 -2C158 6 146 36 134 56Z" fill="#fff6e6" stroke="#e8b9a8" stroke-width="3"/><path d="M76 42C68 22 68 8 74 8C80 10 83 28 84 42ZM126 44C128 26 136 8 142 12C146 18 138 36 132 48Z" fill="#ffb3b8"/><circle cx="105" cy="46" r="8" fill="#ffc95c"/>',
 raya:'<path fill""");f.save()
f=F('xmas26/inside.css');a=' html[data-festival=raya]{';f.r(a,' html[data-festival=merdeka]{--night:#0a1030;--pine:#23306e;--accent:#a81f35;--gold:#ffd36b;--motif:"✦"}\n html[data-festival=midautumn]{--night:#0a1232;--pine:#2f3c7c;--accent:#7a4a2c;--gold:#ffe0a0;--motif:"☾"}\n'+a);f.save()
f=F('festival/theme-preview.js');f.r("['raya',['开斋节','Hari Raya Aidilfitri','Hari Raya Aidilfitri']]]","['raya',['开斋节','Hari Raya Aidilfitri','Hari Raya Aidilfitri']],['merdeka',['国庆日','National Day','Hari Merdeka']],['midautumn',['中秋节','Mid-Autumn Festival','Pesta Tanglung']]]");f.save()
f=F('festival/festivals.css')
f.r(":root[data-season=raya]{",":root[data-season=merdeka]{--sky:#22307a;--season-shade:#070c28;--accent:#ffd0d4;--glass:#141b47eb;--action:#a81f35;--gilt:#ffdd8a}\n:root[data-season=midautumn]{--sky:#33418a;--season-shade:#080e2b;--accent:#d9e2ff;--glass:#171f48eb;--action:#8a5630;--gilt:#ffe3a0}\n:root[data-season=raya]{")
f.r("[data-season=raya]) #vscene .vcopy","[data-season=raya],[data-season=merdeka],[data-season=midautumn]) #vscene .vcopy")
f.r("[data-season=raya] body main .button.primary:before",'[data-season=midautumn] body main .button.primary:before{content:"●"}\n[data-season=raya] body main .button.primary:before');f.save()
# season21: every rule that lists the festivals together also covers the two new ones
f=F('season21.css')
for k in('season','workshop-season'):
  f.t=re.sub(r'(?:(?<==cny\],)|(?<==countdown\],))\[data-'+k+r'=raya\]',f'[data-{k}=raya],[data-{k}=merdeka],[data-{k}=midautumn]',f.t)
def block(n,night,shine,glint,bits):
  b=','.join(())
  return f"""html:is(#v3,#tool3,html):is([data-season={n}],[data-workshop-season={n}]){{--night:{night};--shine:{shine};--glint:{glint};--ws-bg:{night};--ws-card:color-mix(in srgb,{shine} 38%,{night});--scene:url(/festival/art/{n}.svg);--scene-open:url(/festival/art/{n}-open.svg);--art:var(--scene);--fx:url(/festival/art/{n}-fx.svg);--sign:none;--bit:{bits[0]};--bit2:{bits[1]};--bit3:{bits[2]};
"""+''.join(f" & body #vgrid .v-{c}{{--pic:url(/festival/art/{n}-{c}.svg)}}\n" for c in('quotation','card','roi','ag','energy','snapdoc'))+f" & body #agForm{{--pic:url(/festival/art/{n}-ag.svg)}}}}\n"
a="html:is(#v3,#tool3,html):is([data-season=raya],[data-workshop-season=raya]){--scene:"
f.r(a,block('merdeka','#0a1030','#28357c','#ffd98a',('#ff5a5f','#ffffff','#ffd36b'))+block('midautumn','#0a1232','#35438c','#ffe3a0',('#ffc95c','#ffe9b8','#ffb347'))+a)
a="#v3[data-season=raya] .workshop-snow i{"
f.r(a,"#v3[data-season=merdeka] .workshop-snow i{width:5px;height:9px;border-radius:1px}\n#v3[data-season=midautumn] .workshop-snow i{width:6px;height:5px;border-radius:60% 40% 60% 40%}\n"+a)
a="#v3[data-season=raya] body:not(.workspace-active) #vscene::after{animation"
f.t+='''
/* National Day and Mid-Autumn: the wish button sits under the search row, clear of the flag and the lanterns. */
@media screen and (min-width:781px){html#v3#v3[data-workshop-ready]:is([data-season=merdeka],[data-season=midautumn]) body{
 & #vscene{min-height:clamp(268px,22.5vw,336px);padding-bottom:62px}
 & #vgift{top:auto!important;bottom:14px!important;right:auto!important;left:4.05%!important}}}
'''
f.r(a,"#v3[data-season=midautumn] body:not(.workspace-active) #vscene::after{animation:fest-sway 7s ease-in-out infinite alternate}\n"+a);f.save()
# home page logic
f=F('festival/festivals.js')
f.r(" const cny=season==='cny',raya=season==='raya';"," const cny=season==='cny',raya=season==='raya',countdownOn=season==='countdown';\n // Festivals that only need words here; their pictures, opening and sky live in their own files.\n const EXTRA={merdeka:{title:['国庆日快乐','Happy National Day','Selamat Hari Merdeka'],line:['马来西亚，生日快乐','Happy birthday, Malaysia','Selamat ulang tahun, Malaysia'],small:['8 月 31 日 · 1957–2027','31 August · 1957–2027','31 Ogos · 1957–2027']},midautumn:{title:['中秋快乐','Happy Mid-Autumn','Selamat Pesta Tanglung'],line:['月圆，人团圆','A full moon, a warm reunion','Bulan penuh, keluarga bersama'],small:['八月十五 · 2027 年 9 月 15 日','15 September 2027','15 September 2027']}}[season];")
f.r(" if(!cny&&!raya){\n   const board"," if(countdownOn){\n   const board")
f.r("const clockOnly=!cny&&!raya&&(","const clockOnly=countdownOn&&(")
f.r("title.innerHTML=cny?","title.innerHTML=EXTRA?'<b>'+say(...EXTRA.title)+'</b><span>'+say(...EXTRA.line)+'</span><small>'+say(...EXTRA.small)+'</small>':cny?")
f.r("   if(!cny&&!raya){\n     countdown(title);","   if(EXTRA)title.querySelector('b').style.fontSize=say(1,0,0)?'min(12.5vw,12vh,92px)':'min(8.6vw,9vh,70px)';\n   if(countdownOn){\n     countdown(title);")
f.r("  zh:()=>cny?","  zh:()=>EXTRA?EXTRA.title[0]:cny?");f.r("  en:()=>cny?","  en:()=>EXTRA?EXTRA.title[1]:cny?");f.r("  ms:()=>cny?","  ms:()=>EXTRA?EXTRA.title[2]:cny?");f.save()
# openings
f=F('festival/opening31.js')
f.r('seg(t,.12,1.25))*760','seg(t,.12,1.25))*810')
f.r('const n=72,cw=sw/n;c.drawImage(o.dim,x0,y0,sw,sh);for(let i=0;i<n;i++){const a=on((i+.5)*900/n);if(a<=0)continue;c.globalAlpha=a;c.drawImage(o.lit,i*o.lit.width/n,0,o.lit.width/n,o.lit.height,x0+i*cw,y0,cw+.6,sh)}c.globalAlpha=1}',"const n=36,A=[];let lo=1,hi=0;for(let i=0;i<=n;i++){const a=Math.max(0,Math.min(1,on(i*900/n)));A.push(a);lo=Math.min(lo,a);hi=Math.max(hi,a)}c.drawImage(o.dim,x0,y0,sw,sh);if(hi<=0)return;if(hi-lo<.004){c.globalAlpha=hi;c.drawImage(o.lit,x0,y0,sw,sh);c.globalAlpha=1;return}/* one soft mask, so no strip edges show */const L=o.lit,m=o.mix||(o.mix=sheet(L.width,L.height)),k=m.getContext('2d'),g=k.createLinearGradient(0,0,m.width,0);A.forEach((a,i)=>g.addColorStop(i/n,'rgba(0,0,0,'+a+')'));k.globalCompositeOperation='copy';k.drawImage(L,0,0);k.globalCompositeOperation='destination-in';k.fillStyle=g;k.fillRect(0,0,m.width,m.height);c.drawImage(m,x0,y0,sw,sh)}")
f.r("cny: red doors open on a lantern street / raya: a ketupat is woven, oil lamps catch one by one */","cny: red doors open on a lantern street / raya: a ketupat is woven, oil lamps catch one by one\n   merdeka: the city lights up and the flag unfurls / midautumn: the moon rises and a rabbit leaps across it */")
f.r("raya:{logo:1.75,text:2.1,end:5}}","raya:{logo:1.75,text:2.1,end:5},merdeka:{logo:2.35,text:2.7,end:5.8},midautumn:{logo:2.3,text:2.65,end:5.8}}")
f.r("raya:['#03151f','#07333a','#0d4d49']}","raya:['#03151f','#07333a','#0d4d49'],merdeka:['#060a24','#131b52','#5a2a62'],midautumn:['#070c28','#18225a','#4a4a86']}")
f.r("\nfunction play(stage",open('open2.js').read()+"\nfunction play(stage");f.save()
# live scene
f=F('festival/scene.js')
f.r("['original', 'countdown', 'cny', 'raya'].includes(theme)","['original', 'countdown', 'cny', 'raya', 'merdeka', 'midautumn'].includes(theme)")
x=open('scene2.glsl').read();A,B=x.split('//--PARTICLES--\n')
f.r("const hex = v =>",A+"const hex = v =>")
f.r("const DOT = ",B+"const DOT = ")
f.r("raya: ['#031a22', '#07362f', '#0f7a5c', '#ffd98a', '#63e0b0'] }","raya: ['#031a22', '#07362f', '#0f7a5c', '#ffd98a', '#63e0b0'], merdeka: ['#080e30', '#24123c', '#c22a40', '#ff6a6e', '#6f92ff'], midautumn: ['#0a1236', '#1f2354', '#8f86d8', '#ffe2a0', '#a9c4ff'] }")
f.r("cny: SILK, raya: LATTICE }","cny: SILK, raya: LATTICE, merdeka: RIBBONS, midautumn: MOONMIST }")
f.r("cny: DRAGON, raya: MOONLIGHT }","cny: DRAGON, raya: MOONLIGHT, merdeka: FLAG, midautumn: JADE }")
f.r("  } else {\n    for (let s = 0; s < 7; s++)",open('data2.js').read()+"  } else {\n    for (let s = 0; s < 7; s++)")
f.r("  const h = hour(), hello = ",open('lines2.js').read()+"  const h = hour(), hello = ")
f.r("raya: ['#04202a',","merdeka: ['#0a1030', '#1c1238', '#253274', '#141b47', '#0a0f2c', '#18204f', '#0e1438', '#080d2a'], midautumn: ['#0a1232', '#1a1f4c', '#2c386e', '#171f48', '#0b1230', '#1c2552', '#111839', '#0a1130'], raya: ['#04202a',")
f.r("raya: .505 }","raya: .505, merdeka: .515, midautumn: .49 }")
f.r("main.style.fontSize = size + 'px'; sub.style","box.hidden = false; main.style.fontSize = size + 'px'; sub.style")
f.r("'festive-zh' :","'festive-zh2' :")
f.r("html.scene-talks:is([data-season=cny],[data-season=raya])","html.scene-talks:is([data-season=cny],[data-season=raya],[data-season=merdeka],[data-season=midautumn])")
f.r("theme === 'countdown' ? '& #vscene::after{display:none!important}'","['countdown', 'merdeka'].includes(theme) ? '& #vscene::after{display:none!important}'")
f.save()
