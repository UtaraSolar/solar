/* Shared clause model for the isolated customer-specific review-draft editor. */
(function(){
  const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  let promise;
  async function entries(){
    if(!promise)promise=(async()=>{
      const zip=await JSZip.loadAsync(window.__TPL_B64__,{base64:true});
      const doc=new DOMParser().parseFromString(await zip.file('word/document.xml').async('string'),'application/xml');
      if(doc.getElementsByTagName('parsererror').length)throw Error('Invalid agreement template');
      let section='Cover / 封面';
      return [...doc.getElementsByTagNameNS(NS,'p')].map((p,index)=>{
        const text=[...p.getElementsByTagNameNS(NS,'*')].map(t=>t.localName==='t'?t.textContent:t.localName==='tab'?'\t':t.localName==='br'&&t.getAttributeNS(NS,'type')!=='page'?'\n':'').join('');
        if(/^\d+\.\s+[A-Z]/.test(text)||text==='SCHEDULE I'||text==='RECITALS')section=text;
        if(index===218)section='Signing / 签署';
        return {id:'p'+index,index,text,section,editable:!!text.trim(),fields:[...text.matchAll(/\{\{(\w+)\}\}/g)].map(m=>m[1])};
      }).filter(p=>p.text.trim());
    })();
    return promise;
  }
  async function clean(changes){
    if(!changes||typeof changes!=='object'||Array.isArray(changes))throw Error('Invalid clause changes');
    const list=await entries(),allowed=new Map(list.filter(p=>p.editable).map(p=>[p.id,p]));
    const out={};
    for(const [id,text]of Object.entries(changes)){
      if(!allowed.has(id)||typeof text!=='string'||text.length>20000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)||/\{\{|\}\}/.test(text))throw Error('Invalid clause: '+id);
      if(text!==allowed.get(id).text)out[id]=text;
    }
    return out;
  }
  window.AGClauses=Object.freeze({entries,clean});
})();
