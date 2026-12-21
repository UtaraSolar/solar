// Tools-centre admin: always the production gateway (its ALLOWED_ORIGINS include spower-tools origins).
export const endpoint='https://spower-ai-gateway.weiqianchan33.workers.dev';
export const enabled=true;
export const language=()=>document.documentElement.lang==='en'?'en':'zh';
export const translate=(zh,en)=>language()==='en'?en:zh;
