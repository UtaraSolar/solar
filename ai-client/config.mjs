// Exact origins only: production and review use separate services and quotas.
const production=location.origin==='https://spower-internal.pages.dev';
export const endpoint=production?'https://spower-ai-gateway.weiqianchan33.workers.dev':'https://spower-ai-gateway-staging.weiqianchan33.workers.dev';
export const enabled=production||['http://127.0.0.1:18743','https://ag-phase3.spower-internal.pages.dev','https://ag-visits-17019.spower-internal.pages.dev'].includes(location.origin);
export const language=()=>document.documentElement.lang==='en'||window.curLang==='en'?'en':'zh';
export const translate=(zh,en)=>language()==='en'?en:zh;
