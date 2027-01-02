const localeMode=(()=>{
 const params=new URLSearchParams(location.search);
 let selected=params.get('lang');
 
 try{if(!selected)selected=sessionStorage.getItem('festival-language')||window.workshopRequested||localStorage.getItem('workshop-lang')}catch{}
 if(!['zh','en','ms'].includes(selected))selected='zh';
 const current=new URL(location.href);
 current.searchParams.set('lang',selected);
 if(selected==='both')current.searchParams.set('dual','1');
 
 document.documentElement.dataset.locale=selected;
 document.documentElement.lang=selected==='zh'?'zh-Hans':selected;
 return selected;
})();
const english=localeMode!=='zh',bothLang=localeMode==='both';
const say=(zh,en,ms=en)=>localeMode==='ms'?ms:english?en:zh;
const pairText=(zh,en)=>bothLang?zh+' · '+en:say(zh,en);
const carryLang=(href,choice=localeMode)=>{
 const url=new URL(href,location.href);
 url.searchParams.set('lang',choice==='zh'?'zh':'en');
 if(choice==='both')url.searchParams.set('dual','1');else url.searchParams.delete('dual');
 return url.href;
};
const newYearWishesMs=[["Tahun Baharu 2027","Selamat Tahun Baharu Cina","Tanglung sudah dipasang. Mari raikan!"],["Malam Tahun Baharu","Kembali Bersama","Makan besar bersama keluarga tersayang"],["Hari 1","Gong Xi Fa Cai","Semoga murah rezeki. Masa untuk ang pau!"],["Hari 2","Balik Kampung","Ziarah keluarga dan bertukar ucapan"],["Hari 3","Masa di Rumah","Nikmati hari yang tenang bersama keluarga"],["Hari 4","Semoga Bertuah","Semoga aman dan gembira sepanjang tahun"],["Hari 5","Sambut Rezeki","Semoga perniagaan maju tahun ini"],["Hari 6","Kembali Bekerja","Semoga segalanya lancar dan berjaya"],["Hari 7 · Ren Ri","Selamat Hari Lahir Semua","Gaul yee sang tinggi-tinggi untuk tuah!"],["Hari 8","Tuah Berganda","Semoga berita baik datang berganda"],["Hari 9","Pai Ti Kong","Semoga aman dan makmur sepanjang tahun"],["Hari 10","Semoga Sempurna","Semoga keluarga sejahtera dan rancangan berjaya"],["Hari 11","Rumah Penuh Ceria","Semoga rumah dipenuhi gelak tawa"],["Hari 12","Bunga Berkembang","Semoga setiap kuntum membawa berita baik"],["Hari 13","Nyalakan Tanglung","Satu cahaya, satu harapan untuk anda"],["Hari 14","Tanglung Senja","Bulan penuh hampir tiba"],["Hari 15 · Chap Goh Mei","Selamat Chap Goh Mei","Bulan penuh dan pertemuan yang manis"],["Malam Hari 8","Pai Ti Kong","Tebu sepasang, doa untuk kesejahteraan"]];
const newYearWishes=[
 ['Spring Festival','Welcome Spring','Lanterns are up. The celebrations begin!'],
 ['New Year’s Eve','Together at Last','A reunion dinner with the people we love'],
 ['Day 1','Happy Lunar New Year','Gong Xi Fa Cai! Time for ang pao!'],
 ['Day 2','Home for the Holidays','A day for visiting family and sharing good wishes'],
 ['Day 3','A Little Time at Home','Enjoy a quiet morning with loved ones'],
 ['Day 4','Good Fortune Awaits','May every season bring you peace and joy'],
 ['Day 5','Welcome Prosperity','May your business flourish this year'],
 ['Day 6','Back to Business','Here’s to a smooth and successful start'],
 ['Day 7 · Ren Ri','Happy Birthday to All','Toss the yee sang high for good fortune!'],
 ['Day 8','Double the Luck','May good news come in pairs'],
 ['Day 9','Jade Emperor’s Birthday','Wishing you peace and a bountiful year'],
 ['Day 10','All Things Good','May your family thrive and your plans prosper'],
 ['Day 11','A Home Full of Joy','May laughter fill your home'],
 ['Day 12','Spring in Bloom','May every bloom bring a little good news'],
 ['Day 13','Light a Lantern','One little light, one wish for you'],
 ['Day 14','Lanterns at Dusk','The full moon is almost here'],
 ['Day 15 · Chap Goh Mei','Happy Chap Goh Mei','A full moon and a sweet reunion'],
 ['Night of Day 8','Pai Ti Kong','Sugarcane in pairs, prayers for peace']
];
