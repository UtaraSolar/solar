// A small picture of the house over one day, on the same hours as the chart below it.
// All drawn here as vectors. set(hour) moves the sun, the sky, the battery and the flows; hour 0 is 8 am.
const NS='http://www.w3.org/2000/svg';let serial=0;
const node=(t,a={},...kids)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);n.append(...kids.filter(k=>k!=null));return n};
const mix=(a,b,k)=>a+(b-a)*k,clamp=v=>Math.max(0,Math.min(1,v));
export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// day: 24 hours from hours(); X(h): the chart's x for an hour; W: width; words: labels.
export function scene({day,full,cap,W,X,words}){
 const id='q5s'+(++serial),small=W<560,H=small?196:214,G=H-34,cx=small?W*.5:W*.52,k=small?.82:1;
 const svg=node('svg',{viewBox:`0 0 ${W} ${H}`,width:W,height:H,'aria-hidden':'true',class:'q5-scene'}),defs=node('defs');svg.append(defs);
 const grad=(name,stops,dir={x1:0,y1:0,x2:0,y2:1})=>{defs.append(node('linearGradient',{id:id+name,...dir},...stops.map(([o,c,a=1])=>node('stop',{offset:o,'stop-color':c,'stop-opacity':a}))));return`url(#${id+name})`};
 const glow=(name,c)=>{defs.append(node('radialGradient',{id:id+name},node('stop',{offset:0,'stop-color':c,'stop-opacity':.75}),node('stop',{offset:1,'stop-color':c,'stop-opacity':0})));return`url(#${id+name})`};
 defs.append(node('clipPath',{id:id+'c'},node('rect',{width:W,height:H,rx:14})));const g=node('g',{'clip-path':`url(#${id}c)`});svg.append(g);const add=(t,a,...c)=>{const n=node(t,a,...c);g.append(n);return n};
 // Sky: day, dusk and night lie on top of each other and fade.
 add('rect',{width:W,height:H,fill:grad('d',[[0,'#3f8fd2'],[.62,'#a9d6ee'],[1,'#e8f1e4']])});
 const dusk=add('rect',{width:W,height:H,fill:grad('k',[[0,'#3b2f68'],[.5,'#c2607a'],[.82,'#f4a667'],[1,'#f7c98d']]),opacity:0}),dark=add('rect',{width:W,height:H,fill:grad('n',[[0,'#070d24'],[.7,'#152248'],[1,'#22335e']]),opacity:0});
 const stars=add('g',{opacity:0});let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;for(let i=0;i<Math.round(W/16);i++)stars.append(node('circle',{cx:(rnd()*W).toFixed(1),cy:(rnd()*G*.62).toFixed(1),r:(.5+rnd()*.9).toFixed(2),fill:'#fff',opacity:(.35+rnd()*.6).toFixed(2)}));
 const sun=add('g',{},node('circle',{r:46*k,fill:glow('g','#ffe08a')}),node('g',{class:'q5-rays'},...Array.from({length:12},(_,i)=>node('rect',{x:-1.3,y:-26*k,width:2.6,height:7*k,rx:1.3,fill:'#ffd257',transform:`rotate(${i*30})`}))),node('circle',{r:14.5*k,fill:'#ffcf4a'}),node('circle',{r:14.5*k,fill:'#fff',opacity:.18,cx:0,cy:0}));
 const moon=add('g',{opacity:0},node('circle',{r:34*k,fill:glow('m','#bcd2ff')}),node('circle',{r:12.5*k,fill:'#eef3ff'}),node('circle',{r:2.6*k,cx:-4*k,cy:-3*k,fill:'#cfd9f0'}),node('circle',{r:1.8*k,cx:4*k,cy:4*k,fill:'#cfd9f0'}),node('circle',{r:1.4*k,cx:3*k,cy:-6*k,fill:'#cfd9f0'}));
 const cloud=(x,y,s)=>node('g',{transform:`translate(${x} ${y}) scale(${s})`},node('path',{d:'M-30 8a11 11 0 0 1 4-21a17 17 0 0 1 32-4a13 13 0 0 1 20 9a9 9 0 0 1 2 16Z',fill:'#fff'})),clouds=add('g',{opacity:.8,class:'q5-clouds'},cloud(W*.16,G*.3,small?.6:.8),cloud(W*.8,G*.2,small?.7:1.05),...(small?[]:[cloud(W*.36,G*.16,.5)]));
 // Land
 add('path',{d:`M0 ${G-16}Q${W*.14} ${G-50} ${W*.3} ${G-20}T${W*.62} ${G-26}T${W} ${G-34}V${H}H0Z`,fill:'#5f9a72'});add('path',{d:`M0 ${G-4}Q${W*.25} ${G-20} ${W*.5} ${G-6}T${W} ${G-10}V${H}H0Z`,fill:'#417a57'});add('rect',{y:G,width:W,height:H-G,fill:'#2c5c43'});
 const palm=(x,s)=>node('g',{transform:`translate(${x} ${G}) scale(${s})`},node('path',{d:'M-2 0Q1 -26 6 -46L10 -45Q6 -24 4 0Z',fill:'#7a5a3d'}),...[-150,-115,-75,-35,0].map(a=>node('path',{d:'M0 0Q14 -11 31 1Q15 -4 0 3Z',fill:'#2f7d50',transform:`translate(8 -46) rotate(${a+20})`})));
 const px=small?46:Math.max(70,W*.13),bx=small?W-46:Math.min(W-90,cx+W*.27),hw=(small?66:86),top=G-(small?50:58);
 if(!small)add('g',{},palm(cx-hw-48,.9),palm(bx+62,.72));
 // TNB pole
 const pole=add('g',{transform:`translate(${px} ${G}) scale(${k})`});pole.append(node('path',{d:'M-3 0L-1.6 -92H1.6L3 0Z',fill:'#6d7683'}),node('path',{d:'M-23 -84H23M-16 -70H16',stroke:'#6d7683','stroke-width':4,'stroke-linecap':'round'}),...[-20,-8,8,20].map(x=>node('rect',{x:x-2,y:-92,width:4,height:7,rx:1.5,fill:'#dfe6ee'})),node('path',{d:`M-20 -91Q${-px} -78 ${-px-40} -88M20 -91Q-10 -84 ${-px-40} -80`,stroke:'#39424f','stroke-width':1.2,fill:'none',opacity:.7}));
 // House: wall, roof with panels, window, door
 const hy=G,L=cx-hw,R=cx+hw,roof=top-(small?30:36);
 add('ellipse',{cx,cy:G+3,rx:hw+16,ry:6,fill:'#000',opacity:.22});
 add('rect',{x:L+8,y:top,width:hw*2-16,height:hy-top,fill:grad('w',[[0,'#fff8ec'],[1,'#e9dcc6']])});
 add('path',{d:`M${L-8} ${top+3}L${L+20} ${roof}H${R-20}L${R+8} ${top+3}Z`,fill:grad('r',[[0,'#c96f4f'],[1,'#9c4a36']])});add('rect',{x:L-8,y:top+2,width:hw*2+16,height:4,rx:2,fill:'#7d3a2b'});
 const cols=small?6:7,a0=L+24,a1=R-24,b0=L+8,b1=R-8,y0=roof+4,y1=top-3,at=(u,v)=>[mix(mix(a0,b0,v),mix(a1,b1,v),u),mix(y0,y1,v)];
 for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const u0=(c+.07)/cols,u1=(c+.93)/cols,v0=(r+.06)/2,v1=(r+.94)/2;add('path',{d:'M'+[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)].map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')+'Z',fill:'#17335f',stroke:'#7fa6d8','stroke-width':.8})}
 const shine=add('path',{d:'M'+[at(0,0),at(1,0),at(1,1),at(0,1)].map(p=>p.join(' ')).join('L')+'Z',fill:grad('s',[[0,'#fff',0],[.5,'#fff3c4',.55],[1,'#fff',0]],{x1:0,y1:0,x2:1,y2:.3}),opacity:0});
 const win=(x,w)=>{const wy=top+(hy-top)*.26,wh=(hy-top)*.4;add('rect',{x:x-2,y:wy-2,width:w+4,height:wh+4,rx:2,fill:'#8a7157'});add('rect',{x,y:wy,width:w,height:wh,fill:'#9cc7dc'});const lit=add('rect',{x,y:wy,width:w,height:wh,fill:'#ffd873',opacity:0});add('path',{d:`M${x+w/2} ${wy}v${wh}M${x} ${wy+wh/2}h${w}`,stroke:'#8a7157','stroke-width':1.6});return lit};
 const lamps=[win(L+hw*.24,hw*.42),win(R-hw*.66,hw*.42)];add('rect',{x:cx-hw*.13,y:top+(hy-top)*.28,width:hw*.26,height:(hy-top)*.72,rx:2,fill:'#6e4a33'});add('circle',{cx:cx+hw*.07,cy:top+(hy-top)*.66,r:1.6,fill:'#f0c674'});
 // Battery cabinet with its level
 const bw=(small?34:42),bh=(small?70:84),bt=G-bh,box=add('g',{});box.append(node('ellipse',{cx:bx,cy:G+3,rx:bw*.75,ry:4.5,fill:'#000',opacity:.24}),node('rect',{x:bx-7,y:bt-4,width:14,height:6,rx:2,fill:'#cfd7e1'}),node('rect',{x:bx-bw/2,y:bt,width:bw,height:bh,rx:7,fill:grad('b',[[0,'#fbfcfe'],[1,'#d5dde8']])}),node('rect',{x:bx-bw/2+5,y:bt+7,width:bw-10,height:bh-14,rx:4,fill:'#14213c'}));
 const inner=bh-18,fill=node('rect',{x:bx-bw/2+7,width:bw-14,rx:2.5,fill:grad('f',[[0,'#69c0ff'],[1,'#2f8fe0']])}),pct=node('text',{x:bx,y:bt-11,'text-anchor':'middle',class:'q5-pct'}),bolt=node('path',{d:'M2 -9L-6 2H-1L-2 9L6 -2H1Z',fill:'#ffe07a',stroke:'#8a5c00','stroke-width':.6,transform:`translate(${bx} ${bt+bh/2}) scale(1.35)`,opacity:0});box.append(fill,pct,bolt);
 const night=add('rect',{width:W,height:H,fill:'#060c22',opacity:0});g.append(moon);for(const l of lamps)g.append(l);g.append(box);
 // Flows run above the night shade.
 const flow=(d,c)=>{const n=add('g',{opacity:0},node('path',{d,fill:'none',stroke:c,'stroke-width':6,'stroke-opacity':.22,'stroke-linecap':'round'}),node('path',{d,fill:'none',stroke:c,'stroke-width':3,'stroke-linecap':'round','stroke-dasharray':'2 9',class:'q5-flow'}));return n};
 const wall=G-16,wire=small?G-60:G-70,F={
  into:flow(`M${R+4} ${top-8}Q${(R+bx)/2} ${top-26} ${bx-bw/2-3} ${bt+20}`,'#ffc23d'),battery:flow(`M${bx-bw/2-3} ${wall}H${R-4}`,'#69c0ff'),
  grid:flow(`M${px+14*k} ${wall}H${L+4}`,'#e3e9f1'),sold:flow(`M${L-4} ${top-8}Q${(L+px)/2} ${wire-14} ${px+18*k} ${wire}`,'#ffc23d'),beam:flow('M0 0','#ffd257')};
 const label=(x,y,anchor='middle')=>{const n=add('text',{x,y,'text-anchor':anchor,class:'q5-tag'}),b=node('tspan',{class:'q5-tagv'});const a=node('tspan');n.append(a,b);return(t,v)=>{if(a._t!==t)a.textContent=a._t=t;if(b._t!==v)b.textContent=b._t=v}};
 const tagT=small?label(10,H-12,'start'):label(px,H-12),tagH=label(cx,H-12),tagB=small?label(W-10,H-12,'end'):label(bx,H-12);
 const pill=add('g',{transform:`translate(${W/2} 20)`},node('rect',{x:-52,y:-14,width:104,height:27,rx:13.5,fill:'#0a1022','fill-opacity':.72}),node('text',{y:4.5,'text-anchor':'middle',class:'q5-pill'})),pillText=pill.lastChild;
 const put=(n,a,v)=>{if(n['_'+a]!==v){n['_'+a]=v;n.setAttribute(a,v)}},f2=v=>v.toFixed(3);
 const val=(key,t)=>{const h=Math.min(23,Math.floor(t));return day[h][key]};
 function set(t){
  t=Math.max(0,Math.min(23.999,t));const h=Math.floor(t),before=day[(h+23)%24].left,level=mix(before,day[h].left,t-h),made=val('made',t),
   low=t<12?1-Math.abs(t-5)/7:0,isNight=clamp((t-10.6)/1.6)*(1-clamp((t-22.2)/1.6)),red=Math.max(1-Math.abs(t-10.8)/1.5,1-Math.abs(t-23.2)/1.4,0);
  const sx=X(t),sy=mix(G-6,34*k+6,Math.sin(Math.PI*clamp((t+1.2)/13.2)));put(sun,'transform',`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);put(sun,'opacity',f2(t<12.2?clamp((12.2-t)/.8):0));
  const m=clamp((t-11)/12.5);put(moon,'transform',`translate(${X(t).toFixed(1)} ${mix(G*.62,34*k+4,Math.sin(Math.PI*m)).toFixed(1)})`);put(moon,'opacity',f2(clamp((t-11.4)/.9)*(1-clamp((t-22.8)/1))));
  put(dusk,'opacity',f2(clamp(red)*.92));put(dark,'opacity',f2(isNight));put(stars,'opacity',f2(isNight));put(night,'opacity',f2(isNight*.4));put(clouds,'opacity',f2(.8*(1-isNight*.92)));for(const l of lamps)put(l,'opacity',f2(isNight));put(shine,'opacity',f2(clamp(made/(cap||8))*.9*clamp(low+.3)));
  const u=full?clamp(level/full):0;put(fill,'height',f2(Math.max(.01,inner*u)));put(fill,'y',f2(bt+9+inner*(1-u)));const w=Math.round(u*100)+'%';if(pct._t!==w)pct.textContent=pct._t=w;put(bolt,'opacity',val('into',t)>.02&&u<.995?1:0);
  for(const key of ['into','battery','grid','sold'])put(F[key],'opacity',val(key,t)>.05?1:0);
  const beam=made>.05&&sy<roof-22;put(F.beam,'opacity',beam?f2(.35+.65*clamp(made/(cap||8))):0);if(beam)for(const p of F.beam.children)put(p,'d',`M${mix(sx,cx,.16).toFixed(1)} ${mix(sy,roof,.24).toFixed(1)}L${mix(sx,cx,.9).toFixed(1)} ${(roof-5).toFixed(1)}`);
  const kw=v=>' '+v.toFixed(1)+words.unit;tagH(words.house,kw(val('need',t)));const s=val('sold',t),b=val('grid',t);tagT(s>.05?words.sell:words.tnb,s>.05?kw(s):b>.05?kw(b):' 0');const into=val('into',t),out=val('battery',t);tagB(into>.05?words.charge:words.battery,into>.05?kw(into):out>.05?kw(out):' 0');
  const c=Math.round(t*2)/2,time=words.clock(c);if(pillText._t!==time)pillText.textContent=pillText._t=time;
 }
 return{node:svg,set};
}
