import sys
from fontTools.ttLib import TTFont,TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
import subprocess
F=subprocess.run(['fc-match','-f','%{file}|%{index}','sans:lang=zh-cn:bold'],capture_output=True,text=True).stdout;f,i=F.split('|')
T=TTFont(f,fontNumber=int(i)&0xffff if f.endswith('ttc') else -1);C=T.getBestCmap();G=T.getGlyphSet();U=T['head'].unitsPerEm
def ch(c,x,y,s,col):
  p=SVGPathPen(G,ntos=lambda v:str(round(v)));G[C[ord(c)]].draw(p);k=s/U
  return f'<path transform="translate({x-s/2:.1f} {y+s*.38:.1f}) scale({k:.4f} {-k:.4f})" d="{p.getCommands()}" fill="{col}"/>'
