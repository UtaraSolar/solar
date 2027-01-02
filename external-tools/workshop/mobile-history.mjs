const root=document.documentElement,host=document.querySelector('.updates');
import notes from '/release-data.mjs';
function item(note,en){const article=document.createElement('article');article.className='release-note';const ms=root.lang==='ms',copy=ms&&note.ms||note[en?'en':'zh'],heading=document.createElement('h3'),date=document.createElement('p'),body=document.createElement('p');heading.textContent=note.version+' · '+copy.title;date.className='release-date';date.textContent=note.date?(ms?'Diterbitkan: ':en?'Published: ':'发布日期：')+note.date:(en?'Publication date not recorded':'发布日期未记录');if(note.date){const time=document.createElement('time');time.dateTime=note.date;time.textContent=note.date;date.replaceChildren(document.createTextNode(ms?'Diterbitkan: ':en?'Published: ':'发布日期：'),time)}body.textContent=copy.body;article.append(heading,date,body);return article}
// One press on the version line shows this version and the recent ones together. Only the long tail stays folded.
const RECENT=5;
function render(){
 if(!notes||!host)return;const ms=root.lang==='ms',en=ms||root.lang==='en',open=host.querySelector('.release-history')?.open||false;
 const latest=document.createElement('div'),past=document.createElement('div'),older=document.createElement('details'),label=document.createElement('summary');
 latest.className='release-latest';latest.append(item(notes[0],en));past.className='release-past';past.append(...notes.slice(1,1+RECENT).map(n=>item(n,en)));
 older.className='release-history';older.open=open;label.textContent=ms?'Versi lebih lama':en?'Older versions':'更早的版本';older.append(label,...notes.slice(1+RECENT).map(n=>item(n,en)));
 host.classList.add('unified-release-notes');host.replaceChildren(latest,past,older)}
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['lang']});render();
