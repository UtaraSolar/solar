import re,math,random
from gen import *
from gen import opening
from gen2 import moonface,MOON,leaf
V='0 0 120 90'
def dome(x,y,r,c,o=''):  # onion dome with a finial
  return P(f'M{x-r} {y}C{x-r*1.18:.1f} {y-r*.75:.1f} {x-r*.42:.1f} {y-r*1.05:.1f} {x} {y-r*1.62:.1f}C{x+r*.42:.1f} {y-r*1.05:.1f} {x+r*1.18:.1f} {y-r*.75:.1f} {x+r} {y}Z',c,o)+R(x-.6,y-r*2.02,1.2,r*.42,'#ffe1a0')+C(x,y-r*2.08,r*.10+.8,'#ffe1a0')
def arch(x,y,w,h,c,o=''):return P(f'M{x-w/2:.1f} {y}V{y-h*.55:.1f}Q{x-w/2:.1f} {y-h*.82:.1f} {x} {y-h:.1f}Q{x+w/2:.1f} {y-h*.82:.1f} {x+w/2:.1f} {y-h*.55:.1f}V{y}Z',c,o)
def minaret(x,base,top,w,c):
  h=base-top;return R(x-w/2,top+h*.10,w,h*.90,c)+R(x-w*.85,top+h*.34,w*1.7,3,'#ffe1a0','opacity=".85"')+R(x-w*.8,top+h*.68,w*1.6,2.4,'#ffe1a0','opacity=".6"')+dome(x,top+h*.10,w*.55,c)+''.join(arch(x,top+h*k,w*.34,h*.09,'#ffd98a','opacity=".9"') for k in(.30,.62))
def home():
  o=R(726,200,136,40,'#2a2342')+P('M712 202L742 168H846L878 202Z','#46395f')+solar(758,173,80,24,-28,5,2)
  for x in(738,762,832):o+=R(x,210,15,15,'#ffd98a','',1)+R(x+6.9,210,1.2,15,'#a56a3a')
  return o+R(800,208,16,32,'#ffbf73','',1)
def date_palm(x,y,h,s,c='#0c2a2c'):
  o=P(f'M{x-3*s} {y}Q{x+4*s} {y-h*.5} {x-1.5*s} {y-h}H{x+2*s}Q{x+9*s} {y-h*.5} {x+4*s} {y}Z',c)
  for a in(-160,-135,-110,-85,-60,-35,-15,8,-175,28):
    r=math.radians(a);L=34*s;ex,ey=x+math.cos(r)*L,y-h+math.sin(r)*L*.72+9*s;mx,my=x+math.cos(r)*L*.55,y-h+math.sin(r)*L*.85-3*s
    o+=P(f'M{x} {y-h}Q{mx:.1f} {my:.1f} {ex:.1f} {ey:.1f}Q{mx:.1f} {my+7*s:.1f} {x} {y-h}Z',c)
  return o+''.join(C(x+dx*s,y-h+dy*s,2.1*s,'#c9752e') for dx,dy in((-5,5),(-2,8),(3,7),(6,4),(1,11)))
def camel(x,y,s,c,flip=1):
  return f'<g transform="translate({x} {y}) scale({s*flip} {s})">'+P('M-22 0L-21 -17Q-25 -24 -17 -27Q-12 -28 -9 -36Q-4 -42 2 -34Q5 -28 11 -27Q17 -27 20 -35Q22 -44 28 -46L37 -43Q38 -40 33 -39L29 -38Q29 -26 21 -18L20 0H17L15 -14Q4 -10 -11 -14L-14 0H-17L-16 -13L-19 0Z',c)+P('M-22 -20Q-27 -14 -25 -7',o=f'stroke="{c}" stroke-width="1.6"')+P('M-12 -31Q-4 -24 6 -30L9 -22Q-3 -17 -14 -23Z','#c4503e')+P('M-13 -24Q-3 -18 8 -23',o='stroke="#ffd98a" stroke-width="1.4"')+'</g>'
def walker(x,y,s,c):return P(f'M{x-3*s} {y}L{x-2*s} {y-11*s}Q{x} {y-15*s} {x+2*s} {y-11*s}L{x+3*s} {y}Z',c)+C(x,y-16*s,2.4*s,c)
def gibbous(x,y,r):return C(x,y,r*2.4,'url(#mh)')+C(x,y,r,'#3b5468')+P(f'M{x} {y-r}A{r} {r} 0 0 1 {x} {y+r}A{r*.55:.1f} {r} 0 0 1 {x} {y-r}Z','#fff0c0')
def haji():
  r=random.Random(41);d=grad('s',[(0,'#06182c',1),(.45,'#16425a',1),(.72,'#8f7a6c',1),(.86,'#f0b070',1),(1,'#ffcf8f',1)])+rad('g',[(0,'#ffd99a',.85),(1,'#ffd99a',0)])+MOON+grad('mq',[(0,'#7fa3ac',1),(1,'#33566a',1)])+grad('d1',[(0,'#c98a56',1),(1,'#7a4a38',1)])+grad('d2',[(0,'#a2643f',1),(1,'#4b2a2e',1)])+grad('d3',[(0,'#6d3f34',1),(1,'#20182c',1)])+'<linearGradient id="mg"><stop offset=".36" stop-color="#000"/><stop offset=".56" stop-color="#fff"/></linearGradient><mask id="m"><rect width="900" height="260" fill="url(#mg)"/></mask>'
  b=R(0,0,W,H,'url(#s)')+stars(23,120,120,'#fff3d8')+'<ellipse cx="640" cy="196" rx="300" ry="74" fill="url(#g)"/>'
  g=P('M300 200Q400 176 500 190T700 184T900 192V260H300Z','url(#d1)')
  # place of worship, my own simple silhouette
  g+=minaret(556,194,62,11,'url(#mq)')+minaret(716,194,62,11,'url(#mq)')+minaret(588,194,94,8,'url(#mq)')+minaret(684,194,94,8,'url(#mq)')
  g+=R(574,150,124,46,'url(#mq)')+R(570,147,132,4,'#ffe1a0','opacity=".8"')+dome(636,150,27,'url(#mq)')+dome(598,150,12,'url(#mq)')+dome(674,150,12,'url(#mq)')
  g+=arch(636,196,22,36,'#ffdf9a')+''.join(arch(x,196,11,24,'#ffcf82','opacity=".95"') for x in(586,604,620-3,655,668,686))
  g+=P('M300 214Q420 190 540 206T760 204T900 208V260H300Z','url(#d2)')
  g+=''.join(camel(x,212+dy,.62,'#2a1a26') for x,dy in((470,0),(508,-2)))+''.join(walker(x,212,.8,'#2a1a26') for x in(446,532,541))
  b+=f'<g mask="url(#m)">{g}</g>'+gibbous(806,46,17)
  b+=P('M250 260Q380 226 520 238T760 226T900 232V260Z','url(#d3)')
  # the road, lit on both sides
  for i in range(16):
    k=i/15;x=470+k*166+34*math.sin(k*6)*(1-k);y=256-k**.62*58;w=(1-k)*17+3
    b+=C(x-w,y,2.2-1.5*k,'#ffe6b0')+C(x+w,y,2.2-1.5*k,'#ffe6b0')
  b+=date_palm(892,240,96,1.05)+date_palm(702,238,52,.62)+home()
  return svg(b,d)
def fanous(x,y,s,string=0,c='#e0a23f'):
  o=(P(f'M{x} {y-string-20*s:.1f}V{y-18*s:.1f}',o='stroke="#f0cf8a" stroke-width="1.1"') if string else '')+C(x,y,24*s,'url(#lg2)')
  o+=dome(x,y-10*s,8*s,c)+P(f'M{x-10*s:.1f} {y-10*s:.1f}H{x+10*s:.1f}L{x+13*s:.1f} {y+2*s:.1f}L{x+8*s:.1f} {y+14*s:.1f}H{x-8*s:.1f}L{x-13*s:.1f} {y+2*s:.1f}Z','#fff0b8',f'stroke="{c}" stroke-width="{1.8*s:.1f}"')
  return o+P(f'M{x-5*s:.1f} {y-10*s:.1f}L{x-6*s:.1f} {y+2*s:.1f}L{x-4*s:.1f} {y+14*s:.1f}M{x+5*s:.1f} {y-10*s:.1f}L{x+6*s:.1f} {y+2*s:.1f}L{x+4*s:.1f} {y+14*s:.1f}M{x-13*s:.1f} {y+2*s:.1f}H{x+13*s:.1f}',o=f'stroke="{c}" stroke-width="{1.2*s:.1f}"')+R(x-9*s,y+14*s,18*s,3*s,c,'',1)
LAMP=rad('lg2',[(0,'#ffc566',.6),(1,'#ffc566',0)])
def haji_fx():return svg(fanous(494,56,.72,60)+fanous(744,72,.62,80)+fanous(862,96,.5,100),LAMP)
# ---------- wesak
def petal(L,w,rot,c,x=0,y=0,o=''):return P(f'M0 0C{-w} {-L*.28:.1f} {-w*.82:.1f} {-L*.74:.1f} 0 {-L}C{w*.82:.1f} {-L*.74:.1f} {w} {-L*.28:.1f} 0 0Z',c,f'transform="translate({x} {y}) rotate({rot})" {o}')
def lotus(x,y,s,open=1,o=''):
  g=f'<g transform="translate({x} {y}) scale({s})" {o}>'
  for rows,L,w,c in(((-74,-50,-25,0,25,50,74),34,8.5,'url(#p1)'),((-62,-36,-12,12,36,62),29,8.5,'url(#p2)'),((-40,-14,14,40),22,8,'url(#p3)')):
    for a in sorted(rows,key=lambda v:-abs(v)):g+=petal(L,w,a*open,c)
  return g+P('M-9 -2Q0 -11 9 -2Q0 3 -9 -2Z','#ffd66b')+'</g>'
LOT=grad('p1',[(0,'#fff0f6',1),(.45,'#f7a8c8',1),(1,'#c9558f',1)])+grad('p2',[(0,'#ffffff',1),(.5,'#ffc4da',1),(1,'#dd6f9f',1)])+grad('p3',[(0,'#ffffff',1),(1,'#ffb3cf',1)])
def pad(x,y,rx,c='#1f7a68',o=''):
  ry=rx*.27;return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry:.1f}" fill="{c}" {o}/>'+f'<ellipse cx="{x}" cy="{y-.8:.1f}" rx="{rx-1.5:.1f}" ry="{ry-1.200:.1f}" fill="none" stroke="#6fd0ae" stroke-width=".7" opacity=".5"/>'+''.join(P(f'M{x} {y}L{x+math.cos(a)*rx*.84:.1f} {y+math.sin(a)*ry*.84:.1f}',o='stroke="#5fc0a0" stroke-width=".8" opacity=".5"') for a in(.4,1.2,2,2.8,3.6,4.4,5.2))
def bodhi(x,y,s,rot,c='#2f8a6a'):return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'+P('M0 0C-15 1 -17 16 -9 24C-5 29 -1 32 0 43C1 32 5 29 9 24C17 16 15 1 0 0Z',c)+P('M0 -8V34M0 8L-9 13M0 8L9 13M0 16L-8 21M0 16L8 21',o='stroke="#a9e6c6" stroke-width="1" opacity=".75"')+'</g>'
def stupa(x,y,s):
  g=f'<g transform="translate({x} {y}) scale({s})">'+R(-38,-8,76,8,'#efe2ee')+R(-32,-15,64,8,'#d9c5dc')+R(-26,-21,52,7,'#efe2ee')+P('M-23 -21C-25 -46 -13 -56 0 -56C13 -56 25 -46 23 -21Z','url(#st)')+R(-8,-63,16,8,'#f0c86a')+P('M-7 -63L-1.200 -100H1.200L7 -63Z','url(#gd)')
  return g+''.join(R(-6.6+k*.95,-68-k*5.600,13.200-k*1.900,2,'#b9822f','opacity=".7"') for k in range(6))+C(0,-102,2.4,'#fff3c8')+arch(0,-22,13,17,'#ffd98a')+'</g>'
ST=grad('st',[(0,'#ffffff',1),(.6,'#e4d2e6',1),(1,'#b79cc4',1)],1,0)+grad('gd',[(0,'#fff0b8',1),(1,'#d99a35',1)])
def float_lamp(x,y,s):return C(x,y-3*s,15*s,'url(#lg2)')+''.join(petal(12*s,3.4*s,a,'#ff9fc0',x,round(y+2*s,1)) for a in(-70,70,-38,38,0))+P(f'M{x} {y-3*s:.1f}q{-2.4*s:.1f} {-3*s:.1f} 0 {-7*s:.1f}q{2.4*s:.1f} {4*s:.1f} 0 {7*s:.1f}Z','#fff3c0')
def wesak():
  r=random.Random(52);d=grad('s',[(0,'#170c30',1),(.5,'#4a2a6c',1),(.82,'#b8709c',1),(1,'#f3b4b8',1)])+rad('g',[(0,'#ffd9c0',.7),(1,'#ffd9c0',0)])+MOON+LOT+ST+LAMP+grad('w',[(0,'#7a4a86',1),(.4,'#2f2a5c',1),(1,'#120f30',1)])+'<linearGradient id="mg"><stop offset=".36" stop-color="#000"/><stop offset=".54" stop-color="#fff"/></linearGradient><mask id="m"><rect width="900" height="260" fill="url(#mg)"/></mask>'
  b=R(0,0,W,H,'url(#s)')+stars(17,80,110)+moonface(628,92,46)
  g='<ellipse cx="620" cy="196" rx="300" ry="60" fill="url(#g)" opacity=".7"/>'+P('M300 198Q370 166 440 184T560 178T700 182T820 172T900 182V200H300Z','#5a3a74')+P('M300 200Q400 184 480 192T640 190T800 188T900 192V202H300Z','#3a2858')
  g+=stupa(628,198,1.02)+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="#2a2148"/>' for x,y,w,h in((548,192,24,15),(574,196,16,10),(690,194,20,13),(714,197,16,9)))
  b+=f'<g mask="url(#m)">{g}</g>'+R(0,198,W,62,'url(#w)')
  for i in range(46):
    y=r.uniform(202,250);k=(y-202)/50;x=628+r.uniform(-1,1)*(26+40*k);w=r.uniform(8,26);b+=R(x-w/2,y,w,1.3,'#ffe9c0',f'opacity="{.6-.4*k:.2f}"',.6)
  b+=P('M690 260Q716 226 790 226T900 220V260Z','#1a1636')+home()
  b+=pad(470,238,34)+pad(560,250,42,'#1a6a5c')+pad(664,240,28)+pad(424,254,30,'#1a6a5c')+lotus(478,236,.92)+lotus(580,250,1.18)+lotus(668,238,.66,.62)
  b+=float_lamp(524,216,.7)+float_lamp(596,211,.5)+float_lamp(676,214,.55)+float_lamp(432,226,.8)
  b+='<g id="bodhi">'+P('M900 -4Q850 14 792 8Q768 6 748 14',o='stroke="#4a3350" stroke-width="5" stroke-linecap="round"')+''.join(bodhi(*a) for a in((752,13,.62,18),(780,9,.72,-12),(808,12,.8,10),(838,9,.72,-16),(866,6,.86,8),(890,0,.8,-10)))+'</g>'
  return svg(b,d)
def wesak_fx():return svg(''.join(P('M0 0Q5 -7 11 0Q5 4 0 0Z',c,f'transform="translate({x} {y}) rotate({a})" opacity="{o}"') for x,y,a,o,c in((520,70,20,.9,'#ffb3cf'),(556,120,-30,.8,'#ffd6e6'),(716,60,40,.8,'#ffb3cf'),(740,120,-12,.9,'#ffe1ec'),(690,150,60,.7,'#ffb3cf'),(492,142,10,.7,'#ffd6e6'))),'')
def cards():
  F={};n=rad('q',[(0,'#ffcf8a',.45),(1,'#ffcf8a',0)]);B='<ellipse cx="62" cy="48" rx="56" ry="42" fill="url(#q)"/>'
  F['haji-quotation']=svg(B+fanous(44,52,1.15,40)+fanous(88,44,.8,40),n+LAMP,V)
  F['haji-card']=svg(B+P('M4 84Q36 66 66 76T120 72V96H4Z','#c98a56')+camel(58,78,1.32,'#7a4a34'),n,V)
  F['haji-roi']=svg(B+''.join(P(f'M{x-15} 82Q{x-4} {82-h} {x+3} {82-h}Q{x+10} {82-h*.5:.1f} {x+17} 82Z',c) for x,h,c in((22,18,'#8d5a42'),(46,30,'#a86c48'),(72,45,'#c98a56'),(96,58,'#e6b070')))+P('M14 62Q52 50 96 12',o='stroke="#ffe1a0" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 7"')+P('M101 4l2.600 6 6 2.600-6 2.600-2.600 6-2.600-6-6-2.600 6-2.600Z','#fff0c0'),n,V)
  F['haji-ag']=svg(B+R(30,12,60,70,'#fff7e6','stroke="#e0b060" stroke-width="1.4"',4)+arch(60,40,30,22,'#1f6a78')+arch(60,40,18,15,'#ffdf9a')+''.join(R(38,48+i*8,w,3,'#d8c09a','',1.5) for i,w in enumerate((44,34,40)))+C(80,74,10,'#c4503e')+''.join(f'<rect x="75.500" y="69.500" width="9" height="9" fill="#ffe1a0" transform="rotate({a} 80 74)"/>' for a in(0,45)),n,V)
  F['haji-energy']=svg(B+date_palm(60,86,56,1.05,'#2f8a72'),n,V)
  F['haji-snapdoc']=svg(B+'<g transform="rotate(-5 60 46)">'+R(26,8,72,76,'#fbfaf5','',3)+R(32,14,60,54,'url(#sk)')+'<g transform="translate(-238 -26) scale(.47)">'+minaret(588,198,110,8,'#dfe9e6')+minaret(684,198,110,8,'#dfe9e6')+R(598,160,76,40,'#dfe9e6')+dome(636,160,24,'#dfe9e6')+arch(636,198,20,30,'#e0a23f')+'</g>'+R(44,74,34,3,'#c9bfa8','',1.5)+'</g>',n+grad('sk',[(0,'#16425a',1),(1,'#f0b070',1)]),V)
  m=rad('q',[(0,'#ffb3cf',.45),(1,'#ffb3cf',0)])
  F['wesak-quotation']=svg(B+pad(60,74,48)+lotus(60,72,1.42),m+LOT,V)
  F['wesak-card']=svg(B+P('M62 -2V26',o='stroke="#f0cf8a" stroke-width="1.2"')+C(62,52,38,'url(#lg2)')+''.join(petal(34,11,180+a,'url(#p1)',62,30) for a in(-52,52,-26,26,0))+''.join(petal(17,8,a,'url(#p2)',62,38) for a in(-50,50,0))+''.join(P(f'M{x} 62v{h}',o='stroke="#ffd98a" stroke-width="1.6" stroke-linecap="round"') for x,h in((54,16),(62,22),(70,16))),m+LOT+LAMP,V)
  F['wesak-roi']=svg(B+P('M8 82H116',o='stroke="#5fb0a8" stroke-width="2" stroke-linecap="round"')+''.join(P(f'M{x} 82V{82-h}',o='stroke="#2f8a6a" stroke-width="2.600"')+lotus(x,82-h,s,o) for x,h,s,o in((16,8,.34,.12),(37,18,.42,.34),(61,30,.5,.66),(92,42,.62,1))),m+LOT,V)
  F['wesak-ag']=svg(B+R(30,12,60,70,'#fff8f4','stroke="#e6a9c0" stroke-width="1.4"',4)+''.join(R(38,24+i*9,w,3,'#e3c3cf','',1.5) for i,w in enumerate((38,44,30)))+bodhi(76,50,.74,14,'#3a9a76')+C(46,66,8,'none','stroke="#d9789f" stroke-width="1.800"')+lotus(46,70,.24),m+LOT,V)
  F['wesak-energy']=svg(B+C(62,38,34,'url(#lg2)')+P('M62 10Q48 34 62 46Q76 34 62 10Z','#ffc34d')+P('M62 24Q55 36 62 44Q69 36 62 24Z','#fff6d0')+P('M30 50Q62 62 94 50Q90 74 62 76Q34 74 30 50Z','#c98430')+f'<ellipse cx="62" cy="51" rx="32" ry="7" fill="#f0c06a"/>'+R(48,75,28,6,'#a8641f','',3),m+LAMP,V)
  F['wesak-snapdoc']=svg(B+'<g transform="rotate(5 60 46)">'+R(26,8,72,76,'#fbfaf5','',3)+R(32,14,60,54,'url(#sk)')+C(62,36,15,'#ffeeb8')+stupa(62,68,.42)+R(44,74,34,3,'#d8c3cf','',1.5)+'</g>',m+ST+grad('sk',[(0,'#2a1848',1),(1,'#d98aa8',1)]),V)
  return F
if __name__=='__main__':
  import os,sys
  out=sys.argv[1]
  F={'haji':haji(),'haji-fx':haji_fx(),'wesak':wesak(),'wesak-fx':wesak_fx(),**cards()}
  for k,night in(('haji','#071626'),('wesak','#160d2c')):
    F[k+'-open']=re.sub(r'<g id="bodhi">.*?</g>(?=</svg>)','',opening(F[k])).replace('r="115.0" fill="url(#mh)"','r="90.0" fill="url(#mh)"');F[k]=F[k].replace('</defs>',f'<linearGradient id="lf"><stop offset="0" stop-color="{night}"/><stop offset="1" stop-color="{night}" stop-opacity="0"/></linearGradient></defs>',1).replace('</svg>','<rect width="320" height="260" fill="url(#lf)"/></svg>')
  for k,v in F.items():open(f'{out}/{k}.svg','w').write(re.sub(r'(\d+\.\d)0+(?=\D)',r'\1',v))
