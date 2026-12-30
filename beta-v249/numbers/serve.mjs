import fs from 'node:fs';import {createRequire} from 'node:module';const {Miniflare,Response}=createRequire('/tmp/mf/x.js')('miniflare');
const who={a:'MUHAMMADALI',b:'MUHAMMADABU',q:'QW'};
const mf=new Miniflare({port:18951,modules:true,script:fs.readFileSync(new URL('worker.mjs',import.meta.url),'utf8'),compatibilityDate:'2026-08-01',durableObjects:{COUNTER:{className:'Counter',useSQLite:true}},bindings:{NAMES:'https://names.test'},outboundService:r=>Response.json({status:'approved',name:who[r.headers.get('authorization').slice(7,8)]})});await mf.ready;await new Promise(()=>{});
