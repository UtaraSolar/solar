B='/home/claude/v249/';rd=lambda f:open(B+f,encoding='utf8').read()
def wr(f,s):open(B+f,'w',encoding='utf8').write(s)
def r(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a));return s.replace(a,b)
s=rd('new/company-new.mjs')
if 'words=null' not in s:
    # Two optional doors for the commercial proposal: its own words, and its own pages in place of 2 to 5. Without them nothing changes.
    s=r(s,"same=false,roof='',building=''},k=1.5){","same=false,roof='',building='',words=null,front=null},k=1.5){")
    s=r(s,"T=same?{...N.en,plan:i=>PACK[i]||PACK[4]}:N[l]","T=same?{...N.en,plan:i=>PACK[i]||PACK[4]}:words?words(N[l],l):N[l]")
    s=r(s,"\n // 2\n if(!short)page(","\n if(front)front({page,flat,frame,T,l,C,M,W,IW,rm,date:dated(date,l),until:dated(until,l),no:noText(q.input)});else{\n // 2\n if(!short)page(")
    s=r(s,"\n // 6\n page(","\n }\n // 6\n page(")
    s=r(s,"const wanted=!same?sheets:","const wanted=!same?sheets.filter(v=>!front||v!=='how'):")
    s=r(s,"P.cover(I.cover,68,","P.cover(front?I.p6:I.cover,68,")
    wr('new/company-new.mjs',s);wr('out/beta/quotation/company-new.mjs',s)
s=rd('out/beta/quotation/customer-pdf.mjs')
if 'export async function bind' not in s:wr('out/beta/quotation/customer-pdf.mjs',r(s,"async function bind(pages) {","export async function bind(pages) {"))
s=rd('out/beta/account.mjs')
if "kind==='ci'" not in s:
    s=r(s,"desk('price',/^(bound|many|board(-open)?|units(-preview|-change)?)$/.test(kind)?kind:'sales',","desk(kind==='ci'?'ci':'price',kind==='ci'?'quote':/^(bound|many|board(-open)?|units(-preview|-change)?)$/.test(kind)?kind:'sales',")
    wr('out/beta/account.mjs',s)
s=rd('out/beta/quotation/workbench.html')
if 'ci.mjs' not in s:wr('out/beta/quotation/workbench.html',r(s,'<script type="module" src="quote-ui.mjs?v=14"></script>','<script type="module" src="quote-ui.mjs?v=14"></script><script type="module" src="ci.mjs?v=1"></script>'))
for f in('ci.mjs','ci-ui.mjs','ci-energy.mjs','ci-pdf.mjs'):wr('out/beta/quotation/'+f,rd('new/'+f))
