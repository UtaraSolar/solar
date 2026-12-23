import glob,re
exec(open('/home/claude/v2/cap3.py').read().split("need=set(")[0])
import os
old=re.search(r"need=set\('([^']*)'\)",open('/home/claude/v2/cap3.py').read())[1]
need=set(old+'国庆日快乐同心前行光耀家园中秋快乐千里共明月花好月圆');P=[]
for g in sorted(glob.glob('/home/claude/v2/font/fontsource-ma*/package/files/*400-normal.woff2')):
  c=set(map(chr,TTFont(g).getBestCmap()))&need
  if c:sub(g,''.join(c),f'/tmp/f{len(P)}.ttf');P.append(f'/tmp/f{len(P)}.ttf');need-=c
m=merge.Merger().merge(P);m.flavor='woff2';m.save('/home/claude/solar/external-tools/workshop/festival/festive-zh2.woff2');print(len(P),'missing',need)
