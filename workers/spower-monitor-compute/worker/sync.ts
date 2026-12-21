import {listLatest} from './reads';
import {accessToken,type AuthConfig} from './deye-auth';
import type {D1Database} from '@cloudflare/workers-types';
import type {SystemRecord,NormalizedDevice} from '../src/domain';
import {DeyeProvider,ProviderError,aggregateDevices} from './providers/DeyeProvider';
import {reserveDeyeRequest} from './budget';
import {monitorRecord,type MonitorConfig} from './monitoring';
import {adaptivePlan,settings,initializePilots,expireTemporary,isRecent,setRecentWindow,type Policy} from './policy';
import {recordLearningStage} from '../src/domain';
export interface Config extends AuthConfig,MonitorConfig {MONITOR_PILOT_IDS?:string;DB:D1Database;DEYE_API_BASE_URL:string;DEYE_ACCESS_TOKEN?:string;DEYE_POWER_UNIT?:string}
type StationRow=Record<string,unknown>&Policy&{id:string;provider_station_id:string;record_json:string|null};
const inverterTypes=new Set(['INVERTER','MICRO_INVERTER','MICRO_STORAGE_IN_ONE','PCS']);
async function dueStations(db:D1Database,scheduled:boolean,iso:string){return (await db.prepare("SELECT s.*,p.*,r.record_json FROM monitoring_policies p JOIN stations s ON s.id=p.station_id LEFT JOIN station_records r ON r.station_id=s.id WHERE s.provider='deye' AND s.source_status='present' AND p.mode<>'archived' AND (p.expires_at IS NULL OR p.expires_at>?) "+(scheduled?"AND (p.next_poll_at IS NULL OR p.next_poll_at<=?) ":'')+"ORDER BY COALESCE(p.next_poll_at,'') LIMIT 20").bind(iso,...(scheduled?[iso]:[])).all<StationRow>()).results}
export async function sync(env:Config,scheduled=false){
 const now=Date.now(),iso=new Date(now).toISOString();
 await expireTemporary(env.DB,iso);
 await initializePilots(env.DB,(env.MONITOR_PILOT_IDS??'').split(',').filter(s=>/^\d+$/.test(s)),now);
 const config=await settings(env.DB);
 const cache=await env.DB.prepare("SELECT last_discovery_at,last_monitor_at,last_error FROM integration_cache WHERE id='deye'").first<{last_discovery_at:string|null;last_monitor_at:string|null;last_error:string|null}>();
 if(scheduled&&cache?.last_error&&cache.last_monitor_at&&now-Date.parse(cache.last_monitor_at)<300000)return {status:'idle',processed:0};
 const discoveryDue=!cache?.last_discovery_at||now-Date.parse(cache.last_discovery_at)>=3600000;
 if(!scheduled&&cache?.last_monitor_at&&now-Date.parse(cache.last_monitor_at)<(cache.last_error?300000:60000))return {status:'cached'};
 if(!discoveryDue&&!(await dueStations(env.DB,scheduled,iso)).length)return {status:'idle',processed:0};
 const run=crypto.randomUUID();
 const lock=await env.DB.prepare("INSERT INTO sync_lock(id,locked_until,owner) VALUES('deye',?,?) ON CONFLICT(id) DO UPDATE SET locked_until=excluded.locked_until,owner=excluded.owner WHERE sync_lock.locked_until<? RETURNING id").bind(now+600000,run,now).first();
 if(!lock)return {status:'busy'};
 let calls=0,processed=0,failed=0;
 await env.DB.prepare("INSERT INTO sync_runs(id,provider,job_type,started_at,status,stations_processed,api_calls) VALUES(?,'deye',?,?,'running',0,0)").bind(run,scheduled?'adaptive':'manual',iso).run();
 try{
  const provider=new DeyeProvider({baseUrl:env.DEYE_API_BASE_URL,accessToken:await accessToken(env,()=>reserveDeyeRequest(env.DB)),refreshAccessToken:async()=>{await env.DB.prepare("DELETE FROM provider_token_cache WHERE provider='deye'").run();return accessToken({...env,DEYE_ACCESS_TOKEN:undefined},()=>reserveDeyeRequest(env.DB))},powerUnit:env.DEYE_POWER_UNIT==='W'?'W':env.DEYE_POWER_UNIT==='kW'?'kW':undefined},fetch,undefined,async(status,latency,path)=>{calls++;await env.DB.prepare('INSERT INTO api_usage(id,provider,requested_at,status_code,latency_ms,endpoint) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),'deye',new Date().toISOString(),status,latency,path).run()},()=>reserveDeyeRequest(env.DB));
  if(discoveryDue){
   const inventory=await provider.listStations();
   const statements=inventory.map(s=>env.DB.prepare("INSERT INTO stations(id,provider,provider_station_id,name,owner_name,contact_phone,address,latitude,longitude,timezone,installed_capacity_kwp,connection_status,first_seen_at,last_seen_at,created_at,updated_at,monitoring_enabled,provider_created_at,operating_since) VALUES(?,'deye',?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?,?) ON CONFLICT(provider,provider_station_id) DO UPDATE SET name=excluded.name,owner_name=excluded.owner_name,contact_phone=excluded.contact_phone,address=excluded.address,latitude=excluded.latitude,longitude=excluded.longitude,timezone=excluded.timezone,installed_capacity_kwp=excluded.installed_capacity_kwp,connection_status=excluded.connection_status,last_seen_at=excluded.last_seen_at,updated_at=excluded.updated_at,provider_created_at=excluded.provider_created_at,operating_since=excluded.operating_since,source_status='present',source_missing_since=NULL").bind('deye:'+s.provider_station_id,s.provider_station_id,s.name,s.owner_name,s.contact_phone,s.address,s.latitude,s.longitude,s.timezone,s.installed_capacity_kwp,s.connection_status,iso,iso,iso,iso,s.provider_created_at??null,s.operating_since??null));
   for(let i=0;i<statements.length;i+=50)await env.DB.batch(statements.slice(i,i+50));
   // Only records absent from the original indexed inventory qualify as newly discovered.
   const newRows=await env.DB.prepare("SELECT s.id,s.first_seen_at,s.operating_since FROM stations s LEFT JOIN monitoring_policies p ON p.station_id=s.id WHERE s.provider='deye' AND p.station_id IS NULL").all<{id:string;first_seen_at:string;operating_since:string|null}>();
   for(const s of newRows.results){const recent=isRecent(s.operating_since,config.recent_install_days,now),active=Date.parse(s.first_seen_at)>Date.parse(config.go_live_at)||recent;await env.DB.batch([
    env.DB.prepare("INSERT INTO monitoring_policies(station_id,mode,reason,activated_at,next_poll_at,stable_since) VALUES(?,?,?,?,?,?)").bind(s.id,active?'active':'archived',recent?'recent_window':active?'new_discovery':'legacy',active?iso:null,active?iso:null,active?iso:null),
    env.DB.prepare('UPDATE stations SET monitoring_enabled=? WHERE id=?').bind(active?1:0,s.id)
   ])}
   if(config.recent_install_days)await setRecentWindow(env.DB,config.recent_install_days,'scheduled-policy',false);
   await env.DB.prepare("UPDATE stations SET source_status='missing',source_missing_since=COALESCE(source_missing_since,?) WHERE provider='deye' AND last_seen_at<>?").bind(iso,iso).run();
   await env.DB.prepare("INSERT INTO integration_cache(id,last_discovery_at) VALUES('deye',?) ON CONFLICT(id) DO UPDATE SET last_discovery_at=excluded.last_discovery_at").bind(iso).run();
   const records=inventory.map(station=>{const record:SystemRecord={station,devices:[],latest:{generation_power_kw:null,consumption_power_kw:null,grid_import_power_kw:null,grid_export_power_kw:null,battery_soc_percent:null,battery_charge_power_kw:null,battery_discharge_power_kw:null,irradiance:null,provider_timestamp:''},history:[],alerts:[],severity:'Healthy',issue:null,duration:'—',confidence:0,checks:[],source_status:'present',source_missing_since:null,telemetry_status:'metadata_only'};return env.DB.prepare('INSERT INTO station_records(station_id,record_json,updated_at) VALUES(?,?,?) ON CONFLICT(station_id) DO NOTHING').bind('deye:'+station.provider_station_id,JSON.stringify(record),new Date(0).toISOString())});
   for(let i=0;i<records.length;i+=50)await env.DB.batch(records.slice(i,i+50));
  }
  const selected=await dueStations(env.DB,scheduled,iso);
  const pending:{row:StationRow;old:SystemRecord|null;devices:NormalizedDevice[]}[]=[];
  for(const row of selected){
   await env.DB.prepare("UPDATE sync_lock SET locked_until=? WHERE id='deye' AND owner=?").bind(Date.now()+600000,run).run();
   try{const old:SystemRecord|null=row.record_json?JSON.parse(row.record_json):null;
    const deviceCache=await env.DB.prepare('SELECT devices_at FROM station_observations WHERE station_id=?').bind(row.id).first<{devices_at:string|null}>();
    const refresh=!deviceCache?.devices_at||now-Date.parse(deviceCache.devices_at)>=3600000;
    const devices=refresh?await provider.listStationDevices(row.provider_station_id):old?.devices??[];
    if(refresh){await env.DB.prepare('INSERT INTO station_observations(station_id,devices_at) VALUES(?,?) ON CONFLICT(station_id) DO UPDATE SET devices_at=excluded.devices_at').bind(row.id,iso).run();for(const d of devices)await env.DB.prepare("INSERT INTO devices(id,station_id,provider,provider_device_id,device_sn,device_type,product_id,device_state,last_seen_at,created_at,updated_at) VALUES(?,?,'deye',?,?,?,?,?,?,?,?) ON CONFLICT(provider,device_sn) DO UPDATE SET station_id=excluded.station_id,device_state=excluded.device_state,last_seen_at=excluded.last_seen_at,updated_at=excluded.updated_at").bind('deye:'+d.device_sn,row.id,d.provider_device_id,d.device_sn,d.device_type,d.product_id,d.device_state,iso,iso,iso).run()}
    pending.push({row,old,devices});
   }catch(error){failed++;await backoff(env.DB,row.id,iso);if(error instanceof ProviderError&&error.message==='DEYE_CALL_BUDGET_REACHED')break}
  }
  const requested=pending.flatMap(p=>p.devices.filter(d=>inverterTypes.has(d.device_type)));
  // No station/latest fallback on normal polling: one read per batch of up to ten devices.
  const readings=await provider.getDeviceLatest(requested);
  for(const {row,old,devices} of pending){
   try{
    const aggregate=aggregateDevices(devices.filter(d=>inverterTypes.has(d.device_type)).map(d=>d.device_sn),readings);
    const alerts=old?.alerts??[];
    const record:SystemRecord={station:{provider:'deye',provider_station_id:row.provider_station_id,name:String(row.name),owner_name:row.owner_name as string|null,contact_phone:row.contact_phone as string|null,address:row.address as string|null,latitude:row.latitude as number|null,longitude:row.longitude as number|null,timezone:String(row.timezone),installed_capacity_kwp:Number(row.installed_capacity_kwp),connection_status:aggregate.connection,data_days:old?.station.data_days??0},devices:devices.map(d=>({...d,device_state:readings.find(r=>r.device_sn===d.device_sn)?.state===3?'offline':readings.some(r=>r.device_sn===d.device_sn)?'online':d.device_state})),latest:aggregate.latest,history:[],alerts,severity:'Healthy',issue:null,duration:'—',confidence:0,checks:[],source_status:'present',source_missing_since:null,telemetry_status:'latest',device_alert_state:aggregate.alert,telemetry_complete:aggregate.complete};
    // Deterministic findings precede provider inspection and AI admission.
    await monitorRecord({...env,AI_ENABLED:'false'},row.id,record,now);
    if(['Warning','Critical'].includes(record.severity)){
      if(!row.alerts_checked_at||now-Date.parse(row.alerts_checked_at)>=1800000){record.alerts=await provider.getStationAlerts(row.provider_station_id,new Date(now-86400000),new Date(now));await env.DB.prepare('UPDATE monitoring_policies SET alerts_checked_at=? WHERE station_id=?').bind(iso,row.id).run()}
      await monitorRecord(env,row.id,record,now);
    }
    const plan=adaptivePlan(aggregate.complete?row:{...row,stable_since:null},record.station.connection_status==='offline'?'Warning':record.severity,aggregate.complete?record.station.data_days:0,now);
    await env.DB.batch([
     env.DB.prepare('INSERT INTO station_records(station_id,record_json,updated_at) VALUES(?,?,?) ON CONFLICT(station_id) DO UPDATE SET record_json=excluded.record_json,updated_at=excluded.updated_at').bind(row.id,JSON.stringify(record),iso),
     env.DB.prepare('UPDATE monitoring_policies SET interval_minutes=?,stable_since=?,boost_until=?,next_poll_at=?,last_outcome=?,last_polled_at=?,last_severity=? WHERE station_id=?').bind(plan.interval_minutes,plan.stable_since,plan.boost_until,plan.next_poll_at,aggregate.complete?'success':'incomplete',iso,record.severity,row.id),
     env.DB.prepare('UPDATE stations SET learning_stage=? WHERE id=?').bind(recordLearningStage(record,now),row.id),
     env.DB.prepare('INSERT INTO station_latest(station_id,generation_power_kw,consumption_power_kw,battery_soc_percent,provider_timestamp,received_at) VALUES(?,?,?,?,?,?) ON CONFLICT(station_id) DO UPDATE SET generation_power_kw=excluded.generation_power_kw,consumption_power_kw=excluded.consumption_power_kw,battery_soc_percent=excluded.battery_soc_percent,provider_timestamp=excluded.provider_timestamp,received_at=excluded.received_at,purchase_power_kw=NULL,export_power_kw=NULL,battery_charge_power_kw=NULL,battery_discharge_power_kw=NULL').bind(row.id,record.latest.generation_power_kw,record.latest.consumption_power_kw,record.latest.battery_soc_percent,record.latest.provider_timestamp||null,iso)
    ]);
    for(const a of record.alerts)await env.DB.prepare('INSERT INTO provider_alerts(id,station_id,provider_alert_id,alert_code,title,severity,started_at,status) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(station_id,provider_alert_id) DO UPDATE SET title=excluded.title,severity=excluded.severity,status=excluded.status').bind('deye:'+row.provider_station_id+':'+a.provider_alert_id,row.id,a.provider_alert_id,a.alert_code,a.title,a.severity,a.started_at||null,a.status).run();
    processed++;
   }catch(error){failed++;await backoff(env.DB,row.id,iso);if(error instanceof ProviderError&&error.message==='DEYE_CALL_BUDGET_REACHED')break}
  }
  await env.DB.prepare("UPDATE integration_cache SET last_monitor_at=?,last_error=? WHERE id='deye'").bind(iso,failed?'PARTIAL_SYNC_FAILURE':null).run();
  await env.DB.prepare('UPDATE sync_runs SET finished_at=?,status=?,stations_processed=?,api_calls=? WHERE id=?').bind(new Date().toISOString(),failed?'partial':'success',processed,calls,run).run();
  return {status:failed?'partial':'success',processed,failed};
 }catch(error){const code=error instanceof ProviderError?error.message:'SYNC_FAILED';await env.DB.prepare("UPDATE integration_cache SET last_monitor_at=?,last_error=? WHERE id='deye'").bind(iso,code).run();await env.DB.prepare("UPDATE monitoring_policies SET next_poll_at=?,last_outcome='failed',stable_since=NULL WHERE mode<>'archived'").bind(new Date(now+300000).toISOString()).run();await env.DB.prepare("UPDATE sync_runs SET finished_at=?,status='failed',error_message=?,api_calls=? WHERE id=?").bind(new Date().toISOString(),code,calls,run).run();throw new ProviderError(code)}finally{await env.DB.prepare("DELETE FROM sync_lock WHERE id='deye' AND owner=?").bind(run).run()}
}
async function backoff(db:D1Database,id:string,iso:string){await db.prepare("UPDATE monitoring_policies SET last_outcome='failed',stable_since=NULL,interval_minutes=5,next_poll_at=? WHERE station_id=?").bind(new Date(Date.parse(iso)+300000).toISOString(),id).run()}
export async function readSystems(db:D1Database){return (await listLatest(db)).systems}
