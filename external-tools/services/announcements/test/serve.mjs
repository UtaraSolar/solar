// Local copy of the service for screen tests: node test/serve.mjs [port]. Everyone is an administrator here.
import http from 'node:http'; import { handle } from '../worker.mjs'; import { d1, seed } from './d1.mjs';
const env = { ADMIN_ORIGINS: 'https://workshop-beta.spower-tools.pages.dev,https://spower-tools.pages.dev', DB: d1(structuredClone(seed)) }; let shift = 0;
http.createServer(async (q, s) => { const chunks = []; for await (const c of q) chunks.push(c); if (q.url.startsWith('/shift/')) { shift = Number(q.url.slice(7)); s.end('ok'); return; }
  const r = await handle(new Request('http://x' + q.url, { method: q.method, headers: q.headers.origin ? { origin: q.headers.origin } : {}, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) }), env, async () => ({ uid: 'local', superAdmin: true }), () => Date.now() + shift);
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); }).listen(Number(process.argv[2]) || 8791);
