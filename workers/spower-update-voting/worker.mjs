import { firebaseAuthenticator } from './firebase-auth.mjs';
import { readJSON } from './io.mjs';

const origins = new Set(['https://spower-tools.pages.dev','https://beta-update-vote.spower-tools.pages.dev','https://beta-vote-status.spower-tools.pages.dev']);

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allow = origins.has(origin);
    const headers = {
      'Cache-Control':'no-store', 'Content-Type':'application/json',
      'Vary':'Origin', 'X-Content-Type-Options':'nosniff',
      ...(allow ? {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type, authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS'} : {})
    };
    const reply = (data,status=200) => new Response(JSON.stringify(data),{status,headers});
    if (request.method === 'OPTIONS') return new Response(null,{status:allow?204:403,headers});
    const route = new URL(request.url).pathname;
    try {
      const round=await env.DB.prepare('SELECT id,deadline FROM poll_rounds ORDER BY id DESC LIMIT 1').first();
      const closes=round.deadline,meta={round:round.id,closesAt:new Date(closes).toISOString(),serverTime:Date.now()};
      if (route === '/admin' && ['GET','POST'].includes(request.method)) {
        const auth = firebaseAuthenticator({projectId:env.FIREBASE_PROJECT,webApiKey:env.FIREBASE_WEB_API_KEY});
        const actor = allow ? await auth(request) : null;
        if (!actor?.superAdmin) return reply({error:'admin_required'},403);
        if (request.method === 'POST') {
          const data = await readJSON(request.body,2048);
          if(data.action==='deadline'||data.action==='next'){
            const at=Date.parse(data.closesAt);
            if(!Number.isFinite(at)||at<=Date.now()||at>Date.now()+366*86400000)return reply({error:'invalid_date'},400);
            if(data.round!==round.id||data.previous!==meta.closesAt)return reply({error:'changed'},409);
            const next=data.action==='next';
            if(next&&Date.now()<closes)return reply({error:'still_open'},409);
            const result=await env.DB.prepare(next?
              "INSERT OR IGNORE INTO poll_rounds(id,deadline) SELECT id+1,? FROM poll_rounds WHERE id=? AND deadline=? AND EXISTS(SELECT 1 FROM ideas WHERE status='active')":
              "UPDATE poll_rounds SET deadline=? WHERE id=? AND deadline=? AND id=(SELECT MAX(id) FROM poll_rounds)"
            ).bind(at,round.id,closes).run();
            return result.meta.changes?reply({saved:true}):reply({error:'changed_or_empty'},409);
          }
          const title = typeof data.title === 'string' ? data.title.trim() : '';
          const help = typeof data.help === 'string' ? data.help.trim() : '';
          if (!/^[a-z0-9-]{1,40}$/i.test(data.id || '') || !title || title.length>90 || help.length>140 || !['pending','active','archived'].includes(data.status)) return reply({error:'invalid'},400);
          await env.DB.prepare('INSERT INTO ideas(id,title,help,status) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,help=excluded.help,status=excluded.status').bind(data.id,title,help,data.status).run();
          return reply({saved:true});
        }
        const {results}=await env.DB.prepare("SELECT ideas.*,COUNT(v.voter) votes FROM ideas LEFT JOIN (SELECT voter,idea FROM votes WHERE ?=1 UNION ALL SELECT voter,idea FROM poll_ballots WHERE round_id=?) v ON v.idea=ideas.id GROUP BY ideas.id ORDER BY votes DESC,created_at").bind(round.id,round.id).all();
        return reply({ideas:results,...meta});
      }
      if (route === '/' && request.method === 'GET') {
        const {results} = await env.DB.prepare("SELECT id,title,help FROM ideas WHERE status='active' ORDER BY created_at,id").all();
        return reply({ideas:results,...meta});
      }
      if (!allow || request.method !== 'POST') return reply({error:'not_allowed'},403);
      if (Date.now() >= closes) return reply({error:'closed'},409);
      let data;
      try { data = await readJSON(request.body,2048); } catch { return reply({error:'invalid'},400); }
      if((data?.round??1)!==round.id)return reply({error:'changed'},409);
      if (route === '/idea') {
        const title = typeof data?.title === 'string' ? data.title.trim() : '';
        const help = typeof data?.help === 'string' ? data.help.trim() : '';
        if (!title || title.length>90 || !help || help.length>140 || !uuid.test(data?.id || '')) return reply({error:'invalid'},400);
        const result = await env.DB.prepare("INSERT OR IGNORE INTO ideas(id,title,help,status) VALUES (?,?,?,'pending')").bind(data.id,title,help).run();
        if (!result.meta.changes) {
          const prior = await env.DB.prepare('SELECT title,help FROM ideas WHERE id=?').bind(data.id).first();
          if (prior?.title !== title || prior.help !== help) return reply({error:'duplicate'},409);
        }
        return reply({saved:true});
      }
      if (route === '/vote' && uuid.test(data?.voter || '') && typeof data?.idea === 'string' && data.idea.length <= 40) {
        const result = round.id>1?await env.DB.prepare("INSERT INTO poll_ballots(round_id,voter,idea) SELECT ?,?,id FROM ideas WHERE id=? AND status='active' AND (SELECT deadline FROM poll_rounds WHERE id=?)>? ON CONFLICT(round_id,voter) DO UPDATE SET idea=excluded.idea").bind(round.id,data.voter,data.idea,round.id,Date.now()).run():await env.DB.prepare("INSERT INTO votes(voter,idea) SELECT ?,id FROM ideas WHERE id=? AND status='active' ON CONFLICT(voter) DO UPDATE SET idea=excluded.idea").bind(data.voter,data.idea).run();
        if (!result.meta.changes) return reply({error:'unavailable_option'},409);
        return reply({saved:true});
      }
      return reply({error:'invalid'},400);
    } catch {
      return reply({error:'unavailable'},503);
    }
  }
};
