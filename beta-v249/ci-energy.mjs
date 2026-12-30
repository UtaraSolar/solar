// 商业版的用电和发电算法（西马），没有价钱。价钱由服务器给。
export const PROFILE={3:[3,11,24,49,72,51,32,25,15,12,5,1],3.2:[3,13,26,51,75,53,34,27,17,14,6,1],3.3:[4,14,27,52,75,55,35,29,18,13,7,1],3.5:[5,16,29,54,77,57,37,31,20,15,8,1],3.7:[6,18,31,57,77,60,40,33,22,16,9,1]}; // 早上 8 点起，每小时占 kWp 的 %
export const WATT=655;
const EPS=1e-9,sum=a=>a.reduce((x,y)=>x+y,0);
// 用电：营业时间内平均，其余时间分掉 share。一个月按 30 天。
export function load({kwh,days,open,close,share}){
 const hours=((close-open+24)%24)||24,rest=720-days*hours;if(rest<=0)share=0;
 const on=kwh*(1-share)/(days*hours),off=rest>0?kwh*share/rest:0;
 return{hours,on,off,work:Array.from({length:24},(_,i)=>((8+i)%24-open+24)%24<hours?on:off)}} // i=0 是早上 8 点
export function energy({kwp,sun,work,off,days,cap=0}){
 const gen=[...PROFILE[sun].map(x=>x/100*kwp),...Array(12).fill(0)],direct=sum(gen.map((g,i)=>Math.min(g,work[i]))),day=sum(gen);
 const extra=day-direct,need=sum(gen.map((g,i)=>Math.max(work[i]-g,0))),battery=Math.min(cap,extra,need);
 const rest=Math.min(sum(gen.map(g=>Math.min(g,off))),off*10); // 公司的休息日算法
 const self=days*(direct+battery)+(30-days)*rest;
 return{gen,direct,battery,self,total:day*30,spill:day*30-self}}
export const full=(kwh,sun)=>Math.max(1,Math.floor(kwh/(sun*30*WATT/1000)+EPS)); // 公司的建议片数：一个月发的电等于用的电
