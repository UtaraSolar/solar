import {handle,default as w} from '/tmp/live.mjs';import {d1,seed} from '/home/claude/solar/external-tools/services/announcements/test/d1.mjs';
const env={ADMIN_ORIGINS:'https://spower-tools.pages.dev',FIREBASE_PROJECT:'spower-crm',FIREBASE_WEB_API_KEY:'k',DB:d1(structuredClone(seed))};
for(const p of['/v1/public?tool=ag','/v2/public','/v2/admin/state'])console.log(p,await w.fetch(new Request('https://x'+p,{headers:{origin:'https://spower-tools.pages.dev'}}),env).then(async r=>[r.status,(await r.text()).slice(0,60)]));console.log(typeof w.scheduled);
