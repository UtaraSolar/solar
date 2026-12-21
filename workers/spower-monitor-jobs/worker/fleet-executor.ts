import {DeyeProvider,ProviderError,aggregateDevices} from './providers/DeyeProvider';
import type {FleetJob,FleetResult} from './fleet-types';
import {addDate} from './fleet-types';
const types=new Set(['INVERTER','MICRO_INVERTER','MICRO_STORAGE_IN_ONE','PCS']);
export async function executeFleetJobs(provider:DeyeProvider,jobs:FleetJob[]):Promise<FleetResult[]>{
 if(jobs.length>6)throw new Error('EXECUTOR_BATCH_TOO_LARGE');
 const results:FleetResult[]=jobs.map(j=>({id:j.id,lease_id:j.lease_id,kind:j.kind,station_id:j.station_id}));
 const fail=(r:FleetResult,e:unknown)=>{r.error_code=e instanceof ProviderError?e.message:'BRIDGE_PROVIDER_FAILED'};
 const telemetry=jobs.filter(j=>j.kind==='daily'||j.kind==='active');
 const devices=new Map(telemetry.map(j=>[j.provider_station_id!,j.devices]));
 const missing=telemetry.filter(j=>!j.devices.length);
 for(let i=0;i<missing.length;i+=10){try{const mapped=await provider.getStationDevicesBatch(missing.slice(i,i+10).map(j=>j.provider_station_id!));for(const [id,value]of mapped)devices.set(id,value)}catch(e){for(const job of missing.slice(i,i+10))fail(results[jobs.indexOf(job)],e)}}
 let readings:Awaited<ReturnType<DeyeProvider['getDeviceLatest']>>=[];
 try{readings=await provider.getDeviceLatest(telemetry.filter(j=>!results[jobs.indexOf(j)].error_code).flatMap(j=>(devices.get(j.provider_station_id!)??[]).filter(d=>types.has(d.device_type))))}catch(e){for(const job of telemetry)fail(results[jobs.indexOf(job)],e)}
 for(let i=0;i<jobs.length;i++){const job=jobs[i],result=results[i];if(result.error_code)continue;
  try{
   if(job.kind==='discovery'){const page=Number(job.id.match(/:page:(\d+)$/)?.[1]??1);const data=await provider.listStationsPage(page);result.stations=data.stations;result.partial_inventory=data.hasMore;result.next_page=data.hasMore?page+1:undefined;continue}
   if(job.kind==='alerts'){result.alerts=await provider.getStationAlerts(job.provider_station_id!,new Date(Date.now()-86400000),new Date());continue}
   result.devices=devices.get(job.provider_station_id!)??[];
   const aggregate=aggregateDevices(result.devices.filter(d=>types.has(d.device_type)).map(d=>d.device_sn),readings);
   Object.assign(result,{latest:aggregate.latest,complete:aggregate.complete,connection:aggregate.connection,alert_state:aggregate.alert});
   if(job.kind==='daily')result.energy=await provider.getDailyEnergy(job.provider_station_id!,job.energy_from??addDate(job.scan_date,-1),job.scan_date);
  }catch(e){fail(result,e)}
 }
 return results;
}

