/* Free local custom PDF. Uses the SAME edited Word content, but browser pagination.
 * Original PDF and original/custom Word engines are not changed by this renderer. */
(function(){
 'use strict';
 const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const children=(node,name)=>[...(node?.children||[])].filter(n=>n.localName===name);
 const child=(node,name)=>children(node,name)[0];
 const attr=(node,name,fallback='')=>node?.getAttributeNS(NS,name)||fallback;
 const parse=s=>{const d=new DOMParser().parseFromString(s,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('Invalid agreement XML');return d;};
 function roman(n){const items=[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];let s='';for(const [v,t]of items)while(n>=v){s+=t;n-=v;}return s;}
 function numbering(doc){
   const abstract=new Map(children(doc.documentElement,'abstractNum').map(a=>[attr(a,'abstractNumId'),a]));
   const nums=new Map(children(doc.documentElement,'num').map(n=>[attr(n,'numId'),n])),counts=new Map();
   return p=>{
     const pr=child(child(p,'pPr'),'numPr');if(!pr)return '';
     const id=attr(child(pr,'numId'),'val'),level=attr(child(pr,'ilvl'),'val','0'),num=nums.get(id),a=abstract.get(attr(child(num,'abstractNumId'),'val'));
     const definitionFor=l=>{
       const override=num&&children(num,'lvlOverride').find(n=>attr(n,'ilvl')===String(l));
       const definition=child(override,'lvl')||(a&&children(a,'lvl').find(n=>attr(n,'ilvl')===String(l)));
       if(!definition)throw Error('Unsupported numbering');
       return {definition,start:Number(attr(child(override,'startOverride'),'val',attr(child(definition,'start'),'val','1')))};
     };
     const {definition,start}=definitionFor(level);
     const key=id+':'+level,n=counts.has(key)?counts.get(key)+1:start;counts.set(key,n);
     for(let l=Number(level)+1;l<9;l++)counts.delete(id+':'+l);
     const format=attr(child(definition,'numFmt'),'val'),pattern=attr(child(definition,'lvlText'),'val','%1.');
     if(format==='bullet')return '•\t';
     return pattern.replace(/%(\d)/g,(_,digit)=>{
       const l=Number(digit)-1,{definition:d,start:s}=definitionFor(l),value=counts.get(id+':'+l)??s,f=attr(child(d,'numFmt'),'val');
       return f==='lowerLetter'?String.fromCharCode(96+value):f==='upperLetter'?String.fromCharCode(64+value):f==='lowerRoman'?roman(value):f==='upperRoman'?roman(value).toUpperCase():String(value);
     })+'\t';
   };
 }
 function model(body,numberXml){
   const doc=parse(body),prefix=numbering(parse(numberXml));let index=-1;
   function paragraph(p){
     const id=++index,pr=child(p,'pPr'),ind=child(pr,'ind'),spacing=child(pr,'spacing');
     const runs=[];const mark=prefix(p);if(mark)runs.push({text:mark,bold:false});
     let pageBreak=false;
     for(const r of children(p,'r')){
       const rp=child(r,'rPr'),bold=!!child(rp,'b')&&attr(child(rp,'b'),'val','1')!=='0',italic=!!child(rp,'i');
       for(const el of r.children){
         if(el.localName==='br'&&attr(el,'type')==='page')pageBreak=true;
         const t=el.localName==='t'?el.textContent:el.localName==='tab'?'\t':el.localName==='br'&&attr(el,'type')!=='page'?'\n':'';
         if(t)runs.push({text:t,bold,italic,underline:!!child(rp,'u')});
       }
     }
     return {type:'p',id,runs,text:runs.map(r=>r.text).join(''),pageBreak,
       left:Number(attr(ind,'left','0'))/20,hanging:Number(attr(ind,'hanging','0'))/20,
       before:Number(attr(spacing,'before','0'))/20,after:Number(attr(spacing,'after','140'))/20,
       align:attr(child(pr,'jc'),'val','left')};
   }
   function table(t){
     const grid=child(t,'tblGrid');return {type:'table',widths:children(grid,'gridCol').map(c=>Number(attr(c,'w'))),rows:children(t,'tr').map(row=>children(row,'tc').map(cell=>{
       if(child(child(cell,'tcPr'),'gridSpan')||child(child(cell,'tcPr'),'vMerge'))throw Error('Merged table cells need manual layout review');
       return children(cell,'p').map(paragraph);
     }))};
   }
   return [...doc.getElementsByTagNameNS(NS,'body')[0].children].filter(n=>n.localName==='p'||n.localName==='tbl').map(n=>n.localName==='p'?paragraph(n):table(n));
 }
 async function build(data,edits){
   const zip=await AGCustomWord.packageFor(data,edits),body=await zip.file('word/document.xml').async('string'),blocks=model(body,await zip.file('word/numbering.xml').async('string'));
   const changedCover=Object.keys(edits).some(id=>Number(id.slice(1))<24);
   const {PDFDocument,rgb,degrees}=PDFLib;
   // Only the unchanged cover is copied. Do not force reflowing Schedule I values
   // through the discarded fixed-page slots (long commercial models may not fit).
   const values=AGCore.values(data),coverValues=Object.fromEntries(Object.keys(values).map(k=>[k,'']));
   if(!changedCover)for(const slot of window.__AG_PDF_TEMPLATE__.slots.filter(s=>s.paragraph<24))for(const m of slot.text.matchAll(/\{\{(\w+)\}\}/g))coverValues[m[1]]=values[m[1]];
   const original=await PDFDocument.load(await(await buildAgOfficialPdf(coverValues)).arrayBuffer());
   const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
   const fonts={regular:await doc.embedFont(await AGOfficialPdfFonts.bytes(original,'AGRegular'),{subset:true}),bold:await doc.embedFont(await AGOfficialPdfFonts.bytes(original,'AGBold'),{subset:true})};
   const allowed=new Set(fonts.regular.getCharacterSet());
   const check=p=>{for(const r of p.runs)for(const ch of r.text)if(!/[\t\r\n]/.test(ch)&&!allowed.has(ch.codePointAt(0)))throw Error('自定义内容含原版字体不支持的字符 / Unsupported character in custom draft: '+ch);};
   for(const b of blocks)if(b.type==='p')check(b);else b.rows.flat().flat().forEach(check);
   if(!changedCover){const [cover]=await doc.copyPages(original,[0]);doc.addPage(cover);}
   const W=595.28,H=841.89,M=72,BOTTOM=770,SIZE=12,LINE=14.64;
   let page,y;
   const newPage=()=>{if(doc.getPageCount()>100)throw Error('Draft exceeds 100 pages');page=doc.addPage([W,H]);y=M;};
   newPage();
   function layout(p,width){
     const equipment=/^(?:System Size|System Price|Solar Panel Brand and Model|Number of Solar Panels|Inverter Brand and Model|Battery Brand and Model|Number of Battery|Number of Inverters|Additional Hybrid String Inverter|Power Control System \(PCS\)|SBDU|Rapid Shutdown Device \(RSD\))\s*:/;
     const match=p.text.match(equipment);
     if(match&&width>300&&!p.equipmentColumns){
       const label=match[0].replace(/\s*:$/,'').trim(),value=p.text.slice(match[0].length).trim(),column=180;
       const labelLines=layout({...p,runs:[{text:label,bold:false}],left:0,hanging:0,align:'left',equipmentColumns:true},column-8);
       const valueLines=layout({...p,runs:[{text:value,bold:false}],left:0,hanging:0,align:'left',equipmentColumns:true},width-column-12);
       return Array.from({length:Math.max(labelLines.length,valueLines.length)},(_,i)=>({height:LINE,align:'left',pieces:[...(labelLines[i]?.pieces||[]),...(i===0?[{text:':',bold:false,x:column-6,width:3,font:fonts.regular}]:[]),...(valueLines[i]?.pieces||[]).map(piece=>({...piece,x:piece.x+column+6}))]}));
     }
     const lines=[];let line=[],x=Math.max(0,p.left-p.hanging),first=true;
     const push=()=>{lines.push({pieces:line,height:LINE,align:p.align});line=[];first=false;x=Math.min(p.left,width-40);};
     for(const run of p.runs){
       const font=run.bold?fonts.bold:fonts.regular;
       for(const token of run.text.split(/(\t|\n| +)/).filter(Boolean)){
         if(token==='\n'){push();continue;}
         if(token==='\t'){x=(Math.floor(x/36)+1)*36;if(x>width-15)push();continue;}
         if(/^ +$/.test(token)&&!line.length)continue;
         let part=token,w=font.widthOfTextAtSize(part,SIZE);
         if(x+w>width&&line.length&&!/^ +$/.test(part))push();
         if(/^ +$/.test(part)&&!line.length)continue;
         // Hard-wrap long tokens, never shrink an entire clause or clip it.
         if(w>width-x&&!/^ +$/.test(part)){
           for(const ch of part){const cw=font.widthOfTextAtSize(ch,SIZE);if(x+cw>width)push();line.push({...run,text:ch,x,width:cw,font});x+=cw;}
         }else{line.push({...run,text:part,x,width:w,font});x+=w;}
       }
     }
     if(line.length||!lines.length)push();
     return lines;
   }
   function draw(line,x,top,width){
     const right=line.pieces.reduce((r,p)=>Math.max(r,p.x+p.width),0);
     const shift=line.align==='center'?Math.max(0,(width-right)/2):line.align==='right'?Math.max(0,width-right):0;
     for(const p of line.pieces){
       const px=x+p.x+shift,py=H-top-SIZE;
       page.drawText(p.text,{x:px,y:py,font:p.font,size:SIZE,color:rgb(0,0,0),...(p.italic?{ySkew:degrees(10)}:{})});
       if(p.underline&&p.text.trim())page.drawLine({start:{x:px,y:py-1.3},end:{x:px+p.width,y:py-1.3},thickness:.4});
     }
   }
   function paragraph(p,next){
     if(p.id<24&&!changedCover)return;
     if(p.id===24&&changedCover&&y>M+1)newPage();
     if(p.pageBreak&&!p.text.trim()){if(y>M+1)newPage();return;}
     if(!p.text.trim()){if(y+LINE<=BOTTOM)y+=LINE;return;}
     const lines=layout(p,W-2*M),heading=/^\d+\.\s+[A-Z]|^SCHEDULE I$|^RECITALS$/.test(p.text);
     const fullHeight=BOTTOM-M,bodyHeight=LINE*lines.length;
     const nextHeight=heading&&next?.type==='p'&&next.text.trim()?Math.min(next.before,24)+LINE*layout(next,W-2*M).length:0;
     const together=bodyHeight+Math.min(p.after,18)+nextHeight;
     const need=Math.min(p.before,24)+(heading?(together<=fullHeight?together:LINE*(lines.length+2)):bodyHeight<=fullHeight?bodyHeight:LINE*2);
     if(y+need>BOTTOM)newPage();y+=Math.min(p.before,24);
     for(const line of lines){if(y+LINE>BOTTOM)newPage();draw(line,M,y,W-2*M);y+=LINE;}
     y+=Math.min(p.after,18);if(p.pageBreak)newPage();
   }
   function table(b){
     if(!changedCover&&b.rows.flat().flat().every(p=>p.id<24))return;
     const total=b.widths.reduce((a,c)=>a+c,0),widths=b.widths.map(w=>(W-2*M)*w/total),padding=6;
     if(widths.length!==b.rows[0].length||widths.some(w=>w<20))throw Error('Unsupported table grid');
     for(const row of b.rows){
       const cells=row.map((paras,i)=>paras.flatMap(p=>{
         const lines=layout({...p,left:Math.min(p.left,12),hanging:0},widths[i]-padding*2);
         if(p.after>0)lines.push({pieces:[],height:Math.min(7,p.after)});return lines;
       }));
       const rowHeight=Math.max(...cells.map(lines=>lines.reduce((sum,line)=>sum+line.height,0)))+2*padding;
       const paymentRow=row.some(paras=>paras.some(p=>/PAYMENT AMOUNT\s*&\s*PAYMENT TERMS/.test(p.text)));
       // The master's long payment row may span the two Schedule I pages.
       // Do not move the whole row and strand the warranty rows on a third page.
       if(!paymentRow&&rowHeight<=BOTTOM-M&&y+rowHeight>BOTTOM)newPage();
       const offsets=cells.map(()=>0);let remaining=true;
       while(remaining){
         if(y+LINE+2*padding>BOTTOM)newPage();
         const available=BOTTOM-y-2*padding,chunk=cells.map((lines,i)=>{
           let height=0,selected=[];while(offsets[i]<lines.length&&height+lines[offsets[i]].height<=available){const line=lines[offsets[i]++];height+=line.height;selected.push(line);}return {selected,height};
         });
         const height=Math.max(LINE,...chunk.map(c=>c.height))+2*padding;let x=M;
         for(let i=0;i<chunk.length;i++){
           page.drawRectangle({x,y:H-y-height,width:widths[i],height,borderWidth:.5,borderColor:rgb(.45,.45,.45)});
           let top=y+padding;for(const line of chunk[i].selected){draw(line,x+padding,top,widths[i]-2*padding);top+=line.height;}x+=widths[i];
         }
         y+=height;remaining=cells.some((lines,i)=>offsets[i]<lines.length);if(remaining)newPage();
       }
     }
     y+=12;
   }
   for(let i=0;i<blocks.length;i++){const b=blocks[i];b.type==='p'?paragraph(b,blocks[i+1]):table(b);}
   const count=doc.getPageCount();
   doc.getPages().forEach((p,i)=>{
     p.drawText(`${i+1} / ${count}`,{x:W-M-35,y:32,size:8,font:fonts.regular});
   });
   doc.setTitle('Customer-specific Solar Installation Agreement');
   doc.setSubject('Customer-specific content; browser pagination; company master unchanged');
   return {pdf:new Blob([await doc.save()],{type:'application/pdf'}),pages:count};
 }
 window.AGCustomPdf=Object.freeze({build});
})();

