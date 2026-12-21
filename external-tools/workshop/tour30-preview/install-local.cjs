const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(process.argv[2]||'.')
for(const name of ['guide30.mjs','guide30.css','demo30.js','load30.js','ridge30.svg','mochi30.html'])fs.copyFileSync(path.join(__dirname,name),path.join(root,name),fs.constants.COPYFILE_EXCL)

const dir=root+path.sep
const edit=(file,fn)=>fs.writeFileSync(dir+file,fn(fs.readFileSync(dir+file,"utf8")))
edit('index.html',s=>s.replace('dashboard.css?v=own-ui-brand-1','dashboard.css?v=guide30-1').replace('workspace.mjs?v=blue21','workspace.mjs?v=flow2'))
for(const path of ['ag-beta/agreement/index','quotation/workbench','roi/index','instalment/index']){
const src=dir+path+'.html'
const page=fs.readFileSync(src,'utf8').replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="connect-src 'self'; form-action 'none'; frame-src 'self' blob:; object-src 'none'"><script src="/demo30.js"></script>`)
fs.writeFileSync(dir+path+'-demo30.html','<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>SPOWER · Demo</title><script type="application/json" id="sample">'+JSON.stringify(page).replaceAll('<','\\u003c')+'</script><script src="/load30.js"></script>')
}

fs.appendFileSync(path.join(root,'dashboard.css'),fs.readFileSync(path.join(__dirname,'rail30.css')))
fs.appendFileSync(path.join(root,'workspace.mjs'),"\n/* Workshop 3.0 guided preview */\nimport('/guide30.mjs?v=flow2').then(({mount})=>mount(key=>navigate(key,false),()=>current)).catch(()=>{})\n")


