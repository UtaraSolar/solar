import base64,json,sys,urllib.request
from blake3 import blake3
W='/home/claude/solar/external-tools/workshop/'
h=lambda b,e:blake3((base64.b64encode(b).decode()+e).encode()).hexdigest()[:32]
CT=dict(mjs='application/javascript',js='application/javascript',woff2='font/woff2',html='text/html',css='text/css',svg='image/svg+xml')
def pack(base,files,over={}):
  P=[];M={}
  for f in files:
    n=open(over.get(f,W+f),'rb').read();e=f.split('.')[-1];u=f[:-10] if f.endswith('index.html') else f;o=None
    try:
      r=urllib.request.urlopen(urllib.request.Request(base+'/'+u+'?x=1',headers={'User-Agent':'Mozilla/5.0'}));b=r.read()
      if not(e!='html' and 'html' in r.headers['content-type']):o=h(b,e)
    except urllib.error.HTTPError:pass
    k=h(n,e)
    if o==k:continue
    M['/'+f]=[o,k];P.append(dict(key=k,value=base64.b64encode(n).decode(),metadata={'contentType':CT[e]},base64=True))
  json.dump(P,open('/tmp/p_v.json','w'));json.dump({'hashes':[x['key']for x in P]},open('/tmp/hs_v.json','w'));print(len(M),json.dumps(M,separators=(',',':')))
