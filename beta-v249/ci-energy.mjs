// 商业版的用电和发电算法（西马），没有价钱。价钱由服务器给。
export const PROFILE={3:[3,11,24,49,72,51,32,25,15,12,5,1],3.2:[3,13,26,51,75,53,34,27,17,14,6,1],3.3:[4,14,27,52,75,55,35,29,18,13,7,1],3.5:[5,16,29,54,77,57,37,31,20,15,8,1],3.7:[6,18,31,57,77,60,40,33,22,16,9,1]}; // 早上 8 点起，每小时占 kWp 的 %
export const WATT=655;
const EPS=1e-9,sum=a=>a.reduce((x,y)=>x+y,0);
// 用电：营业时间内平均，其余时间分掉 share。一个月按 30 天。
export function load({kwh,days,open,close,share}){
 const hours=((close-open+24)%24)||24,rest=720-days*hours;if(rest<=0)share=0;
 const on=kwh*(1-share)/(days*hours),off=rest>0?kwh*share/rest:0;
 return{hours,on,off,work:Array.from({length:24},(_,i)=>((8+i)%24-open+24)%24<hours?on:off)}} // i=0 是早上 8 点
// 一天从早上 8 点起，一小时一小时算：先给用电，再充电池，剩下才卖
function dayRun({gen,load,cap,ch,dis,ac,pv},soc){let ex=0,served=0,lost=0;
 for(let i=0;i<24;i++){const g=Math.min(gen[i],pv),l=load[i],d=Math.min(g,l,ac);let s=g-d;const c=Math.min(s,ch,cap-soc);soc+=c;s-=c;const e=Math.min(s,ac-d);ex+=e;lost+=gen[i]-d-c-e;const q=Math.min(l-d,soc,dis,ac-d);soc-=q;served+=d+q}
 return{ex,served,lost,soc}}
// 公司 Commercial 页的省电算法（核对过 22 组全部一样）。ch/dis=充放电上限 kW，ac=逆变器 kW，pv=太阳输入上限（混合机 ac×1.6）
export function energy({kwp,sun,work,off,days,cap=0,ch=Infinity,dis=ch,ac=Infinity,pv=Infinity}){
 const gen=[...PROFILE[sun].map(x=>x/100*kwp),...Array(12).fill(0)],b={gen,cap,ch,dis,ac,pv},ol=Array(24).fill(off),od=30-days;
 let z=0,probe=0,s=0,ex=0,served=0,rest=0,lost=0;
 for(let k=0;k<days;k++){const r=dayRun({...b,load:work},z);z=r.soc;probe+=r.ex}
 for(let k=0;k<days;k++){const r=dayRun({...b,load:work},s);s=r.soc;ex+=r.ex;served+=r.served;lost+=r.lost}
 for(let k=0;k<od;k++){const r=dayRun({...b,load:ol},s);s=r.soc;ex+=r.ex;rest+=r.served;lost+=r.lost}
 const use=sum(work)*days+off*24*od,full=use>0&&served+rest>use-1e-6,h=full||probe<1e-9?24:10;
 const self=full?use:served+(od?Math.min(rest/od,h*off)*od:0),total=sum(gen)*30-lost;
 return{gen,direct:sum(gen.map((g,i)=>Math.min(g,work[i]))),battery:days?Math.max(0,served/days-sum(gen.map((g,i)=>Math.min(g,work[i],ac)))):0,self,total,spill:full?0:ex}}
// 图用：连续营业几天以后的那一天，每小时直接用掉多少、电池供多少（跟 dayRun 同一个算法），剩下的才是跟 TNB 买
export function openDay({gen,work,days,cap=0,ch=Infinity,dis=ch,ac=Infinity,pv=Infinity}){
 let soc=0,direct=[],battery=[];
 for(let k=0;k<Math.max(1,days);k++){direct=[];battery=[];for(let i=0;i<24;i++){const g=Math.min(gen[i],pv),l=work[i],d=Math.min(g,l,ac);soc+=Math.min(g-d,ch,cap-soc);const q=Math.min(l-d,soc,dis,ac-d);soc-=q;direct.push(d);battery.push(q)}}
 return{direct,battery}}
export const full=(kwh,sun,w=WATT)=>Math.max(1,Math.floor(kwh/(sun*30*w/1000)+EPS)); // 公司的建议片数：一个月发的电等于用的电
