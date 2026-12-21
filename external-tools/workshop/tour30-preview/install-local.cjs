const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(process.argv[2]||'.')
for(const name of ['guide30.mjs','guide30.css','demo30.js','ridge30.svg','mochi30.html'])fs.copyFileSync(path.join(__dirname,name),path.join(root,name),fs.constants.COPYFILE_EXCL)
for(const p of ['ag-beta/agreement/index','quotation/workbench','roi/index','instalment/index']){
 const html=fs.readFileSync(path.join(root,p+'.html'),'utf8')
 if(!html.includes('<head>'))throw Error('Missing head')
 fs.writeFileSync(path.join(root,p+'-demo30.html'),html.replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="connect-src 'self'; form-action 'none'; frame-src 'self' blob:; object-src 'none'"><script src="/demo30.js"></script>`),{flag:'wx'})
}
fs.appendFileSync(path.join(root,'dashboard.css'),fs.readFileSync(path.join(__dirname,'rail30.css')))
fs.appendFileSync(path.join(root,'workspace.mjs'),"\n/* Workshop 3.0 guided preview */\nimport('/guide30.mjs').then(({mount})=>mount(key=>navigate(key,false),()=>current)).catch(()=>{})\n")
