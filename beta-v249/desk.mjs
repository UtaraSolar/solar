// Asks our services under this site's own address first: some office networks and virus scanners block workers.dev.
// The direct address stays as the second way. make() gives fresh options, so each try has its own time limit.
const DIRECT={price:'https://spower-price-desk.weiqianchan33.workers.dev/',names:'https://spower-sales-names-beta.weiqianchan33.workers.dev/',drafts:'https://spower-agreement-drafts.weiqianchan33.workers.dev/',rates:'https://spower-tools-rates.weiqianchan33.workers.dev/',numbers:'https://spower-quote-numbers-beta.weiqianchan33.workers.dev/',ci:'https://spower-price-ci-panel.weiqianchan33.workers.dev/'};
export async function ask(service,path,make){
 try{const r=await fetch('/api/'+service+'/'+path,make());if(r.headers.get('X-Spower')==='relay'&&r.status!==502)return r}catch{}
 return fetch(DIRECT[service]+path,make());
}
