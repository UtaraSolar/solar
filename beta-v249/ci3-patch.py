import subprocess,shutil
B='/home/claude/v249/'
def ed(f,rs):
    s=open(B+f).read()
    for a,b,*n in rs:
        assert s.count(a)==(n[0] if n else 1),(f,a[:80],s.count(a));s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('ci/src/ci-engine.mjs',[("// 最便宜的逆变器搭配：","""// 图用：连续营业几天以后的那一天，每小时直接用掉多少、电池供多少（跟 dayRun 同一个算法），剩下的才是跟 TNB 买
export function openDay({gen,work,days,cap=0,ch=Infinity,dis=ch,ac=Infinity,pv=Infinity}){
 let soc=0,direct=[],battery=[];
 for(let k=0;k<Math.max(1,days);k++){direct=[];battery=[];for(let i=0;i<24;i++){const g=Math.min(gen[i],pv),l=work[i],d=Math.min(g,l,ac);soc+=Math.min(g-d,ch,cap-soc);const q=Math.min(l-d,soc,dis,ac-d);soc-=q;direct.push(d);battery.push(q)}}
 return{direct,battery}}
// 最便宜的逆变器搭配：""")])
subprocess.run(['node','build.mjs'],cwd=B+'ci',check=True)
ed('new/ci-ui.mjs',[
 ("import * as E from './ci-energy.mjs?v=2'","import * as E from './ci-energy.mjs?v=3'"),
 ("data.day={gen:e.gen,work:L.work,total:e.total,kwh:x.kwh};","data.day={gen:e.gen,work:L.work,total:e.total,kwh:x.kwh,...(p.batteries?E.openDay({gen:e.gen,work:L.work,days:x.days,...run(p)}):{})};"),
 ("""<span><i style="background:#737bb5"></i>${t('跟 TNB 买'""","""<span id="kb" hidden><i style="background:#38b6ff"></i>${t('电池供电','From the battery','Dari bateri')}</span><span><i style="background:#737bb5"></i>${t('跟 TNB 买'"""),
 ("while(g.children.length<48)","const by=d.battery||null;$('#kb').hidden=!by;while(g.children.length<72)"),
 ("g.children.length%2?'#5fcf98':'#737bb5'","['#737bb5','#5fcf98','#38b6ff'][g.children.length%3]"),
 ("const use=Math.min(w,d.gen[i]);[[w,use],[use,0]].forEach(([hi,lo],j)=>{const r=g.children[i*2+j]","const use=d.direct?d.direct[i]:Math.min(w,d.gen[i]),bat=use+(by?by[i]:0);[[w,bat],[use,0],[bat,use]].forEach(([hi,lo],j)=>{const r=g.children[i*3+j]"),
 ("(j?0:lo>0&&hi>lo?2:0)","(j!==1&&lo>0&&hi>lo?2:0)"),
 ("import('./ci-pdf.mjs?v=1')","import('./ci-pdf.mjs?v=2')")])
ed('new/ci-pdf.mjs',[
 ("key:['太阳发电','直接用掉','向 TNB 购买']","key:['太阳发电','直接用掉','向 TNB 购买'],kb:'电池供电'"),
 ("key:['Solar output','Used directly','Bought from TNB']","key:['Solar output','Used directly','Bought from TNB'],kb:'From the battery'"),
 ("[...Y.key.entries()].reverse().forEach(([i,t])=>","(d.battery?[Y.key[0],Y.key[1],Y.kb,Y.key[2]]:Y.key).map((t,i,all)=>[all.length>3?[0,1,3,2][i]:i,t]).reverse().forEach(([i,t])=>"),
 ("['#e9ad22','#2f8f5b','#9aa3c4'][i]","['#e9ad22','#2f8f5b','#9aa3c4','#2f7fd0'][i]"),
 ("const u=Math.min(v,d.gen[i]),a=L+i*w+2;if(v>u)flat(P,a,yy(v),w-4,yy(u)-yy(v),'#9aa3c4');","const u=d.direct?d.direct[i]:Math.min(v,d.gen[i]),s=u+(d.battery?d.battery[i]:0),a=L+i*w+2;if(v>s+1e-6)flat(P,a,yy(v),w-4,yy(s)-yy(v),'#9aa3c4');if(s>u)flat(P,a,yy(s),w-4,yy(u)-yy(s),'#2f7fd0');")])
s=open(B+'new/ci-pdf.mjs').read();i=s.index("t:'Ringkasan Sistem");j=s.index("key:[",i);k=s.index("]",j)+1;s=s[:k]+",kb:'Dari bateri'"+s[k:];open(B+'new/ci-pdf.mjs','w').write(s)
for f in('ci-energy.mjs','ci-ui.mjs','ci-pdf.mjs'):shutil.copy(B+'new/'+f,B+'out/beta/quotation/'+f)
