// First fence of the SPOWER tools centre: visitors that say they are an AI reader, a crawler or a copying script get a refusal, and
// other websites cannot show these pages inside their own. Browsers pass untouched, also those the team's
// own assistants work in: only the exact names of readers and tools are refused. Real secrets (company prices, commission)
// are never in these files: the price service gives them out only after a sign-in check.
const AI=/GPTBot|ChatGPT-User|OAI-SearchBot|OAI-AdsBot|openai\.com\/|ClaudeBot|Claude-User|Claude-SearchBot|Claude-Web|anthropic-ai|Google-Extended|GoogleOther|Google-CloudVertexBot|Google-NotebookLM|GoogleAgent|Perplexity|CCBot|Bytespider|TikTokSpider|Amazonbot|Applebot-Extended|meta-externalagent|meta-externalfetcher|FacebookBot|DuckAssistBot|cohere|MistralAI|DeepSeek|Diffbot|ImagesiftBot|omgili|YouBot|Timpibot|PetalBot|AI2Bot|Firecrawl|Jina|ExaBot|Tavily|Kagibot|xAI|Grok|Manus|Devin|webzio|magpie-crawler|SemrushBot|AhrefsBot|MJ12bot|DotBot|DataForSeoBot|BLEXBot/i;
const TOOL=/python|curl\/|wget|scrapy|httpx|aiohttp|libwww|go-http-client|okhttp|java\/|node-fetch|undici|axios|postman|insomnia|colly|httrack|webcopier|teleport|sitesucker|offline explorer|phantomjs/i;
const HOME="'self' https://spower-tools.pages.dev https://*.spower-tools.pages.dev https://spower-internal.pages.dev";
// Some office networks and virus scanners block workers.dev. The tools ask for prices, names, drafts and card rates under our own address,
// and this passes the question on unchanged; the services still check the sign-in and the site themselves.
const DESK={price:'https://spower-price-desk.weiqianchan33.workers.dev/',names:'https://spower-sales-names-beta.weiqianchan33.workers.dev/',drafts:'https://spower-agreement-drafts.weiqianchan33.workers.dev/',rates:'https://spower-tools-rates.weiqianchan33.workers.dev/',numbers:'https://spower-quote-numbers-beta.weiqianchan33.workers.dev/',ci:'https://spower-price-ci-panel.weiqianchan33.workers.dev/'};
async function relay(request,to,rest){
 const url=new URL(request.url),from=request.headers.get('Origin'),post=request.method==='POST';
 if(!post&&request.method!=='GET'||from&&from!==url.origin||(request.headers.get('Sec-Fetch-Site')||'same-origin')!=='same-origin'||/admin/.test(rest))return new Response(null,{status:403,headers:{'X-Spower':'relay'}});
 const headers={Origin:url.origin};for(const h of['Authorization','Content-Type'])if(request.headers.get(h))headers[h]=request.headers.get(h);
 try{const r=await fetch(DESK[to]+rest,{method:request.method,headers,body:post?await request.arrayBuffer():undefined,redirect:'manual',signal:AbortSignal.timeout(12000)});
  const out={'X-Spower':'relay','Cache-Control':'no-store','Content-Type':r.headers.get('Content-Type')||'text/plain'};if(r.headers.get('Retry-After'))out['Retry-After']=r.headers.get('Retry-After');
  return new Response(r.body,{status:r.status,headers:out})}
 catch{return new Response(null,{status:502})}
}
export default{async fetch(request,env){
 const path=new URL(request.url).pathname,ua=request.headers.get('User-Agent')||'';
 if(path!=='/robots.txt'&&(AI.test(ua)||TOOL.test(ua)))
  return new Response('SPOWER internal tools. Reading by AI or automated programs is not allowed.\nSPOWER 内部工具，不允许 AI 或自动程序读取。\n',{status:403,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet, noai, noimageai'}});
 const pass=path.match(/^\/api\/(price|names|drafts|rates|numbers|ci)\/([a-z0-9/-]{1,40})$/);if(pass)return relay(request,...pass.slice(1));
 const answer=await env.ASSETS.fetch(request);
 if(!/text\/html/.test(answer.headers.get('Content-Type')||'')||/frame-ancestors/.test(answer.headers.get('Content-Security-Policy')||''))return answer;
 const page=new Response(answer.body,answer);page.headers.append('Content-Security-Policy','frame-ancestors '+HOME);return page;
}};
