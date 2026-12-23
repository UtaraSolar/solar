import sys,os,re,math,random
from gen import *
def star(x,y,r,c,n=14,k=.55,rot=0):
  return P('M'+'L'.join(f'{x+math.sin(rot+i*math.pi/n)*r*(1 if i%2==0 else k):.2f} {y-math.cos(rot+i*math.pi/n)*r*(1 if i%2==0 else k):.2f}' for i in range(2*n))+'Z',c)
def flag(x,y,w,wave=0,o=''):
  # Jalur Gemilang: 14 stripes, canton 8 stripes high and half as wide, crescent and 14-point star.
  h=w/2;s=h/14;N=24
  dy=lambda u:wave*math.sin(u*6.6+.3)*u**.6
  def band(y0,y1,u0,u1,c):
    n=max(2,round(N*(u1-u0)));t=[(x+w*(u0+(u1-u0)*i/n),dy(u0+(u1-u0)*i/n)) for i in range(n+1)]
    return P('M'+'L'.join(f'{a:.1f} {y+y0+b:.1f}' for a,b in t)+'L'+'L'.join(f'{a:.1f} {y+y1+b:.1f}' for a,b in reversed(t))+'Z',c)
  b=''.join(band(i*s,(i+1)*s+.15,0,1,'#d8202f' if i%2==0 else '#ffffff') for i in range(14))+band(0,8*s,0,.5,'#16247c')
  cx,cy=x+w*.2,y+4*s+dy(.2);r=3.1*s
  b+=f'<path d="M{cx+r*.62:.2f} {cy-r*.78:.2f}A{r:.2f} {r:.2f} 0 1 0 {cx+r*.62:.2f} {cy+r*.78:.2f}A{r*.86:.2f} {r*.86:.2f} 0 1 1 {cx+r*.62:.2f} {cy-r*.78:.2f}Z" fill="#ffcc00"/>'+star(x+w*.31,y+4*s+dy(.31),2.5*s,'#ffcc00')
  return f'<g {o}>'+b+'</g>'
def hibiscus(x,y,s,rot=0):
  o=f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
  for a in range(5):o+=f'<g transform="rotate({a*72})">'+P('M0 0C-15 -7 -17 -25 -5 -30Q0 -26 4 -31C18 -25 14 -7 0 0Z','#e3263a')+P('M0 -3Q-3 -15 -4 -25M0 -3Q3 -15 5 -25',o='stroke="#a30f27" stroke-width="1" opacity=".7"')+'</g>'
  return o+C(0,0,4,'#8f0b21')+P('M0 0Q9 -9 14 -21',o='stroke="#ffd36b" stroke-width="2.6" stroke-linecap="round"')+''.join(C(12+dx,-21+dy,1.7,'#fff0b0') for dx,dy in((0,0),(3,-2),(1,-5),(-2,-3),(4,2)))+'</g>'
def leaf(x,y,s,rot):return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'+P('M0 0Q-13 -13 0 -34Q13 -13 0 0Z','#1f6b4a')+P('M0 0V-28',o='stroke="#7fd0a0" stroke-width="1"')+'</g>'
def windows(r,x,y,w,h,lit,col=('#ffd98a','#ffe9bd','#a9d4ff'),gx=6,gy=7):
  return ''.join(R(a,b,2.6,3.4,r.choice(col),f'opacity="{r.uniform(.45,.95):.2f}"') for b in range(int(y)+5,int(y+h)-3,gy) for a in range(int(x)+3,int(x+w)-3,gx) if r.random()<lit)
def twin(x,base,top,r):
  # One tower: stepped tiers and a spire, my own simplified silhouette.
  h=base-top;tiers=[(0,.46,17),(.46,.68,14.5),(.68,.80,11.5),(.80,.88,8.5),(.88,.93,5)];o=''
  for a,b,w in tiers:
    y0=base-h*b;y1=base-h*a;o+=R(x-w,y0,2*w,y1-y0+.5,'url(#tw)')+R(x-w,y0,2*w,1.6,'#e9f3ff','opacity=".85"')
    k=y0+5
    while k<y1-1:o+=R(x-w+1.5,k,2*w-3,1.7,'#fff0c4',f'opacity="{.5+.4*r.random():.2f}"');k+=5
  y=base-h*.93;return o+P(f'M{x-3} {y}L{x} {top-16}L{x+3} {y}Z','#eef6ff')+C(x,top-10,1.8,'#fff')
def merdeka():
  r=random.Random(31);d=grad('s',[(0,'#070c2c',1),(.5,'#1d2a72',1),(.78,'#8a3a6c',1),(1,'#ff8a5c',1)])+rad('g',[(0,'#ffb27a',.7),(1,'#ffb27a',0)])+grad('tw',[(0,'#b9cdf2',1),(.5,'#5f79b8',1),(1,'#2c3c7c',1)],1,0)+'<linearGradient id="mg"><stop offset=".34" stop-color="#000"/><stop offset=".56" stop-color="#fff"/></linearGradient><mask id="m"><rect width="900" height="260" fill="url(#mg)"/></mask>'
  b=R(0,0,W,H,'url(#s)')+stars(13,80,110)+'<ellipse cx="640" cy="212" rx="330" ry="76" fill="url(#g)" opacity=".75"/>'
  def row(base,col,lo,hi,a,z,wmin,wmax,lit):
    x=a;o=''
    while x<z:
      w=r.uniform(wmin,wmax);h=r.uniform(lo,hi);o+=R(x,base-h,w,h+2,col);o+=windows(r,x,base-h,w,h,lit)
      if r.random()<.35:o+=R(x+w/2-.6,base-h-14,1.2,14,col)
      x+=w+r.uniform(0,3)
    return o
  g=row(212,'#33306f',34,86,300,900,18,32,.16)
  # slim tower with a pod, and a tall faceted tower
  g+=P('M481 212L484.5 96H490.5L494 212Z','#5a5fa8')+f'<ellipse cx="487.500" cy="92" rx="14" ry="8" fill="#7d84cf"/>'+R(474,89,27,3,'#ffd98a')+P('M486 85L487.5 52L489 85Z','#9aa0e0')
  g+=P('M536 212L541 104L549 78L556 58L560 82L566 106L570 212Z','#4a59a4')+P('M553 212L551 100L556 58L560 82L558 212Z','#8fa6e6','opacity=".75"')+P('M555 60L556 30L557 60Z','#dfe8ff')+''.join(P(f'M{538+k*.4:.1f} {200-k*12}L{553} {194-k*12}L{569-k*.3:.1f} {200-k*12}',o='stroke="#ffe9bd" stroke-width="1" opacity=".55"') for k in range(8))
  g+=twin(608,212,62,r)+twin(654,212,62,r)+R(622,140,18,4,'#dfe9ff')+P('M631 144L624 162M631 144L638 162',o='stroke="#dfe9ff" stroke-width="1.6"')
  g+=row(214,'#171a4c',18,48,300,900,22,40,.32)
  b+=f'<g mask="url(#m)">{g}</g>'
  b+=P('M0 214H900V260H0Z','#0d1038')+P('M380 260Q520 214 700 222T900 214V260Z','#0a2a35')
  # home with a solar roof and the flagpole
  b+=R(726,200,136,40,'#232a5e')+P('M712 202L742 168H846L878 202Z','#3a3f86')+solar(758,173,80,24,-28,5,2)
  for x in(738,762,832):b+=R(x,210,15,15,'#ffd98a','',1)+R(x+6.9,210,1.2,15,'#a56a3a')
  b+=R(800,208,16,32,'#ffbf73','',1)
  b+=R(694,28,3.4,206,'#d9e2f5','',1)+C(695.7,27,3.6,'#ffd36b')+R(686,232,20,5,'#4a5192','',1)
  for i in range(7):b+=C(600+i*13,238-(i%2),1.8,'#ffe6b0')
  b+=leaf(884,252,1.05,-50)+leaf(850,262,.9,-20)+hibiscus(880,236,.95,8)+hibiscus(846,250,.7,40)+leaf(420,262,.8,30)+hibiscus(398,254,.0001,0)
  return svg(b,d)
def merdeka_fx():return svg(flag(697.4,34,156,7),'')
# ---------- mid-autumn
def rabbit(x,y,s,c,o=''):
  return f'<g transform="translate({x} {y}) scale({s})" {o}>'+P('M-20 12C-24 2 -14 -9 0 -8C5 -8 8 -10 10 -14C5 -22 -4 -34 -1 -39C4 -41 11 -28 14 -20C15 -30 17 -40 21 -40C26 -38 21 -24 19 -18C27 -16 32 -9 29 -4C26 0 20 0 17 2C18 7 17 12 14 14H20Q23 17 20 18H-14C-19 18 -20 15 -20 12Z',c)+C(-22,8,4.4,c)+'</g>'
def cake(x,y,w,top='#e9a94a',side='#b8732a',cut=False):
  h=w*.34;n=9;o=P(f'M{x-w/2} {y}V{y+h*.8}Q{x} {y+h*1.7} {x+w/2} {y+h*.8}V{y}Z',side)+''.join(P(f'M{x-w/2+w*i/n:.1f} {y+h*.25+h*.5*math.sin(math.pi*i/n):.1f}v{h*.62:.1f}',o='stroke="#8a4f18" stroke-width="1" opacity=".6"') for i in range(1,n))
  o+=f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{h*.62:.1f}" fill="{top}"/><ellipse cx="{x}" cy="{y}" rx="{w*.38:.1f}" ry="{h*.45:.1f}" fill="none" stroke="#a8641f" stroke-width="1.2"/>'
  return o+''.join(f'<ellipse cx="{x+math.cos(a*math.pi/3)*w*.2:.1f}" cy="{y+math.sin(a*math.pi/3)*h*.24:.1f}" rx="{w*.075:.1f}" ry="{h*.12:.1f}" fill="#c98430"/>' for a in range(6))+f'<ellipse cx="{x}" cy="{y}" rx="{w*.08:.1f}" ry="{h*.12:.1f}" fill="#fbe0a0"/>'
def puff(x,y,s,c,o):return f'<g transform="translate({x} {y}) scale({s})" opacity="{o}">'+P('M0 20Q-16 20 -14 8Q-10 -4 4 0Q12 -16 30 -10Q48 -16 54 0Q70 -4 74 8Q78 20 62 20Z',c)+'</g>'
MOON=rad('mo',[(0,'#fffbe6',1),(.7,'#ffeeb8',1),(1,'#ffd98a',1)])+rad('mh',[(0,'#ffeec0',.75),(.4,'#ffdf9a',.3),(1,'#ffdf9a',0)])
def moonface(x,y,r):
  return C(x,y,r*2.5,'url(#mh)')+C(x,y,r,'url(#mo)')+''.join(f'<ellipse cx="{x+a*r:.1f}" cy="{y+b*r:.1f}" rx="{c*r:.1f}" ry="{e*r:.1f}" fill="#eec878" opacity=".34"/>' for a,b,c,e in((-.38,-.3,.26,.2),(.1,-.5,.16,.1),(.42,.05,.24,.3),(-.2,.38,.3,.18),(-.6,.12,.12,.16)))
def round_lan(x,y,s,c1,c2,string=0):
  o=(P(f'M{x} {y-string-s:.1f}V{y-s:.1f}',o='stroke="#f0cf8a" stroke-width="1"') if string else '')+C(x,y,s*2.1,'url(#lg2)')+f'<ellipse cx="{x}" cy="{y}" rx="{s}" ry="{s*.86:.1f}" fill="{c1}"/><ellipse cx="{x}" cy="{y}" rx="{s*.6:.1f}" ry="{s*.7:.1f}" fill="{c2}" opacity=".7"/>'
  o+=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{s*k:.1f}" ry="{s*.86:.1f}" fill="none" stroke="#fff0c4" stroke-width=".8" opacity=".6"/>' for k in(.35,.72))
  return o+R(x-s*.34,y-s,s*.68,s*.18,'#ffd67c','',1)+R(x-s*.34,y+s*.8,s*.68,s*.18,'#ffd67c','',1)+P(f'M{x-2} {y+s}q-2 {s*.5:.1f} -4 {s*.9:.1f}M{x} {y+s}v{s:.1f}M{x+2} {y+s}q2 {s*.5:.1f} 4 {s*.9:.1f}',o=f'stroke="{c2}" stroke-width="1.6" stroke-linecap="round"')
def star_lan(x,y,s,string=0):
  return P(f'M{x} {y-string-s}V{y-s}',o='stroke="#f0cf8a" stroke-width="1"')+C(x,y,s*2,'url(#lg2)')+star(x,y,s*1.15,'#ff7a5c',5,.48)+star(x,y,s*.72,'#ffd98a',5,.48)+P('M'+'M'.join(f'{x} {y}L{x+math.sin(i*2*math.pi/5)*s*1.15:.1f} {y-math.cos(i*2*math.pi/5)*s*1.15:.1f}' for i in range(5)),o='stroke="#fff0c4" stroke-width="1"')+P(f'M{x-s*.6:.1f} {y+s*.95:.1f}l-2 9M{x+s*.6:.1f} {y+s*.95:.1f}l2 9',o='stroke="#ffb36b" stroke-width="1.6"')
def rabbit_lan(x,y,s,string=0):
  return P(f'M{x} {y-string-s*1.5}V{y-s*1.1}',o='stroke="#f0cf8a" stroke-width="1"')+C(x,y,s*2.2,'url(#lg2)')+rabbit(x-s*.15,y+s*.2,s/21,'#fff3dc')+rabbit(x-s*.15,y+s*.2,s/21,'none').replace('fill="none"','fill="none" stroke="#ff9fa8" stroke-width="1.8"')+C(x+s*.85,y-s*.42,1.6,'#7a2636')+C(x+s*.62,y-s*.1,2,'#ff9fa8','opacity=".8"')+C(x-s*.7,y+s*1.2,2.6,'#ffd67c')+C(x+s*.5,y+s*1.2,2.6,'#ffd67c')
L2=rad('lg2',[(0,'#ffc56b',.55),(1,'#ffc56b',0)])
def midautumn():
  r=random.Random(8);d=grad('s',[(0,'#0a1033',1),(.5,'#23306f',1),(.82,'#5a5a9a',1),(1,'#c99a86',1)])+MOON+grad('wa',[(0,'#3b4d8f',1),(1,'#0f1a45',1)])+L2
  b=R(0,0,W,H,'url(#s)')+stars(17,85,130,'#eaf0ff')+'<g id="moon">'+moonface(624,84,54)+'</g>'
  b+=puff(520,96,1.1,'#cdd6ff',.28)+puff(640,112,1.25,'#e6e4ff',.32)+puff(770,48,.9,'#b9c4f5',.2)+puff(420,52,.8,'#b9c4f5',.18)
  b+=P('M0 206Q110 170 220 196Q330 160 430 190Q500 150 580 192Q660 158 740 190Q820 156 900 182V260H0Z','#26336f')+P('M0 216Q260 190 520 206Q700 180 900 204V260H0Z','#18235a')
  b+=P('M0 224H900V260H0Z','url(#wa)')
  for i in range(46):
    y=r.uniform(227,256);w=r.uniform(10,46)*(1-abs(y-240)/60);b+=R(624-w/2+r.uniform(-22,22),y,w,1.5,'#ffe9b0',f'opacity="{r.uniform(.2,.7):.2f}"',.7)
  # courtyard and home with a solar roof
  b+=P('M690 260L712 232H900V260Z','#141c48')+R(732,188,140,48,'#3b2f5c')+P('M712 192Q728 186 742 156H858Q872 186 892 192Z','#2b2350')+P('M740 156H860',o='stroke="#5a4b8c" stroke-width="4" stroke-linecap="round"')+solar(760,161,84,24,-18,5,2)
  for x in(744,836):b+=C(x+12,212,11,'#ffd98a')+P(f'M{x+12} 201v22M{x+1} 212h22',o='stroke="#7a4a3a" stroke-width="1.6"')
  b+=R(782,200,38,36,'#ffc56b')+P('M801 200v36M782 212h38M782 224h38M791 200v36M811 200v36',o='stroke="#7a4a3a" stroke-width="1.4"')
  # osmanthus
  b+=P('M900 236Q884 180 896 120Q880 84 852 70M890 150Q872 128 850 122',o='stroke="#2a1d3c" stroke-width="6" stroke-linecap="round"')
  for i in range(60):
    q=r.choice([(852,66,24),(880,48,26),(850,118,16),(894,92,20),(868,86,18)]);a=r.uniform(0,6.28);k=r.uniform(0,q[2]);x=q[0]+math.cos(a)*k;y=q[1]+math.sin(a)*k*.75;b+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="6.500" ry="3" transform="rotate({r.uniform(-60,60):.0f} {x:.1f} {y:.1f})" fill="{r.choice(["#2f5a55","#3d6f62","#24484a"])}"/>'
  for i in range(46):
    q=r.choice([(852,66,24),(880,48,26),(850,118,16),(894,92,20)]);a=r.uniform(0,6.28);k=r.uniform(0,q[2]);b+=C(q[0]+math.cos(a)*k,q[1]+math.sin(a)*k*.75,r.uniform(1.2,2.2),r.choice(['#ffc95c','#ffe08a','#ffb347']))
  # table with mooncakes and tea
  b+=f'<ellipse cx="588" cy="246" rx="74" ry="11" fill="#5a2c36"/><ellipse cx="588" cy="243" rx="74" ry="11" fill="#8a4a4a"/>'+f'<ellipse cx="570" cy="240" rx="32" ry="6" fill="#f2ead8"/>'+cake(556,230,24)+cake(584,230,24)+cake(570,217,24)
  b+=P('M616 226Q614 240 624 241H640Q650 240 648 226Z','#4f8f8a')+f'<ellipse cx="632" cy="226" rx="16" ry="4" fill="#7cc0b6"/>'+C(632,221,2.4,'#7cc0b6')+P('M648 230Q660 226 660 218M616 230Q604 228 608 236Q610 241 617 239',o='stroke="#4f8f8a" stroke-width="3"')
  return svg(b,d)
def midautumn_fx():
  b=P('M452 0Q500 46 560 22T690 14',o='stroke="#f0cf8a" stroke-width="1.2"')
  return svg(b+round_lan(470,50,15,'#e8563f','#ffb36b',30)+star_lan(520,72,14,42)+round_lan(716,46,13,'#f0a83c','#fff0b0',46)+rabbit_lan(764,96,15,96)+round_lan(812,34,11,'#5fb7a6','#d6ffe6',30),L2)
if __name__=='__main__':
  os.makedirs('art',exist_ok=True);G='#ffd98a'
  F={'merdeka':merdeka(),'merdeka-fx':merdeka_fx(),'midautumn':midautumn(),'midautumn-fx':midautumn_fx()}
  n=glow('#5b7bff')
  F['merdeka-quotation']=svg(base(0)+R(30,50,56,30,'#27306e','',2)+P('M22 53L42 28H78L96 53Z','#3f4a9c')+solar(50,32,34,16,-24,4,2)+R(38,58,12,12,G,'',1)+R(62,58,13,22,'#ffb56b','',1)+R(92,8,2.4,72,'#e8edff','',1)+flag(94,10,24,1.6),n,V)
  F['merdeka-card']=svg(base(0)+P('M60 78Q40 74 30 56Q46 60 60 58Q74 60 90 56Q80 74 60 78Z','#16247c','stroke="#ffd36b" stroke-width="1.6"')+P('M60 58Q26 52 14 22Q36 34 60 32Q84 34 106 22Q94 52 60 58Z','#d8202f','stroke="#ffd36b" stroke-width="1.8"')+P('M60 58V8M30 38Q60 52 90 38',o='stroke="#ffd36b" stroke-width="1.6"')+P('M52 32Q48 18 60 8Q72 18 68 32Z','#ffcc00')+C(40,42,4,'#fff','opacity=".9"')+C(80,42,4,'#fff','opacity=".9"')+C(60,46,5,'#ffcc00')+P('M48 78q-4 6 0 10M72 78q4 6 0 10',o='stroke="#ff9f9f" stroke-width="2"'),n,V)
  F['merdeka-roi']=svg(base(0)+''.join(R(18+i*21,78-h,15,h,c,'',2)+''.join(R(18+i*21,78-h+4+k*8,15,4,'#ffffff','opacity=".85"') for k in range(int((h-4)//8))) for i,(h,c) in enumerate(((18,'#d8202f'),(30,'#d8202f'),(43,'#d8202f'),(58,'#d8202f'))))+P('M16 54Q50 44 86 12',o='stroke="#ffcc00" stroke-width="3" stroke-linecap="round"')+star(94,12,9,'#ffcc00'),n,V)
  F['merdeka-ag']=svg(base(0)+R(28,12,60,68,'#f6f8ff','',4)+R(28,12,60,13,'#16247c')+star(58,18.5,5,'#ffcc00')+''.join(R(36,34+i*8,w,3,'#9aa6d8','',1.5) for i,w in enumerate((44,36,40)))+C(76,66,12,'#d8202f')+star(76,66,7.5,'#ffcc00')+P('M68 76l-3 11 7-4 4 5 3-11Z','#d8202f'),n,V)
  F['merdeka-energy']=svg(base(0)+leaf(38,66,1.2,-60)+leaf(84,70,1.1,50)+hibiscus(60,48,1.28,-6),n,V)
  rr=random.Random(3)
  F['merdeka-snapdoc']=svg(base(0)+'<g transform="rotate(6 60 46)">'+R(26,8,68,76,'#fbfaf5','',3)+R(32,14,56,54,'url(#s2)')+f'<g transform="translate(-181 -18) scale(.38)">{twin(608,226,92,rr)}{twin(654,226,92,rr)}</g>'+R(32,64,56,4,'#0d1038')+R(44,74,32,3,'#b9c0dd','',1.5)+'</g>',n+grad('s2',[(0,'#101a55',1),(1,'#e0607a',1)])+grad('tw',[(0,'#b9cdf2',1),(1,'#2c3c7c',1)],1,0),V)
  m=glow('#ffcf7a')
  F['midautumn-quotation']=svg(base(0)+cake(38,58,46)+cake(82,60,42)+cake(60,34,46),m,V)
  F['midautumn-card']=svg(base(0)+'<g transform="rotate(-7 60 48)">'+R(24,20,70,58,'#7a1f3a','stroke="#ffd98a" stroke-width="1.8"',5)+R(24,43,70,11,G,'opacity=".9"')+C(59,48.5,17,'#fff1c4')+rabbit(57,54,.52,'#c8703a')+'</g>',m,V)
  def phase(x,y,q,k):
    # k: 1 crescent, 2 half, 3 gibbous, 4 full
    rx,sw={1:(q*.62,0),2:(.01,0),3:(q*.55,1),4:(q,1)}[k];return C(x,y,q,'#2c3778')+P(f'M{x} {y-q}A{q} {q} 0 0 1 {x} {y+q}A{rx:.2f} {q} 0 0 {sw} {x} {y-q}Z','#ffeeb8')
  F['midautumn-roi']=svg(base(0)+phase(18,74,8,1)+phase(40,62,10.5,2)+phase(66,46,13,3)+phase(97,25,17,4)+P('M12 88Q62 84 108 50',o='stroke="#ffd98a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 7"'),m,V)
  F['midautumn-ag']=svg(base(0)+R(28,14,62,66,'#fff6e2','stroke="#e0a85a" stroke-width="1.6"',4)+''.join(R(36,24+i*9,w,3,'#d8b98a','',1.5) for i,w in enumerate((34,44,38)))+rabbit(74,66,.62,'#d9583f')+C(44,64,8,'none','stroke="#d9583f" stroke-width="2"')+ch('月',44,64,10,'#d9583f'),m,V)
  F['midautumn-energy']=svg(P('M10 8Q60 24 112 8',o='stroke="#f0cf8a" stroke-width="1.4"')+round_lan(36,44,16,'#e8563f','#ffb36b',14)+star_lan(82,46,18,16),L2,V)
  F['midautumn-snapdoc']=svg(base(0)+moonface(62,46,33).replace('url(#mh)','none')+rabbit(58,56,.92,'#b9733a')+puff(18,60,.62,'#dfe4ff',.95)+puff(70,66,.5,'#dfe4ff',.95),m+MOON,V)
  for k in('merdeka','midautumn'):
    x=opening(F[k])
    if k=='midautumn':x=re.sub(r'<g id="moon">.*?</g>','',x)
    F[k+'-open']=x
    night={'merdeka':'#0a1030','midautumn':'#0a1232'}[k];F[k]=F[k].replace('</defs>','<linearGradient id="lf"><stop offset="0" stop-color="'+night+'"/><stop offset="1" stop-color="'+night+'" stop-opacity="0"/></linearGradient></defs>',1).replace('</svg>','<rect width="300" height="260" fill="url(#lf)"/></svg>')
  for k,v in F.items():open(f'art/{k}.svg','w').write(re.sub(r'(\d+\.\d)0+(?=\D)',r'\1',v))
  open('p.html','w').write('<body style="margin:0;background:#0b1030;width:1300px">'+''.join(f'<div style="position:relative;width:900px;height:260px;margin:6px;display:inline-block"><img src="art/{k}.svg" style="position:absolute;width:900px"><img src="art/{k}-fx.svg" style="position:absolute;width:900px"></div>'+''.join(f'<img src="art/{k}-{c}.svg" style="height:120px;margin:4px;background:#1a2356">' for c in('quotation','card','roi','ag','energy','snapdoc')) for k in('merdeka','midautumn')))
