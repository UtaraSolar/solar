import {computeProfile,importFleet,finaliseRecord} from './fleet';
import type {Policy} from './policy';
import {accessToken,type AuthConfig} from './deye-auth';
import {reserveDeyeRequest} from './budget';
import {DeyeProvider} from './providers/DeyeProvider';
import {addDate} from './fleet-types';
import type {NormalizedStation} from '../src/domain';
import {monitorRecord,type MonitorConfig} from './monitoring';
import {meteredDb} from './d1-meter';
import type {SystemRecord} from '../src/domain';
import type {FleetJob,FleetResult} from './fleet-types';
export default {async fetch(request:Request,env:MonitorConfig&AuthConfig&{DEYE_POWER_UNIT?:string}){
 const phase=new URL(request.url).pathname;if(request.method!=='POST'||!['/evaluate','/profile','/energy','/import','/finalise'].includes(phase))return new Response('Not found',{status:404});
 const meter=meteredDb(env.DB,'job:compute'+phase,true),started=Date.now();let failures=0,count=1;
 try{const body=await request.text();if(body.length>100000)return new Response('Too large',{status:413});
 if(phase==='/import'){const data=JSON.parse(body) as {stations:NormalizedStation[];now:number;run:string;partial:boolean};if(!Array.isArray(data.stations)||data.stations.length>2)throw new Error('INVALID_IMPORT_BATCH');count=data.stations.length;await importFleet(meter.db,data.stations,data.now,data.run,data.partial);return Response.json({accepted:data.stations.length})}
 if(phase==='/energy'){const job=JSON.parse(body) as FleetJob;if(!/^\d+$/.test(job.provider_station_id??''))throw new Error('INVALID_STATION');const scoped={...env,DB:meter.db};const provider=new DeyeProvider({baseUrl:env.DEYE_API_BASE_URL,accessToken:await accessToken(scoped,()=>reserveDeyeRequest(meter.db)),maxAttempts:1},fetch,undefined,undefined,()=>reserveDeyeRequest(meter.db));return Response.json(await provider.getDailyEnergy(job.provider_station_id!,job.energy_from??addDate(job.scan_date,-1),job.scan_date))}
 const data=JSON.parse(body) as {id:string;record:SystemRecord;job:FleetJob;result:FleetResult;policy:Policy;now:number};
 if(!data.record?.station||(data.record.history?.length??0)>0)throw new Error('INVALID_COMPUTE_RECORD');
 if(phase==='/finalise'){await finaliseRecord(meter.db,data.job,data.record,data.policy,data.now);return Response.json({accepted:1})}
 return Response.json(phase==='/profile'?await computeProfile(meter.db,data.job,data.result,data.record,data.now):await monitorRecord({...env,DB:meter.db},data.id,data.record,data.now));
 }catch{failures=1;return Response.json({error:'MONITOR_COMPUTE_FAILED'},{status:503})}
 finally{await meter.flush().catch(()=>{});console.log(JSON.stringify({feature:'monitor-job',phase,duration_ms:Date.now()-started,stations_processed:count,failures}))}
}};
