// Local copy of the service for screen tests: node test/serve.mjs [port]. Everyone is an administrator here. /shift/<ms> moves its clock.
import http from 'node:http'; import { handle } from '../worker.mjs'; import { d1 } from './d1.mjs';
const env = { ORIGINS: 'https://workshop-beta.spower-tools.pages.dev,https://spower-tools.pages.dev', DB: d1() }; let shift = 0;
http.createServer(async (q, s) => { const chunks = []; for await (const c of q) chunks.push(c); if (q.url.startsWith('/shift/')) { shift = Number(q.url.slice(7)); s.end('ok'); return; } if (q.url === '/reset') { env.DB = d1(); shift = 0; s.end('ok'); return; }
  const headers = {}; for (const k of ['origin', 'x-voter', 'x-ideas']) if (q.headers[k]) headers[k] = q.headers[k];
  const r = await handle(new Request('http://x' + q.url, { method: q.method, headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) }), env, async () => ({ uid: 'local', superAdmin: true }), () => Date.now() + shift);
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); }).listen(Number(process.argv[2]) || 8792);
