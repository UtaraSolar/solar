import re,sys
R='/home/claude/solar/external-tools/workshop/';H=__file__.rsplit('/',1)[0]+'/'
class F:
  def __init__(s,p):s.p=p;s.t=open(R+p,newline='').read()
  def r(s,a,b,n=1):
    assert s.t.count(a)==n,(s.p,a[:90],s.t.count(a));s.t=s.t.replace(a,b)
  def save(s):open(R+s.p,'w',newline='').write(s.t)
W='["merdeka","2027-08-24","2027-09-01"]'
for p in('festival/boot.js','xmas26/season-pack.mjs'):f=F(p);f.r(W,'["haji","2027-05-12","2027-05-19"],["wesak","2027-05-19","2027-05-21"],'+W);f.save()
f=F('workspace.mjs');f.r("'merdeka','midautumn']","'merdeka','midautumn','haji','wesak']");f.save()
f=F('ag-beta/agreement/christmas.mjs');f.r("'merdeka','midautumn']","'merdeka','midautumn','haji','wesak']",2);f.save()
f=F('xmas26/live.mjs');f.r("'merdeka','midautumn'].includes","'merdeka','midautumn','haji','wesak'].includes");f.r("merdeka:en?","haji:en?'Selamat Hari Raya Haji':'哈芝节快乐',wesak:en?'Happy Wesak Day':'卫塞节快乐',merdeka:en?");f.save()
f=F('festival/joy/launch.js');f.r("({merdeka:say(","({haji:say('哈芝节快乐','Selamat Hari Raya Haji','Selamat Hari Raya Haji'),wesak:say('卫塞节快乐','Happy Wesak Day','Selamat Hari Wesak'),merdeka:say(");f.save()
for p in('festival/joy/companion.js','xmas26/joy/companion.js'):
  f=F(p);f.r("midautumn:[12,9,7,","haji:[0,4,5,7,null,9,7,5,4,null,2,4,0,null,7,null],wesak:[7,null,9,12,null,9,7,null,4,null,7,4,2,null,0,null],midautumn:[12,9,7,")
  f.r(" merdeka:'<path fill",""" haji:'<path d="M66 50Q64 14 105 12T146 52Z" fill="#fff8ea" stroke="#d9b877" stroke-width="3"/><path d="M65 44Q105 32 146 46L147 56Q105 42 64 54Z" fill="#1f6a78"/><path d="M105 18l3 6 6-3-3 6 6 3-6 3 3 6-6-3-3 6-3-6-6 3 3-6-6-3 6-3-3-6 6 3Z" fill="#e0a84a"/>',
 wesak:'<g stroke="#d9789f" stroke-width="2"><path d="M105 50C78 48 66 32 66 18C84 20 98 32 105 50Z" fill="#ffc4da"/><path d="M105 50C132 48 144 32 144 18C126 20 112 32 105 50Z" fill="#ffc4da"/><path d="M105 52C88 40 84 20 92 4C104 14 108 34 105 52Z" fill="#ffdbe7"/><path d="M105 52C122 40 126 20 118 4C106 14 102 34 105 52Z" fill="#ffdbe7"/><path d="M105 52C94 36 96 14 105 0C114 14 116 36 105 52Z" fill="#fff4f8"/></g><circle cx="105" cy="48" r="6" fill="#ffd66b"/>',
 merdeka:'<path fill""");f.save()
f=F('xmas26/inside.css');a=' html[data-festival=merdeka]{';f.r(a,' html[data-festival=haji]{--night:#071626;--pine:#1b4a60;--accent:#9a5a34;--gold:#ffd99a;--motif:"✦"}\n html[data-festival=wesak]{--night:#160d2c;--pine:#523071;--accent:#a3447a;--gold:#ffd9b0;--motif:"❀"}\n'+a);f.save()
f=F('festival/theme-preview.js');f.r("['merdeka',['国庆日'","['haji',['哈芝节','Hari Raya Haji','Hari Raya Haji']],['wesak',['卫塞节','Wesak Day','Hari Wesak']],['merdeka',['国庆日'");f.save()
f=F('festival/festivals.css')
f.r(":root[data-season=merdeka]{",":root[data-season=haji]{--sky:#1a4a60;--season-shade:#061421;--accent:#ffe0b8;--glass:#0f2c3eeb;--action:#9a5a34;--gilt:#ffd99a}\n:root[data-season=wesak]{--sky:#55317a;--season-shade:#120a26;--accent:#ffd3e2;--glass:#2a1a48eb;--action:#a3447a;--gilt:#ffd9b0}\n:root[data-season=merdeka]{")
f.r("[data-season=merdeka],[data-season=midautumn])","[data-season=merdeka],[data-season=midautumn],[data-season=haji],[data-season=wesak])");f.save()
f=F('season21.css')
for k in('season','workshop-season'):f.t=f.t.replace(f'[data-{k}=merdeka],[data-{k}=midautumn]',f'[data-{k}=merdeka],[data-{k}=midautumn],[data-{k}=haji],[data-{k}=wesak]')
def block(n,night,shine,glint,bits):
  return f"""html:is(#v3,#tool3,html):is([data-season={n}],[data-workshop-season={n}]){{--night:{night};--shine:{shine};--glint:{glint};--ws-bg:{night};--ws-card:color-mix(in srgb,{shine} 38%,{night});--scene:url(/festival/art/{n}.svg);--scene-open:url(/festival/art/{n}-open.svg);--art:var(--scene);--fx:url(/festival/art/{n}-fx.svg);--sign:none;--bit:{bits[0]};--bit2:{bits[1]};--bit3:{bits[2]};
"""+''.join(f" & body #vgrid .v-{c}{{--pic:url(/festival/art/{n}-{c}.svg)}}\n" for c in('quotation','card','roi','ag','energy','snapdoc'))+f" & body #agForm{{--pic:url(/festival/art/{n}-ag.svg)}}}}\n"
a="html:is(#v3,#tool3,html):is([data-season=merdeka],[data-workshop-season=merdeka]){--night:"
f.r(a,block('haji','#071626','#1b4f66','#ffd99a',('#ffd99a','#fff3d8','#e8a86a'))+block('wesak','#160d2c','#5a3580','#ffd9b0',('#ffb3cf','#ffe1ec','#ffd98a'))+a)
a="#v3[data-season=merdeka] .workshop-snow i{"
f.r(a,"#v3[data-season=haji] .workshop-snow i{width:4px;height:4px;border-radius:50%;box-shadow:0 0 9px 2px var(--bit);animation-name:fest-firefly}\n#v3[data-season=wesak] .workshop-snow i{width:10px;height:7px;border-radius:90% 10% 90% 10%}\n"+a)
a="#v3[data-season=midautumn] body:not(.workspace-active) #vscene::after{animation"
f.r(a,"#v3:is([data-season=haji],[data-season=wesak]) body:not(.workspace-active) #vscene::after{animation:fest-sway 7s ease-in-out infinite alternate}\n"+a);f.save()
f=F('festival/festivals.js')
f.r("const EXTRA={merdeka:","const EXTRA={haji:{title:['哈芝节快乐','Selamat Hari Raya Haji','Selamat Hari Raya Haji'],line:['愿你平安，阖家安康','Peace and good health to your family','Semoga anda sekeluarga sejahtera'],small:['AIDILADHA','AIDILADHA','AIDILADHA']},wesak:{title:['卫塞节快乐','Happy Wesak Day','Selamat Hari Wesak'],line:['愿你平安自在','Peace and ease to you','Semoga anda damai dan tenang'],small:['2027 年 5 月 20 日','20 May 2027','20 Mei 2027']},merdeka:");f.save()
f=F('festival/opening31.js')
f.r("a rabbit leaps across it */","a rabbit leaps across it\n   haji: a rosette of light becomes the turning stars / wesak: a drop falls and a lotus opens */")
f.r("midautumn:{logo:2.3,text:2.65,end:5.8}}","midautumn:{logo:2.3,text:2.65,end:5.8},haji:{logo:2.35,text:2.7,end:6},wesak:{logo:2.6,text:2.95,end:6.2}}")
f.r("midautumn:['#070c28','#18225a','#4a4a86']}","midautumn:['#070c28','#18225a','#4a4a86'],haji:['#05121f','#0e3347','#5a5a5c'],wesak:['#120a26','#3a2158','#8a5684']}")
f.r("\nfunction play(stage","\n"+open(H+'open3.js').read()+"\nfunction play(stage");f.save()
f=F('festival/scene.js')
f.r("'merdeka', 'midautumn'].includes(theme)) return","'merdeka', 'midautumn', 'haji', 'wesak'].includes(theme)) return")
A,B=open(H+'scene3.glsl').read().split('//--PARTICLES--\n')
f.r("const hex = v =>",A+"const hex = v =>");f.r("const DOT = ",B+"const DOT = ")
f.r("'#ffe2a0', '#a9c4ff'] }","'#ffe2a0', '#a9c4ff'], haji: ['#06182a', '#123c50', '#e0955a', '#ffcf92', '#6fb6c8'], wesak: ['#170c30', '#3f2462', '#d07aa8', '#ffe0b4', '#c79aff'] }")
f.r("midautumn: MOONMIST }","midautumn: MOONMIST, haji: DUNES, wesak: RIPPLES }");f.r("midautumn: JADE }","midautumn: JADE, haji: PILGRIMS, wesak: LOTUS }")
f.r("  } else {\n    for (let s = 0; s < 7; s++)",open(H+'data3.js').read()+"  } else {\n    for (let s = 0; s < 7; s++)")
f.r("  const h = hour(), hello = ",open(H+'lines3.js').read()+"  const h = hour(), hello = ")
f.r("raya: ['#04202a',","haji: ['#071626', '#0f2c3e', '#1c4d62', '#0f2f42', '#06131f', '#123649', '#0a2231', '#061523'], wesak: ['#160d2c', '#2c1748', '#54306f', '#2b194a', '#120a26', '#361f58', '#1f1238', '#150c2a'], raya: ['#04202a',")
f.r("midautumn: .49 }","midautumn: .49, haji: .50, wesak: .49 }")
f.r("[data-season=merdeka],[data-season=midautumn])#v3","[data-season=merdeka],[data-season=midautumn],[data-season=haji],[data-season=wesak])#v3");f.save()
f=F('notices/view.mjs');f.r("midautumn:['petal',","haji:['star',['#ffd99a','#fff3d8','#8fd0e0']],wesak:['petal',['#ffb3cf','#ffe1ec','#ffd98a']],midautumn:['petal',");f.save()
