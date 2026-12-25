import random,math
from glyph import ch
W,H=900,260
def svg(body,defs='',vb=f'0 0 {W} {H}'):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><defs>{defs}</defs>{body}</svg>'
def grad(i,stops,x2=0,y2=1):return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)+'</linearGradient>'
def rad(i,stops):return f'<radialGradient id="{i}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)+'</radialGradient>'
def R(x,y,w,h,f,o='',rx=0):return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}"'+(f' rx="{rx}"' if rx else '')+(' '+o if o else '')+'/>'
def P(d,f='none',o=''):return f'<path d="{d}" fill="{f}" {o}/>'
def C(x,y,r,f,o=''):return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" {o}/>'
def stars(seed,n,ymax,col='#fff'):
  r=random.Random(seed);return ''.join(C(r.uniform(0,W),r.uniform(0,ymax),r.uniform(.4,1.3),col,f'opacity="{r.uniform(.25,.8):.2f}"') for _ in range(n))
def solar(x,y,w,h,skew,cols=5,rows=2):
  g=f'<g transform="translate({x} {y}) skewX({skew})">'+R(0,0,w,h,'#12305a','stroke="#8fb9e6" stroke-width="1.2"',1.5)
  g+=''.join(P(f'M{w*i/cols:.1f} 0V{h}',o='stroke="#6f9dd0" stroke-width=".8"') for i in range(1,cols))+''.join(P(f'M0 {h*i/rows:.1f}H{w}',o='stroke="#6f9dd0" stroke-width=".8"') for i in range(1,rows))
  return g+P(f'M{w*.08:.1f} {h}L{w*.3:.1f} 0H{w*.42:.1f}L{w*.2:.1f} {h}Z','#fff','opacity=".16"')+'</g>'
# ---------- countdown: harbour city at midnight
def countdown():
  r=random.Random(7);d=grad('s',[(0,'#0a0f2e',1),(.55,'#27205c',1),(.82,'#6a3a7c',1),(1,'#b0607a',1)])+rad('g',[(0,'#ffd9a0',.75),(1,'#ffd9a0',0)])+grad('w',[(0,'#3b2a63',1),(1,'#0d1233',1)])+'<linearGradient id="mg"><stop offset=".22" stop-color="#000"/><stop offset=".5" stop-color="#fff"/></linearGradient><mask id="m"><rect width="900" height="260" fill="url(#mg)"/></mask>'
  b=R(0,0,W,H,'url(#s)')+stars(3,90,130)+f'<ellipse cx="620" cy="205" rx="330" ry="70" fill="url(#g)" opacity=".5"/>'
  def sky(base,col,lo,hi,wmin,wmax,lit,op):
    x=300 if lo>40 else 230;o=''
    while x<W:
      w=r.uniform(wmin,wmax);h=r.uniform(lo,hi);y=base-h;o+=R(x,y,w,h+2,col)
      if r.random()<.4:o+=R(x+w*.3,y-7,w*.4,8,col)
      if r.random()<.25:o+=R(x+w/2-.6,y-20,1.2,20,col)
      for wy in range(int(y)+6,int(base)-4,8):
        for wx in range(int(x)+4,int(x+w)-4,7):
          if r.random()<lit:o+=R(wx,wy,3,4,r.choice(['#ffd98a','#ffe9bd','#ffb36b','#a9c8ff']),f'opacity="{r.uniform(op*.6,op):.2f}"')
      x+=w+r.uniform(0,4)
    return o
  b+='<g mask="url(#m)">'+sky(200,'#2c2560',38,96,18,34,.16,.5)
  # slim observation tower, invented
  b+=P('M700 200L704 88H712L716 200Z','#4a3f8c')+f'<ellipse cx="708" cy="84" rx="17" ry="9" fill="#5a4da6"/>'+R(691,80,34,4,'#ffd98a','opacity=".9"')+P('M706 76L708 34L710 76Z','#5a4da6')+C(708,34,2.4,'#ff8f8f')
  b+=sky(200,'#141238',22,62,24,44,.3,.95)+'</g>'
  b+=R(0,200,W,60,'url(#w)')
  for i in range(70):
    x=r.uniform(300,W);y=r.uniform(204,256);b+=R(x,y,r.uniform(8,34),1.4,r.choice(['#ffd98a','#ff9f7d','#b79cff','#8ce6ff']),f'opacity="{r.uniform(.12,.5)*(1-(y-204)/75):.2f}"',.7)
  # jetty, home with solar roof
  b+=P('M560 260L590 226H900V260Z','#0b0c26')+R(650,196,150,36,'#231b4a')+P('M636 198L668 164H792L814 198Z','#38296b')+solar(684,169,92,24,-28,6,2)
  for x in (664,700,758):b+=R(x,206,16,16,'#ffd98a','',1)+R(x+7.4,206,1.2,16,'#a56a3a')
  b+=R(730,204,16,28,'#ffbf73','',1)
  for i in range(9):b+=C(596+i*8,227-(i%2),1.7,'#ffe6b0')
  return svg(b,d)
def burst(x,y,rr,cols,n=26,seed=1):
  r=random.Random(seed);o=f'<circle cx="{x}" cy="{y}" r="{rr*1.15:.0f}" fill="url(#h)"/>'
  for i in range(n):
    a=i*2*math.pi/n;k=1 if i%2 else .72;x1,y1=x+math.cos(a)*rr*.26,y+math.sin(a)*rr*.26;x2,y2=x+math.cos(a)*rr*k,y+math.sin(a)*rr*k+rr*.07*k;c=cols[i%len(cols)]
    o+=P(f'M{x1:.1f} {y1:.1f}Q{(x1+x2)/2:.1f} {(y1+y2)/2-2:.1f} {x2:.1f} {y2:.1f}',o=f'stroke="{c}" stroke-width="1.7" stroke-linecap="round"')+C(x2,y2,2.1,'#fff6d8')
    if i%2:o+=C(x+math.cos(a+.1)*rr*1.12,y+math.sin(a+.1)*rr*1.12+rr*.09,1.1,c)
  return o
def countdown_fx():
  d=rad('h',[(0,'#ffdf9a',.16),(1,'#ffdf9a',0)])
  b=burst(486,64,44,['#8ce6ff','#d9f6ff'],24)+burst(604,40,34,['#ff9f9f','#ffd0a8'],22)+burst(790,66,58,['#ffd37a','#fff0bf'],30)+burst(866,140,26,['#c6a6ff','#eadcff'],18)
  # neon 2027
  def digit(ch,x):
    D={'2':'M0 9Q0 0 11 0T22 10Q22 18 0 34H22','0':'M11 0Q22 0 22 17T11 34Q0 34 0 17T11 0Z','7':'M0 0H22L8 34'}[ch]
    return f'<g transform="translate({x} 88)">'+P(D,o='stroke="#ffb45e" stroke-width="9" opacity=".22" stroke-linejoin="round" stroke-linecap="round"')+P(D,o='stroke="#fff0c9" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"')+'</g>'
  return svg(b,d),svg(''.join(digit(c,548+i*32) for i,c in enumerate('2027')))
# ---------- cny: Penang-style shophouse street
def lan(x,y,s,string=0):
  o=(P(f'M{x} {y-string-s*.9:.1f}V{y-s*.8:.1f}',o='stroke="#f3c26a" stroke-width="1"') if string else '')+f'<circle cx="{x}" cy="{y}" r="{s*2.1:.1f}" fill="url(#lg)"/>'
  o+=f'<ellipse cx="{x}" cy="{y}" rx="{s}" ry="{s*.8:.1f}" fill="url(#lb)"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{s*k:.1f}" ry="{s*.8:.1f}" fill="none" stroke="#ffc861" stroke-width=".9" opacity=".75"/>' for k in (.35,.72))
  o+=R(x-s*.36,y-s*.95,s*.72,s*.2,'#ffd67c','',1)+R(x-s*.36,y+s*.75,s*.72,s*.2,'#ffd67c','',1)+P(f'M{x} {y+s*.95:.1f}v{s*.35:.1f}',o='stroke="#ffd67c" stroke-width="1.2"')+P(f'M{x-s*.14:.1f} {y+s*1.3:.1f}h{s*.28:.1f}l{s*.08:.1f} {s*.7:.1f}h-{s*.44:.1f}Z','#f0532d')
  return o
LD=rad('lg',[(0,'#ffb04a',.5),(1,'#ffb04a',0)])+rad('lb',[(0,'#ffcf6b',1),(.5,'#f4441f',1),(1,'#9c0d18',1)])
def cloud(x,y,s,o=.5):return f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke="#ffd98a" stroke-width="2" stroke-linecap="round" opacity="{o}">'+P('M0 20H70M14 20Q4 8 16 4Q26 2 26 12Q30-4 46 0Q60 6 50 20M18 12Q18 8 22 9M42 9Q42 5 47 7',o='')+'</g>'
def cny():
  r=random.Random(11);d=grad('s',[(0,'#2b0a18',1),(.6,'#6d1724',1),(1,'#c2462c',1)])+LD+rad('g',[(0,'#ffbe6a',.6),(1,'#ffbe6a',0)])+grad('rf',[(0,'#5b2a2c',1),(1,'#391519',1)])
  b=R(0,0,W,H,'url(#s)')+stars(5,55,90,'#ffe9bd')+cloud(330,40,1,.35)+cloud(560,24,.8,.4)+cloud(800,58,.9,.35)+'<ellipse cx="660" cy="220" rx="330" ry="80" fill="url(#g)" opacity=".7"/>'
  cols=[('#b98b5e','#f4d9a8'),('#4f7d78','#cdeae2'),('#a5573f','#ffd2b0'),('#5e6f9a','#d6e0ff'),('#8f6a86','#f3d6ee'),('#a98a3e','#fff0bf')]
  x=430
  for i in range(6):
    w=80;top=108+(6 if i%2 else 0);c,t=cols[i]
    b+=P(f'M{x-3} {top}L{x+8} {top-24}H{x+w-8}L{x+w+3} {top}Z','url(#rf)')
    b+=''.join(P(f'M{x+8+k*9.2:.1f} {top-24}L{x-1+k*10.4:.1f} {top}',o='stroke="#7d3f3a" stroke-width="1"') for k in range(8))
    if i in(1,4):b+=solar(x+18,top-20,44,14,-20,4,2)
    b+=R(x,top,w,H-top,c)+R(x,top,w,5,t,'opacity=".7"')+R(x,top+52,w,6,t,'opacity=".55"')
    for k in range(3):
      wx=x+9+k*22.5;b+=P(f'M{wx} {top+44}V{top+22}a8.5 9 0 0 1 17 0V{top+44}Z','#ffd483')+P(f'M{wx+8.5} {top+14}V{top+44}M{wx} {top+30}h17',o='stroke="#7a3b26" stroke-width="1.3"')+R(wx-3.4,top+22,3.2,22,'#3d4d3f')+R(wx+17.2,top+22,3.2,22,'#3d4d3f')
    # five-foot way
    b+=P(f'M{x+7} {H}V{top+86}Q{x+w/2} {top+62} {x+w-7} {top+86}V{H}Z','#2a0d14')+R(x+26,top+92,28,H,'#ffb861')+R(x+39,top+92,1.6,H,'#7a3b26')+R(x+19,top+94,5,44,'#c81f24')+R(x+56,top+94,5,44,'#c81f24')
    b+=''.join(R(x+sx,top+98+j*9,2,5,'#ffd98a') for sx in(20.5,57.5) for j in range(4))+R(x+27,top+72,26,8,'#7a1019','stroke="#ffd98a" stroke-width=".8"',1)
    x+=w
  b+=R(0,250,W,10,'#1b0710')
  # plum branch
  b+=P('M900 0Q850 26 836 60M868 18Q838 16 812 34M900 40Q874 60 872 92',o='stroke="#7a4a3a" stroke-width="4" stroke-linecap="round"')
  for i in range(17):
    px,py=r.choice([(836,58),(850,36),(866,20),(814,34),(830,24),(874,66),(872,90),(886,48)]);px+=r.uniform(-9,9);py+=r.uniform(-9,9)
    b+=''.join(C(px+math.cos(a*1.257)*3.6,py+math.sin(a*1.257)*3.6,2.9,r.choice(['#ff9db0','#ffc2cb'])) for a in range(5))+C(px,py,1.6,'#ffe08a')
  return svg(b,d)
def cny_fx():
  b=P('M410 0Q560 88 720 26T900 40',o='stroke="#f3c26a" stroke-width="1.4"')
  for x,y,s in[(470,46,14),(540,70,17),(612,74,15),(684,56,18),(756,46,14),(826,56,16)]:b+=lan(x,y,s,8)
  return svg(b,LD)
# ---------- raya: kampung by the padi field
def pelita(x,y,s=1,pole=26):
  return f'<circle cx="{x}" cy="{y-4*s}" r="{15*s}" fill="url(#pg)"/>'+R(x-.8,y,1.6,pole,'#3a2a18')+R(x-3.4*s,y,6.8*s,5*s,'#8a5a2a','',1)+P(f'M{x} {y-11*s}Q{x+4.4*s} {y-4*s} {x} {y}Q{x-4.4*s} {y-4*s} {x} {y-11*s}Z','#ffd36b')+P(f'M{x} {y-7*s}Q{x+2*s} {y-3*s} {x} {y}Q{x-2*s} {y-3*s} {x} {y-7*s}Z','#fff6cf')
PD=rad('pg',[(0,'#ffcc66',.75),(1,'#ffcc66',0)])
def palm(x,y,h,lean,s=1,c='#062420'):
  tx,ty=x+lean,y-h;o=P(f'M{x-3*s} {y}Q{x+lean*.2} {y-h*.5} {tx-1.5*s} {ty}h{3*s}Q{x+lean*.35} {y-h*.5} {x+4*s} {y}Z',c)
  for a in range(-200,30,29):
    q=math.radians(a);L=38*s;ex,ey=tx+math.cos(q)*L,ty+math.sin(q)*L*.62+12*s;o+=P(f'M{tx:.1f} {ty:.1f}Q{(tx+ex)/2:.1f} {(ty+ey)/2-15*s:.1f} {ex:.1f} {ey:.1f}Q{(tx+ex)/2+2:.1f} {(ty+ey)/2-5*s:.1f} {tx:.1f} {ty+3*s:.1f}Z',c)
  return o+''.join(C(tx+k*3.4*s,ty+4*s,2.7*s,'#0c3029') for k in(-1,0,1))
def raya():
  r=random.Random(5);d=grad('s',[(0,'#041c2a',1),(.55,'#0a4b4a',1),(.85,'#3d8a62',1),(1,'#cfa95a',1)])+PD+rad('g',[(0,'#ffdf9a',.55),(1,'#ffdf9a',0)])+grad('p',[(0,'#1c6a4f',1),(1,'#07302b',1)])
  b=R(0,0,W,H,'url(#s)')+stars(9,85,120,'#fff6d6')+C(610,62,56,'url(#g)')
  b+=P('M618 32A32 32 0 1 0 640 80A26 26 0 1 1 618 32Z','#ffe7a6')+P('M650 42l2.6 7 7.4.3-5.8 4.6 2 7.1-6.2-4.1-6.2 4.1 2-7.1-5.8-4.6 7.4-.3Z','#fff3c9')
  b+=P('M0 186Q160 150 330 178T640 160T900 176V260H0Z','#0b4a45')+P('M0 198Q220 178 460 194T900 186V260H0Z','url(#p)')
  for i in range(8):y=204+i*7;b+=P(f'M0 {y}Q300 {y-7-i} 900 {y-3}',o=f'stroke="#8fd3a0" stroke-width="{.7+i*.12:.1f}" opacity="{.16+i*.02:.2f}"')
  for i in range(130):x=r.uniform(0,W);y=r.uniform(206,258);b+=P(f'M{x:.0f} {y:.0f}q1-5 3-8',o=f'stroke="#a9e0a6" stroke-width="1" opacity="{r.uniform(.15,.5):.2f}"')
  b+=palm(520,206,96,-18,.95)+palm(872,214,128,14,1.15)+palm(836,212,84,-10,.8,'#0a332c')
  # stilt house
  for x in(676,706,742,778,806):b+=R(x,206,5,30,'#2a1a10')
  b+=R(666,164,152,44,'#6b3f22')+''.join(P(f'M666 {164+k*8.8:.1f}H818',o='stroke="#4a2914" stroke-width="1"') for k in range(1,5))
  b+=P('M650 168L684 120H798L834 168Z','#3a2016')+P('M684 120L690 108H792L798 120Z','#4a2b1c')+solar(704,126,80,32,-32,5,2)
  b+=P('M650 168h184v4'+''.join(f'l-4 5l-4-5' for _ in range(23))+'Z','#c98d4a')
  for x in(680,712,776):b+=R(x,176,20,20,'#ffd98a','',1)+P(f'M{x+10} 176v20M{x} 186h20',o='stroke="#7a4a22" stroke-width="1.4"')
  b+=R(744,174,20,34,'#ffc56b','',1)+R(753.4,174,1.2,34,'#7a4a22')+P('M738 238L742 208H766L772 238Z','#51301b')+''.join(P(f'M{741.4-k:.1f} {214+k*6}H{767+k:.1f}',o='stroke="#a06a38" stroke-width="1.6"') for k in range(4))
  for i,x in enumerate((560,592,624,656,830,862)):b+=pelita(x,214+(i%2)*3,1,24)
  return svg(b,d)
def ketupat(x,y,s,string):
  o=P(f'M{x} {y-string-s}V{y-s}',o='stroke="#e8c877" stroke-width="1"')+f'<g transform="translate({x} {y}) rotate(45) scale({s/16})">'+R(-12,-12,24,24,'#5faa58','',2)
  for i in range(4):
    for j in range(4):
      if (i+j)%2:o+=R(-12+i*6,-12+j*6,6,6,'#cfe58a')
  return o+R(-12,-12,24,24,'none','stroke="#2f6b3d" stroke-width="1.4"',2)+'</g>'+P(f'M{x-3} {y+s}q-3 9-7 15M{x+3} {y+s}q3 9 7 15M{x} {y+s}v17',o='stroke="#a8cf6c" stroke-width="2" stroke-linecap="round"')
def raya_fx():return svg(ketupat(486,50,15,60)+ketupat(548,84,18,100)+ketupat(728,40,14,50)+ketupat(790,66,17,80)+ketupat(856,42,14,50),PD)
# ---------- card art 120x90
V='0 0 120 90'
def glow(c):return rad('q',[(0,c,.5),(1,c,0)])
def base(c):return f'<ellipse cx="62" cy="48" rx="56" ry="42" fill="url(#q)"/>'
CARD={}
G='#ffd98a'
# countdown
n=glow('#8f7bff')
CARD['countdown-quotation']=svg(base(0)+P('M22 78V54L56 32L90 54V78Z','#3b2f7c')+P('M14 57L56 28L98 57L92 63L56 38L20 63Z','#6a58c9')+solar(50,38,32,13,-50 if 0 else 0,3,2).replace('skewX(0)','rotate(34)')+R(34,60,13,13,G,'',1)+R(58,58,14,20,'#ffb56b','',1)+burst(88,20,15,['#8ce6ff','#ffd37a'],14).replace('url(#h)','none'),n,V)
CARD['countdown-card']=svg(base(0)+'<g transform="rotate(-14 60 50)">'+R(24,30,70,44,'#4b3bb0','stroke="#a99bff" stroke-width="1.5"',6)+R(24,40,70,9,'#17143f')+R(32,57,16,10,G,'',2)+R(66,60,20,3,'#cfc6ff','',1)+'</g>'+''.join(R(20+i*9.5,12+(i*37%22),4,7,['#ffd37a','#8ce6ff','#ff9f9f','#c6a6ff'][i%4],f'transform="rotate({i*41} {22+i*9.5} {15+(i*37%22)})"',1) for i in range(10)),n,V)
CARD['countdown-roi']=svg(base(0)+''.join(R(20+i*18,74-h,12,h,'#5a48c2','',2) for i,h in enumerate((14,22,32,44)))+P('M18 58Q50 54 84 20',o=f'stroke="{G}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"')+burst(92,20,17,['#ffd37a','#fff0bf'],16).replace('url(#h)','none'),n,V)
CARD['countdown-ag']=svg(base(0)+R(28,20,62,58,'#f4f0ff','',6)+P('M28 34V26a6 6 0 0 1 6-6h50a6 6 0 0 1 6 6v8Z','#ff7f8e')+''.join(R(x,14,4,12,'#2b2360','',2) for x in(42,72))+P('M50 48l10-7v30M50 71h20',o='stroke="#4632a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'),n,V)
CARD['countdown-energy']=svg(base(0)+P('M30 82L62 40',o='stroke="#b9b2dd" stroke-width="3" stroke-linecap="round"')+burst(68,32,26,['#ffd37a','#fff6d8','#ffb36b'],26).replace('url(#h)','none')+C(68,32,5,'#fff'),n,V)
CARD['countdown-snapdoc']=svg(base(0)+C(60,48,31,'#251d5e',f'stroke="{G}" stroke-width="3"')+''.join(C(60+math.sin(a*math.pi/6)*25,48-math.cos(a*math.pi/6)*25,2.4 if a%3==0 else 1.3,'#fff0c9') for a in range(12))+P('M60 48V27M60 48L56 32',o='stroke="#fff0c9" stroke-width="3.4" stroke-linecap="round"')+C(60,48,3.4,'#ff9f7d'),n,V)
# cny
n=glow('#ff7a3d')
CARD['cny-quotation']=svg(base(0)+'<g transform="rotate(-9 50 50)">'+R(30,16,42,62,'#7d0f18','',5)+'</g><g transform="rotate(7 62 48)">'+R(42,14,44,64,'#e0312a','stroke="#ffcf7a" stroke-width="1.4"',5)+P('M42 19Q42 14 47 14H81Q86 14 86 19Q64 44 42 19Z','#b81c1f')+C(64,42,11,G)+ch('福',64,42,14,'#a3161c')+'</g>',n,V)
CARD['cny-card']=svg(base(0)+''.join(C(x,y,17,'#e8ac3f','stroke="#fff0b8" stroke-width="1.6"')+R(x-5,y-5,10,10,'#7c1620','stroke="#fff0b8" stroke-width="1.2"') for x,y in((40,56),(76,56),(58,32)))+P('M58 15V6M52 6h12',o='stroke="#f0532d" stroke-width="3" stroke-linecap="round"'),n,V)
rr=random.Random(4)
CARD['cny-roi']=svg(base(0)+P('M44 66h34l-5 18H49Z','#c62b2b')+R(41,62,40,7,G,'',2)+P('M61 64V44',o='stroke="#5a2f18" stroke-width="5"')+f'<ellipse cx="61" cy="34" rx="29" ry="25" fill="#2f7a45"/><ellipse cx="54" cy="26" rx="16" ry="13" fill="#46995a"/>'+''.join(C(61+math.cos(i*2.4)*(6+i*1.6),34+math.sin(i*2.4)*(5+i*1.3),4.1,'#ff9d2e')+C(60+math.cos(i*2.4)*(6+i*1.6),32.8+math.sin(i*2.4)*(5+i*1.3),1.2,'#ffe0a0') for i in range(12)),n,V)
CARD['cny-ag']=svg(base(0)+R(24,12,17,68,'#cf2523','stroke="#ffcf7a" stroke-width="1.3"',2)+R(81,12,17,68,'#cf2523','stroke="#ffcf7a" stroke-width="1.3"',2)+''.join(ch(c,x,21+k*16.4,13,G) for x,w in((32.5,'迎春纳福'),(89.5,'和气生财')) for k,c in enumerate(w))+'<g transform="rotate(45 61 46)">'+R(47,32,28,28,'#e0312a',f'stroke="{G}" stroke-width="1.6"',2)+'</g>'+ch('福',61,46,22,G),n,V)
CARD['cny-energy']=svg(P('M10 8Q60 24 112 8',o='stroke="#f3c26a" stroke-width="1.4"')+lan(36,42,16,10)+lan(82,48,20,12),LD,V)
def goat():
  # paper-cut goat, own drawing
  return P('M34 62Q30 44 44 40Q60 36 72 40L78 32Q74 22 82 20Q80 28 88 28L98 34Q97 41 88 41Q84 50 82 56L80 76H75L74 60Q62 64 50 60L48 76H43L42 60Q38 62 37 66Z','#e0312a')+P('M82 20Q70 10 62 20Q60 27 67 28',o='stroke="#ffd98a" stroke-width="3" stroke-linecap="round"')+C(87,33,1.5,G)+P('M90 41q1 6-2 9',o='stroke="#e0312a" stroke-width="2.4" stroke-linecap="round"')+P('M48 50q5-6 9 0t-6 3M62 48q5-5 8 0t-5 3',o=f'stroke="{G}" stroke-width="1.7" stroke-linecap="round"')
CARD['cny-snapdoc']=svg(base(0)+C(62,46,38,'#ffd98a','opacity=".95"')+C(62,46,33.5,'#fff1cf')+'<g transform="translate(7 5) scale(.86)">'+goat()+'</g>',n,V)
# raya
n=glow('#3fd19a')
CARD['raya-quotation']=svg(ketupat(44,44,17,40)+ketupat(80,34,15,30),PD,V)
def song(x,y,w,h,c1,c2):
  o=R(x,y,w,h,c1,'',3)
  for i in range(int(w//9)):
    for j in range(int(h//9)):
      cx,cy=x+5+i*9,y+5+j*9;o+=P(f'M{cx} {cy-3}l3 3-3 3-3-3Z',c2,'opacity=".8"')
  return o
CARD['raya-card']=svg(base(0)+'<g transform="rotate(-8 50 50)">'+R(26,20,44,58,'#0b5a48','',4)+'</g><g transform="rotate(8 64 48)">'+song(42,16,46,62,'#14916c','#ffe08a')+P('M42 20l23 20 23-20',o=f'stroke="{G}" stroke-width="2"')+C(65,46,10,'#0b5a48',f'stroke="{G}" stroke-width="1.6"')+P('M67 40a6.4 6.4 0 1 0 4 9.6a5 5 0 1 1-4-9.6Z',G)+'</g>',n,V)
CARD['raya-roi']=svg(base(0)+P('M14 80Q60 70 108 78',o='stroke="#8fd3a0" stroke-width="2"')+''.join(pelita(24+i*24,70-i*11,1.15,10+i*11) for i in range(4)),PD+n,V)
CARD['raya-ag']=svg(base(0)+song(26,16,70,62,'#0f6e58','#ffd98a')+R(36,25,50,44,'#fff6df','',3)+P('M58 31a10 10 0 1 0 7 15a8 8 0 1 1-7-15Z','#c98d2e')+P('M44 57h34M50 63h22',o='stroke="#0f6e58" stroke-width="2.2" stroke-linecap="round"'),n,V)
CARD['raya-energy']=svg(base(0)+f'<circle cx="60" cy="30" r="34" fill="url(#pg)"/>'+P('M60 6Q74 24 60 38Q46 24 60 6Z','#ffc14d')+P('M60 18Q67 28 60 37Q53 28 60 18Z','#fff6cf')+R(55,37,10,7,'#c98d4a','',1)+P('M44 44h32l5 28q0 6-6 6H45q-6 0-6-6Z','#b5762f')+P('M42 56h36M41 64h38',o='stroke="#ffd98a" stroke-width="2"'),PD+n,V)
CARD['raya-snapdoc']=svg(base(0)+P('M70 14A33 33 0 1 0 90 66A27 27 0 1 1 70 14Z','#ffe7a6')+P('M84 26l3.6 9 9.7.5-7.6 6 2.6 9.4-8.3-5.4-8.3 5.4 2.6-9.4-7.6-6 9.7-.5Z','#fff3c9'),n,V)
import re
def opening(x):
  x=re.sub(r'(<linearGradient id="s"[^>]*><stop offset="0" stop-color="[^"]*" stop-opacity=)"1"',r'\1"0"',x)
  a=x.index('<circle cx="610.0" cy="62.0" r="56.0"') if 'url(#p)' in x else -1
  if a>=0:x=x[:a]+x[x.index('<path d="M0 186Q'):]
  return x
import os
os.makedirs('art',exist_ok=True)
fx,num=countdown_fx()
F={'countdown':countdown(),'countdown-fx':fx,'countdown-2027':num,'cny':cny(),'cny-fx':cny_fx(),'raya':raya(),'raya-fx':raya_fx(),**CARD}
import re
for k in('countdown','cny','raya'):F[k+'-open']=opening(F[k])
for k,v in F.items():open(f'art/{k}.svg','w').write(re.sub(r'(\d+\.\d)0+(?=\D)',r'\1',v))
