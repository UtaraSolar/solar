/* Custom text edits in the existing DOCX. No PDF layout, stamps or global style changes. */
(function(){
 'use strict';
 const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const parse=s=>{const doc=new DOMParser().parseFromString(s,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw Error('Invalid Word XML');return doc;};
 const token=/<w:t\b[^>]*>[\s\S]*?<\/w:t>|<w:tab\b[^>]*\/>|<w:br\b[^>]*\/>/g;
 const visible=raw=>raw.startsWith('<w:t ' )||raw.startsWith('<w:t>')?parse('<root xmlns:w="'+NS+'">'+raw+'</root>').documentElement.textContent:raw.startsWith('<w:tab')?'\t':/w:type="page"|w:type="column"/.test(raw)?'':'\n';
 const textTokens=s=>s.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu)||[];
 function editsFor(before,after){
  const a=textTokens(before),b=textTokens(after),cols=b.length+1;
  // Bound memory/work on phones. Never silently fall back to rewriting a paragraph.
  if((a.length+1)*cols>2500000)throw Error('This paragraph is too large to compare safely. Shorten the edit or edit the downloaded Word / 修改过长，请缩短或在 Word 中编辑。');
  const table=new Uint16Array((a.length+1)*cols);
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)table[i*cols+j]=a[i]===b[j]?1+table[(i+1)*cols+j+1]:Math.max(table[(i+1)*cols+j],table[i*cols+j+1]);
  const removed=new Uint8Array(before.length),insertions=new Map();let i=0,j=0,pos=0;
  while(i<a.length||j<b.length){
   if(i<a.length&&j<b.length&&a[i]===b[j]){pos+=a[i++].length;j++;}
   else if(j<b.length&&(i===a.length||table[i*cols+j+1]>=table[(i+1)*cols+j])){insertions.set(pos,(insertions.get(pos)||'')+b[j++]);}
   else{removed.fill(1,pos,pos+a[i].length);pos+=a[i++].length;}
  }
  return {removed,insertions};
 }
 function patchParagraph(paragraph,after){
  const parts=[...paragraph.matchAll(token)],before=parts.map(m=>visible(m[0])).join('');
  if(before===after)return paragraph;
  if(!parts.length||/<w:(?:fldChar|instrText|drawing|object|del|ins)\b/.test(paragraph))throw Error('This paragraph needs manual Word review / 此段包含特殊内容，请在 Word 中修改。');
  const {removed,insertions}=editsFor(before,after);let pos=0;
  const last=parts.findLast(m=>visible(m[0]).length)?.index;
  return paragraph.replace(token,(raw,offset)=>{
   const original=visible(raw);if(!original.length)return raw;
   let changed=false,result='';
   for(let k=0;k<original.length;k++,pos++){
    if(insertions.has(pos)){result+=insertions.get(pos);changed=true;}
    if(!removed[pos])result+=original[k];else changed=true;
   }
   if(offset===last&&insertions.has(pos)){result+=insertions.get(pos);changed=true;}
   if(!changed)return raw;
   // Keep the original run and its formatting; only replace its visible text tokens.
   return result.split(/(\n|\t)/).filter(Boolean).map(s=>s==='\n'?'<w:br/>':s==='\t'?'<w:tab/>':'<w:t xml:space="preserve">'+escape(s)+'</w:t>').join('')||'<w:t/>';
  });
 }
 async function packageFor(data,rawChanges){
  const changes=await AGClauses.clean(rawChanges),zip=await AGCore.word(data);
  if(!Object.keys(changes).length)return zip;
  let index=-1;const applied=new Set();
  let body=(await zip.file('word/document.xml').async('string')).replace(/<w:p\b[^>]*\/>|<w:p\b[^>]*>[\s\S]*?<\/w:p>/g,paragraph=>{
   const id='p'+(++index);if(!Object.hasOwn(changes,id))return paragraph;
   applied.add(id);return patchParagraph(paragraph,changes[id]);
  });
  const doc=parse(body),paragraphs=[...doc.getElementsByTagNameNS(NS,'p')];
  for(const [id,expected]of Object.entries(changes)){
   const p=paragraphs[Number(id.slice(1))];
   const actual=[...p.getElementsByTagNameNS(NS,'*')].map(n=>n.localName==='t'?n.textContent:n.localName==='tab'?'\t':n.localName==='br'&&!['page','column'].includes(n.getAttributeNS(NS,'type'))?'\n':'').join('');
   if(!applied.has(id)||actual!==expected)throw Error('Custom clause did not match the requested edit: '+id);
  }
  // Split only the generated commercial suffix; never leave these lines inside
  // the inverter's justified paragraph. Original runs and custom text are retained.
  const extra=window.AGCommercial?.extraLines(data)||[];
  if(extra.length||window.AGCommercial?.hasGroupedInverters(data)){
   const entries=await AGClauses.entries(),target=entries.find(p=>p.section==='SCHEDULE I'&&p.fields.includes('INVERTER'));
   const suffix='\n'+extra.join('\n');let ordinal=-1;
   if(extra.length)body=body.replace(/<w:p\b[^>]*\/>|<w:p\b[^>]*>[\s\S]*?<\/w:p>/g,p=>{
    if('p'+(++ordinal)!==target?.id)return p;
    const before=[...p.matchAll(token)].map(m=>visible(m[0])).join('');if(!before.endsWith(suffix)){if(window.AGCommercial?.hasGroupedInverters(data))return p;throw Error('Commercial equipment suffix mismatch');}
    const original=patchParagraph(p,before.slice(0,-suffix.length));
    const pr=(p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)?.[0]||'<w:pPr/>').replace(/<w:jc\b[^>]*\/>/,'<w:jc w:val="left"/>');
    return original+extra.map(line=>'<w:p>'+pr+'<w:r><w:t xml:space="preserve">'+escape(line)+'</w:t></w:r></w:p>').join('');
   });
   let schedule=false;
   body=body.replace(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g,p=>{
    const before=[...p.matchAll(token)].map(m=>visible(m[0])).join('');if(before==='SCHEDULE I')schedule=true;
    if(!schedule||!/^(?:System Size|System Price|Solar Panel Brand and Model|Number of Solar Panels|Inverter Brand and Model|Battery Brand and Model|Number of Battery|Number of Inverters|Additional Hybrid String Inverter|Power Control System \(PCS\)|SBDU|Rapid Shutdown Device \(RSD\))\s*:/.test(before))return p;
    const aligned=patchParagraph(p,before.replace(/^(.*?)\s*:\s*/,'$1\t:\t'));
    const properties='<w:tabs><w:tab w:val="left" w:pos="3480"/><w:tab w:val="left" w:pos="3720"/></w:tabs><w:ind w:left="3720" w:hanging="3720"/><w:jc w:val="left"/>';
    return aligned.replace(/<w:pPr>([\s\S]*?)<\/w:pPr>/,(_,pr)=>'<w:pPr>'+pr.replace(/<w:tabs>[\s\S]*?<\/w:tabs>|<w:ind\b[^>]*\/>|<w:jc\b[^>]*\/>/g,'')+properties+'</w:pPr>');
   });
  }
  zip.file('word/document.xml',body);return zip;
 }
 window.AGCustomWord=Object.freeze({packageFor,patchParagraph});
})();
