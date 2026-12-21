import {mountJoy} from './companion.js';
const s=document.documentElement.dataset.season;
if(s!=='original'&&!document.documentElement.classList.contains('touring')){
 const host=document.createElement('div');host.id='mochi-gifts';
 document.querySelector('.demo').after(host);
 const greeting=s==='cny'?pairText(lunarCN[lunarDay][1],newYearWishes[lunarDay][1]):({raya:'Selamat Hari Raya',christmas:'Merry Christmas',countdown:say('喜迎 2027','Welcome 2027')})[s];
 mountJoy(host,{theme:s,greeting,day:lunarDay});
 const sheet=document.createElement('dialog');
 sheet.id='theme-check';document.body.append(sheet);
 const names=english?{ag:"Agreement Generator",quotation:"Quotations",energy:"Energy Studio"}:{ag:'协议生成器 · AG',quotation:'报价中心',energy:'能源中心'};
 const examples=english?{ag:["Agreement ID","DEMO-2027","System size","10.48 kWp"],quotation:["Solar panels","16 × 655 W","Sample total","RM 30,000"],energy:["Solar output","6.80 kW","Home demand","3.20 kW"]}:{ag:['协议编号','DEMO-2027','系统容量','10.48 kWp'],quotation:['太阳能板','16 × 655 W','示例总价','RM 30,000'],energy:['屋顶发电','6.80 kW','家庭用电','3.20 kW']};
 let cleanup;
 function preview(id){
   cleanup?.();
   const data=examples[id];
   sheet.innerHTML='<button class="close" aria-label="'+say('关闭','Close')+'" >×</button><small>'+say('主题联动预览 · 示例数据','Theme preview · Sample data')+'</small><h2>'+names[id]+'</h2><nav></nav><div class="joy-slot"></div><dl><dt>'+data[0]+'</dt><dd>'+data[1]+'</dd><dt>'+data[2]+'</dt><dd>'+data[3]+'</dd></dl><button class="close2">'+say('返回工具中心','Back to tools')+'</button>';
   sheet.querySelector('.close').onclick=sheet.querySelector('.close2').onclick=()=>sheet.close();
   for(const k of Object.keys(names)){
    const b=document.createElement('button');b.textContent=names[k].split(' ·')[0];b.disabled=k===id;b.onclick=()=>preview(k);sheet.querySelector('nav').append(b)
   }
   cleanup=mountJoy(sheet.querySelector('.joy-slot'),{theme:s,greeting,day:lunarDay});
   if(!sheet.open)sheet.showModal()
 }
 sheet.onclose=()=>{const last=sheet.querySelector('.joy-slot')?.shadowRoot?.querySelector('p')?.textContent;cleanup?.();if(last)host.shadowRoot.querySelector('p').textContent=last};
 for(const id of Object.keys(names)){
   const link=document.querySelector('a[data-tool="'+id+'"]');if(!link)continue;
   const b=document.createElement('button');b.className='try-theme';b.textContent=say('预览主题联动','Preview theme');b.onclick=()=>preview(id);link.after(b)
 }
 const brand=document.querySelector('header .brand');
 if(brand){brand.setAttribute('role','button');brand.tabIndex=0;brand.style.cursor='pointer';brand.onclick=()=>{host.scrollIntoView({block:'nearest'});host.shadowRoot.querySelector('.luck').click()};brand.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();brand.click()}}}
}
if(mode==='auto'&&s==='christmas'){
 const ms=Date.parse('2027-01-01T00:00:00+08:00');
 const preview=document.createElement('a');
 preview.href='./?theme=countdown&demo=1';
 preview.style.cssText='display:block;color:#ffe397;font:600 15px system-ui;margin:12px 0';
 document.querySelector('.demo').after(preview);
 function tick(){const n=Math.ceil((ms-Date.now())/1000);preview.hidden=n<0||n>604800;preview.style.display=preview.hidden?'none':'block';preview.textContent=say('跨年预告 · 距 2027 还有 ','Countdown to 2027 · ')+Math.floor(n/86400)+say(' 天 ',' days ')+[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':')}
 tick();setInterval(tick,1000)
}
