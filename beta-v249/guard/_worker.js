// First fence of the SPOWER tools centre: visitors that say they are an AI reader, a crawler or a copying script get a refusal, and
// other websites cannot show these pages inside their own. Browsers pass untouched, also those the team's
// own assistants work in: only the exact names of readers and tools are refused. Real secrets (company prices, commission)
// are never in these files: the price service gives them out only after a sign-in check.
const AI=/GPTBot|ChatGPT-User|OAI-SearchBot|OAI-AdsBot|openai\.com\/|ClaudeBot|Claude-User|Claude-SearchBot|Claude-Web|anthropic-ai|Google-Extended|GoogleOther|Google-CloudVertexBot|Google-NotebookLM|GoogleAgent|Perplexity|CCBot|Bytespider|TikTokSpider|Amazonbot|Applebot-Extended|meta-externalagent|meta-externalfetcher|FacebookBot|DuckAssistBot|cohere|MistralAI|DeepSeek|Diffbot|ImagesiftBot|omgili|YouBot|Timpibot|PetalBot|AI2Bot|Firecrawl|Jina|ExaBot|Tavily|Kagibot|xAI|Grok|Manus|Devin|webzio|magpie-crawler|SemrushBot|AhrefsBot|MJ12bot|DotBot|DataForSeoBot|BLEXBot/i;
const TOOL=/python|curl\/|wget|scrapy|httpx|aiohttp|libwww|go-http-client|okhttp|java\/|node-fetch|undici|axios|postman|insomnia|colly|httrack|webcopier|teleport|sitesucker|offline explorer|phantomjs/i;
const HOME="'self' https://spower-tools.pages.dev https://*.spower-tools.pages.dev https://spower-internal.pages.dev";
export default{async fetch(request,env){
 const path=new URL(request.url).pathname,ua=request.headers.get('User-Agent')||'';
 if(path!=='/robots.txt'&&(AI.test(ua)||TOOL.test(ua)))
  return new Response('SPOWER internal tools. Reading by AI or automated programs is not allowed.\nSPOWER 内部工具，不允许 AI 或自动程序读取。\n',{status:403,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet, noai, noimageai'}});
 const answer=await env.ASSETS.fetch(request);
 if(!/text\/html/.test(answer.headers.get('Content-Type')||'')||/frame-ancestors/.test(answer.headers.get('Content-Security-Policy')||''))return answer;
 const page=new Response(answer.body,answer);page.headers.append('Content-Security-Policy','frame-ancestors '+HOME);return page;
}};
