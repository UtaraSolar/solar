import {fleetPlan,ingestFleet,fleetMaintenance} from './fleet';
import {executeFleetJobs} from './fleet-executor';
import {DeyeProvider} from './providers/DeyeProvider';
import {accessToken,type AuthConfig} from './deye-auth';
import {reserveDeyeRequest} from './budget';
import {meteredDb} from './d1-meter';
import type {MonitorConfig} from './monitoring';
import type {FleetJob,FleetResult} from './fleet-types';
import {listLatest} from './reads';
type Env=AuthConfig&MonitorConfig&{DEYE_POWER_UNIT?:string};
// Private service binding only: no public route, workers.dev or preview URL.
export default {async fetch(request:Request,env:Env){
 const path=new URL(request.url).pathname;if(request.method!=='POST'||!['/maintenance','/plan','/execute','/ingest','/read'].includes(path))return new Response('Not found',{status:404});
 const started=Date.now(),meter=meteredDb(env.DB,'job:private'+path,true);let count=0,failures=0;
 try{
  const scoped={...env,DB:meter.db};
  if(path==='/maintenance'){const usage=await meter.db.prepare('SELECT rows_read,rows_written FROM d1_usage_totals WHERE day=?').bind(new Date().toISOString().slice(0,10)).first<{rows_read:number;rows_written:number}>();if(usage&&(usage.rows_read>=500000||usage.rows_written>=60000))return Response.json({paused:true});await fleetMaintenance(meter.db);return Response.json({ready:true})}
  if(path==='/plan'){const jobs=await fleetPlan(meter.db,Date.now(),1,false);count=jobs.length;return Response.json({jobs})}
  const body=await request.text();if(body.length>150000)return new Response('Too large',{status:413});
  if(path==='/read')return Response.json(await listLatest(meter.db,JSON.parse(body)),{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  if(path==='/execute'){
   const job=JSON.parse(body) as FleetJob;if(!job.id||!job.lease_id)return new Response('Invalid job',{status:400});count=1;
   const provider=new DeyeProvider({baseUrl:env.DEYE_API_BASE_URL,accessToken:await accessToken(scoped,()=>reserveDeyeRequest(meter.db)),powerUnit:env.DEYE_POWER_UNIT==='W'?'W':env.DEYE_POWER_UNIT==='kW'?'kW':undefined,maxAttempts:1},fetch,undefined,undefined,()=>reserveDeyeRequest(meter.db));
   const results=await executeFleetJobs(provider,[job.kind==='daily'&&env.COMPUTE?{...job,kind:'active'}:job]);const result={...results[0],kind:job.kind};
   if(job.kind==='daily'&&env.COMPUTE&&!result.error_code){const energy=await env.COMPUTE.fetch('https://monitor-compute/energy',{method:'POST',body:JSON.stringify(job)});if(energy.ok)result.energy=await energy.json() as FleetResult['energy'];else result.error_code='PROVIDER_ENERGY_FAILED'}
   failures=result.error_code?1:0;return Response.json(result);
  }
  const result=JSON.parse(body) as FleetResult;if(!result.id||!result.lease_id||(result.stations?.length??0)>10)return new Response('Invalid result',{status:400});count=1;failures=result.error_code?1:0;return Response.json(await ingestFleet(scoped,[result]));
 }catch{failures++;return Response.json({error:'MONITOR_JOB_FAILED'},{status:503})}
 finally{await meter.flush().catch(()=>{});console.log(JSON.stringify({feature:'monitor-job',phase:path,duration_ms:Date.now()-started,stations_processed:count,failures}))}
}};
