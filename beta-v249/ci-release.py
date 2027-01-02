B='/home/claude/v249/';rd=lambda f:open(B+f,encoding='utf8').read()
def wr(f,s):open(B+f,'w',encoding='utf8').write(s)
s=rd('ci-patch.py').replace('out/beta','out/release')
# the shared module already carries its change; copy it as it is on Beta
s=s.replace("if 'words=null' not in s:","if False:")
exec(s)
for f in('company-new.mjs',):wr('out/release/quotation/'+f,rd('out/beta/quotation/'+f))
