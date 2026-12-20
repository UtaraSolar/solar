import {runPendingDiagnostic,diagnostic,profileSignature} from './deye-diagnostic';
import {authorize} from './access';
import { ProviderError } from "./providers/DeyeProvider";
import {settings,setStationPolicy,setRecentWindow} from './policy';
import {verifyBridge} from './bridge-signing';
import {fleetPlan,ingestFleet,fleetSummary} from './fleet';
import {reserveDeyeRequest} from './budget';
import type {FleetResult,FleetJob} from './fleet-types';
import {listLatest,listOptions,d1Usage} from './reads';
import {meteredDb} from './d1-meter';
const app = {
  async scheduled(_event:ScheduledController,env:Env):Promise<void>{
    if(env.DEYE_TRANSPORT==='bridge')return;
    if(env.MONITOR_ENABLED!=='true'){await runPendingDiagnostic(env);return}
    if(!env.JOBS)throw new Error('MONITOR_JOB_SERVICE_REQUIRED');
    const maintenance=await env.JOBS.fetch('https://monitor-jobs/maintenance',{method:'POST'});if(!maintenance.ok)throw new Error('MONITOR_MAINTENANCE_FAILED');
    if((await maintenance.json() as {paused?:boolean}).paused)return;
    for(let slot=0;slot<2;slot++){
      const plan=await env.JOBS.fetch('https://monitor-jobs/plan',{method:'POST'});if(!plan.ok)throw new Error('MONITOR_PLAN_FAILED');
      const {jobs}=await plan.json() as {jobs:FleetJob[]};const job=jobs[0];if(!job)break;
      const execution=await env.JOBS.fetch('https://monitor-jobs/execute',{method:'POST',body:JSON.stringify(job)});
      if(!execution.ok)throw new Error('MONITOR_EXECUTION_FAILED');
      const ingestion=await env.JOBS.fetch('https://monitor-jobs/ingest',{method:'POST',body:await execution.text()});
      if(!ingestion.ok)throw new Error('MONITOR_INGEST_FAILED');
      await ingestion.arrayBuffer();
    }
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const local =
      ["localhost", "127.0.0.1"].includes(url.hostname) &&
      env.LOCAL_DEV === "true";
    const headers = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };
    const reply = (data: unknown, status = 200) =>
      Response.json(data, { status, headers });
    if (url.pathname === "/health") return reply({ status: "ready", phase: 4 });
    if(url.pathname.startsWith('/api/bridge/')){
      if((env.DEYE_TRANSPORT!=='bridge'&&url.pathname!=='/api/bridge/view')||request.method!=='POST'||!['/api/bridge/plan','/api/bridge/reserve','/api/bridge/ingest','/api/bridge/view'].includes(url.pathname))return reply({error:'NOT_FOUND'},404);
      const reader=request.body?.getReader();let bytes=0;const chunks:Uint8Array[]=[];if(reader)for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2000000){await reader.cancel();return reply({error:'BRIDGE_PAYLOAD_TOO_LARGE'},413)}chunks.push(value)}
      const joined=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.length}const body=new TextDecoder().decode(joined);
      if(!await verifyBridge(request,env,body))return reply({error:'BRIDGE_AUTH_REQUIRED'},403);
      try{
        if(url.pathname.endsWith('/view')){
          const query=JSON.parse(body);if(query.view==='systems'){if(env.JOBS)return (await env.JOBS.fetch('https://monitor-jobs/read',{method:'POST',body:JSON.stringify(query.options??{})})) as unknown as Response;return reply(await listLatest(env.DB,query.options??{}));}
          if(query.view==='deye-diagnostic'){
            if(query.profile!==await profileSignature(env))return reply({error:'DIAGNOSTIC_PROFILE_MISMATCH'},409);
            return reply(await diagnostic(env,()=>reserveDeyeRequest(env.DB)));
          }
          if(query.view==='d1-usage')return reply(await d1Usage(env.DB));
          if(query.view==='fleet')return reply({...await fleetSummary(env.DB),transport:env.DEYE_TRANSPORT});
          if(query.view==='integration'){
            const counts=await env.DB.prepare("SELECT daily archived,active FROM fleet_status WHERE id='fleet'").first();
            const last=await env.DB.prepare("SELECT CASE WHEN last_error IS NULL THEN 'success' ELSE 'failed' END status,last_success_at finished_at,last_error error_message FROM bridge_state WHERE id='deye'").first();
            return reply({provider:'deye',configured:true,transport:env.DEYE_TRANSPORT,role:'Viewer',power_unit_verified:true,last,monitoring:{enabled:env.MONITOR_ENABLED==='true'||env.DEYE_TRANSPORT==='bridge',...counts,ai_enabled:env.AI_ENABLED==='true',intervals:[5,15,30]}});
          }return reply({error:'NOT_FOUND'},404);
        }
        if(url.pathname.endsWith('/reserve')){await reserveDeyeRequest(env.DB);return reply({reserved:true})}
        if(url.pathname.endsWith('/plan'))return reply({jobs:await fleetPlan(env.DB)});
        if(/"(?:accessToken|refreshToken|appSecret|password|DEYE_[A-Z_]+)"\s*:/i.test(body))return reply({error:'BRIDGE_FORBIDDEN_FIELD'},400);
        const payload=JSON.parse(body);if(!Array.isArray(payload.results)||payload.results.length>1)return reply({error:'BRIDGE_INVALID_RESULTS'},400);
        return reply(await ingestFleet(env,payload.results as FleetResult[]));
      }catch(e){
        const message=e instanceof Error?e.message:'';
        const code=/too many|limit/i.test(message)?'BRIDGE_DATABASE_LIMIT':/no such column|no such table/i.test(message)?'BRIDGE_DATABASE_SCHEMA':/constraint/i.test(message)?'BRIDGE_DATABASE_CONSTRAINT':/syntax|ambiguous/i.test(message)?'BRIDGE_DATABASE_QUERY':/not defined/i.test(message)?'BRIDGE_CODE_REFERENCE':/undefined|null|type/i.test(message)?'BRIDGE_CODE_TYPE':/unexpected|json/i.test(message)?'BRIDGE_DATA_FORMAT':'BRIDGE_REQUEST_REJECTED';
        return reply({error:code},400)
      }
    }
    const user=local?{email:'local-operator',role:'Admin' as const}:await authorize(request,env);if(!user)return reply({error:'PRODUCTION_AUTH_REQUIRED'},403);
    if (
      request.headers.get("Origin") &&
      ![
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:8787", "https://spower-monitor.pages.dev", "https://spower-monitor-fleet.pages.dev",
      ].includes(request.headers.get("Origin")!)
    )
      return reply({ error: "ORIGIN_REJECTED" }, 403);
    try {
      if(url.pathname==='/api/fleet'&&request.method==='GET')return reply({...await fleetSummary(env.DB),transport:env.DEYE_TRANSPORT??'direct'});

      if (url.pathname === "/api/integration" && request.method === "GET") {
        const policy=await settings(env.DB);
        const counts=await env.DB.prepare("SELECT daily archived,active,0 temporary FROM fleet_status WHERE id='fleet'").first();
        const usage = await env.DB.prepare(
          "SELECT CASE WHEN day_key=date('now') THEN day_count ELSE 0 END today,CASE WHEN month_key=strftime('%Y-%m','now') THEN month_count ELSE 0 END month,0 limited,0 failed FROM request_budget WHERE id='deye'",
        ).first();
        const last = await env.DB.prepare(
          "SELECT CASE WHEN last_error IS NULL THEN 'success' ELSE 'failed' END status,last_success_at finished_at,last_error error_message FROM bridge_state WHERE id='deye'",
        ).first();
        const aiUsage=await env.DB.prepare("SELECT COUNT(CASE WHEN attempted_at>=date('now') THEN 1 END) AS today,COUNT(*) AS month,COUNT(CASE WHEN status='failed' AND attempted_at>=date('now') THEN 1 END) AS failed FROM ai_jobs WHERE attempted_at>=date('now','start of month')").first();
        return reply({
          provider: "deye",
          configured: env.DEYE_TRANSPORT==='bridge'?!!env.BRIDGE_SHARED_SECRET:!!env.DEYE_ACCESS_TOKEN || !!(env.DEYE_APP_ID && env.DEYE_APP_SECRET && env.DEYE_PASSWORD_SHA256),
          transport:env.DEYE_TRANSPORT??'direct',
          base_url: env.DEYE_API_BASE_URL,
          usage,
          power_unit_verified: true,
          last,
          role: user.role,
          ai_usage: aiUsage,
          monitoring: {enabled:env.MONITOR_ENABLED==='true',...counts,go_live_at:policy.go_live_at,recent_install_days:policy.recent_install_days,intervals:[5,15,30],critical_boost_minutes:1,monthly_call_cap:80000,daily_call_cap:2800,ai_enabled:env.AI_ENABLED==='true',ai_daily_cap:5},
        });
      }
      if (url.pathname === "/api/systems" && request.method === "GET"){
        if(env.JOBS)return (await env.JOBS.fetch('https://monitor-jobs/read',{method:'POST',body:JSON.stringify(listOptions(url))})) as unknown as Response;
        return reply(await listLatest(env.DB,listOptions(url)));
      }
      if(url.pathname==='/api/d1-usage'&&request.method==='GET')return reply(await d1Usage(env.DB));
      if (['/api/monitoring/station','/api/monitoring/settings'].includes(url.pathname)&&request.method==='POST'){
        if(user.role==='Viewer'||(url.pathname.endsWith('/settings')&&user.role!=='Admin'))return reply({error:'ROLE_FORBIDDEN'},403);
        if(request.headers.get('X-Monitor-Action')!=='policy')return reply({error:'INVALID_ACTION'},403);
        const raw=await request.text();if(raw.length>1024)return reply({error:'INVALID_POLICY'},400);
        let body:Record<string,unknown>;try{body=JSON.parse(raw);if(!body||Array.isArray(body))throw new Error()}catch{return reply({error:'INVALID_POLICY'},400)}
        if(url.pathname.endsWith('/settings')){const days=body.recent_install_days;if(!Number.isInteger(days)||Number(days)<0||Number(days)>90)return reply({error:'INVALID_POLICY'},400);await setRecentWindow(env.DB,Number(days),user.email);return reply({status:'saved'})}
        if(typeof body.station_id!=='string'||!/^deye:\d+$/.test(body.station_id)||!['daily','active','temporary'].includes(String(body.mode)))return reply({error:'INVALID_POLICY'},400);
        const hours=body.hours??24;if(!Number.isInteger(hours)||Number(hours)<1||Number(hours)>168)return reply({error:'INVALID_POLICY'},400);
        const station=await env.DB.prepare('SELECT id FROM stations WHERE id=?').bind(body.station_id).first();if(!station)return reply({error:'STATION_NOT_FOUND'},404);
        await setStationPolicy(env.DB,body.station_id,body.mode as 'daily'|'active'|'temporary',Number(hours),user.email);return reply({status:'saved'});
      }
      if (["/api/sync","/api/sync/pilot"].includes(url.pathname) && request.method === "POST") {
        if(user.role==='Viewer')return reply({error:'ROLE_FORBIDDEN'},403);
        if(env.DEYE_TRANSPORT==='bridge')return reply({error:'BRIDGE_REFRESH_SCHEDULED'},409);
        if(!local&&env.MONITOR_ENABLED!=='true')return reply({error:'DIAGNOSIS_PAUSED'},409);
        if (request.headers.get("X-Monitor-Action") !== "sync")
          return reply({ error: "INVALID_ACTION" }, 403);
        const iso=new Date().toISOString(),pilots=(env.MONITOR_PILOT_IDS??'').split(',').filter(id=>/^\d+$/.test(id)).slice(0,3);
        if(pilots.length)await env.DB.prepare('UPDATE monitoring_policies SET next_poll_at=? WHERE station_id IN ('+pilots.map(()=>'?').join(',')+')').bind(iso,...pilots.map(id=>'deye:'+id)).run();
        if(url.pathname==='/api/sync')await env.DB.prepare("INSERT INTO fleet_jobs(id,kind,scan_date,status) VALUES(?,'discovery',?,'pending') ON CONFLICT(id) DO NOTHING").bind('discovery:manual:'+iso.slice(0,16)+':page:1',new Date(Date.now()+8*3600000).toISOString().slice(0,10)).run();
        return reply({status:'queued',message:'Refresh queued for bounded background processing.'},202);
      }
      return reply({ error: "NOT_FOUND" }, 404);
    } catch (e) {
      return reply(
        {
          error: e instanceof ProviderError ? e.message : "BACKEND_UNAVAILABLE",
        },
        503,
      );
    }
  },
};


export default {
 async fetch(request:Request,env:Env){
  const requestUrl=new URL(request.url),path=requestUrl.pathname;
  const kind=requestUrl.searchParams.get('job');
  const feature=path.startsWith('/api/bridge/')?'job:'+path.split('/').at(-1)+(['daily','active','alerts','discovery'].includes(kind??'')?':'+kind:''):'ui:'+path;
  const meter=meteredDb(env.DB,feature);
  try{return await app.fetch(request,{...env,DB:meter.db})}finally{await meter.flush().catch(()=>{})}
 },
 async scheduled(event:ScheduledController,env:Env){
  if(env.DEYE_TRANSPORT==='bridge')return;
  const meter=meteredDb(env.DB,'job:cron');
  try{await app.scheduled(event,{...env,DB:meter.db})}finally{await meter.flush().catch(()=>{})}
 }
};

