# Brush lettering for every festival line, as one small file (Ma Shan Zheng, OFL; npm @fontsource/ma-shan-zheng).
import glob,sys
from fontTools.ttLib import TTFont
from fontTools import subset,merge
SRC,OLD,OUT=sys.argv[1:4]
def sub(src,text,out,fl=None):
  o=subset.Options();o.layout_features=['*'];o.hinting=False;f=subset.load_font(src,o);s=subset.Subsetter(o);s.populate(text=text);s.subset(f);f.flavor=fl;f.save(out)
need=set(map(chr,TTFont(OLD).getBestCmap()))|set('哈芝节快乐心怀感恩一路平安卫塞节快乐心灯常明莲开自在');need={c for c in need if ord(c)>0x2000};P=[]
for g in sorted(glob.glob(SRC+'/*400-normal.woff2')):
  c=set(map(chr,TTFont(g).getBestCmap()))&need
  if c:sub(g,''.join(c),f'/tmp/f{len(P)}.ttf');P.append(f'/tmp/f{len(P)}.ttf');need-=c
m=merge.Merger().merge(P);m.flavor='woff2';m.save(OUT);print(len(P),'missing',need,len(m.getBestCmap()))
