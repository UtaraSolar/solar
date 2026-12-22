const mode=new URLSearchParams(location.search).get('tour')
function init(){
const scene=document.querySelector('#vscene')
if(!scene)return setTimeout(init,200)
if(['auto','login'].includes(mode))return
const b=document.createElement('div');b.id='soon30'
b.innerHTML='<div><small>SPOWER　/　3.0</small><strong></strong><span></span></div><div class="s30art" aria-hidden="true"><i>AG</i><i>RM</i><i>ROI</i><i>÷</i></div><button type="button">↻</button><button type="button">×</button>'
const [play,hide]=b.querySelectorAll('button')
const watch=document.createElement('button');watch.type='button';watch.textContent='▶';play.before(watch)
const film=document.createElement('dialog');film.id='filmPreview30'
film.innerHTML='<video playsinline controls preload="none"></video><button type="button">×</button>'
const v=film.querySelector('video');document.body.append(film)
watch.onclick=()=>{v.src=innerHeight>innerWidth?'/teaser-mobile.mp4':'/teaser-wide.mp4';film.showModal();v.play().catch(()=>{})}
film.querySelector('button').onclick=()=>film.close()
film.onclose=()=>{v.pause();v.removeAttribute('src');v.load()}
function copy(){
watch.title=({zh:'播放 18 秒预告',ms:'Tonton treler 18 saat'})[document.documentElement.dataset.locale]||'Play 18s trailer'
watch.setAttribute('aria-label',watch.title)

const [title,desc,replay,close]=({zh:['四个工具，一个工作台','报价、回本、分期、协议 · 即将上线','重播','收起'],ms:['Empat alat, satu ruang kerja','Sebut harga, pulangan, ansuran dan perjanjian · Akan datang','Main semula','Tutup'],en:['Four tools, one workspace','Quotes, ROI, instalments and agreements · Coming soon','Replay','Dismiss']})[document.documentElement.dataset.locale]||['SPOWER 3.0','Coming soon','Replay','Dismiss']
b.querySelector('strong').textContent=title;b.querySelector('span').textContent=desc
film.querySelector("button").setAttribute("aria-label",close);play.title=replay;hide.title=close;play.setAttribute('aria-label',replay);hide.setAttribute('aria-label',close)
}
copy();new MutationObserver(copy).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']})
try{if(mode!=='teaser'&&localStorage.getItem('hide-pre30'))return}catch{}
scene.before(b)
play.onclick=()=>{for(const a of b.getAnimations({subtree:true})){a.currentTime=0;a.play()}}
hide.onclick=()=>{b.remove();try{localStorage.setItem('hide-pre30','1')}catch{}}
const show=()=>{if(document.querySelector('#guide30[open]')||document.documentElement.classList.contains('opening-active'))return setTimeout(show,250);b.classList.add('go')}
setTimeout(show,400)
}
if(location.hostname==='workshop-beta.spower-tools.pages.dev'&&mode==='teaser')init()
