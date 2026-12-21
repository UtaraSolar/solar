(()=> {
 for(const key of ['localStorage','sessionStorage']){
 const store=new Map()
 Object.defineProperty(window,key,{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear(),get length(){return store.size},key:i=>Array.from(store.keys())[i]??null}})
 }
 Object.defineProperty(window,'indexedDB',{value:undefined})
 const read=window.fetch
 window.fetch=(url,opts)=>{const req=new Request(url,opts);return req.method==='GET'&&new URL(req.url).origin===location.origin?read(req):Promise.reject(Error('Demo offline'))}
 window.open=()=>null
 document.addEventListener('submit',e=>e.preventDefault(),true)
 document.documentElement.dataset.demoOnly='1'
})()
