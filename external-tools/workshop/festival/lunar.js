const lunarCN=[
 ['迎春','迎春纳福','张灯结彩迎新岁','灯'],
 ['除夕','阖家团圆','围炉吃团圆饭 · 岁岁平安','圆'],
 ['初一','新年快乐','恭喜发财 · 红包拿来','福'],
 ['初二','回家拜年','带上心意 · 一家欢聚','喜'],
 ['初三','福在家中','慢享新春好时光','安'],
 ['初四','迎福接祥','四季平安 · 喜气盈门','春'],
 ['初五','喜迎财神','财源广进 · 生意兴隆','财'],
 ['初六','开工大吉','六六大顺 · 顺风顺水','顺'],
 ['初七 · 人日','人人生日快乐','捞生捞起 · 越捞越旺','旺'],
 ['初八','八方来财','好事成双 · 一路发发','发'],
 ['初九','天公诞','福佑平安 · 风调雨顺','安'],
 ['初十','十全十美','好事圆满 · 家业兴旺','满'],
 ['十一','春意满堂','笑语迎春 · 家和万事兴','和'],
 ['十二','灯火迎春','花开富贵 · 喜上眉梢','喜'],
 ['十三','点灯添福','一盏花灯 · 一份祝福','灯'],
 ['十四','花灯初上','明月将圆 · 好事将近','月'],
 ['十五 · 元宵','元宵快乐','月圆人团圆 · 甜蜜一整年','圆'],
 ['初八夜','拜天公','甘蔗成双 · 祈福平安','福']
];
const lunar=lunarCN.map((row,i)=>english?[...(localeMode==='ms'?newYearWishesMs:newYearWishes)[i],row[3]]:row);
const query=new URLSearchParams(location.search);
const lunarDay=mode==='auto'?lunarIndex():query.has('day')&&lunar[Number(query.get('day'))]?Number(query.get('day')):2;
function festivalDate(i){
 if(!i)return say('迎春','Spring Festival','Tahun Baharu');
 const d=new Date(Date.UTC(2027,1,i===17?13:i+4));
 if(english)return d.getUTCDate()+' Feb';
 return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'+(i===17?'晚':'');
}
if(mode==='auto'&&season==='cny'){
 const checkDay=()=>{if(!document.querySelector(".workspace-host iframe")&&!document.hidden&&!document.body.classList.contains("workspace-active")&&!document.querySelector("dialog[open],textarea:focus,input:focus")&&lunarIndex()!==lunarDay)location.reload()};
 document.addEventListener('visibilitychange',checkDay);setInterval(checkDay,30000);
}
if(season==='cny')document.documentElement.dataset.caption=(lunarDay?festivalDate(lunarDay)+' · ':'')+lunar[lunarDay][0];
if(query.has('tour')&&parent!==window)document.documentElement.classList.add('touring');
