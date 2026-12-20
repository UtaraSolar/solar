import type {D1Database} from '@cloudflare/workers-types';
import {monitoringHealth,recordLearningStage,type NormalizedStation,type SystemRecord} from '../src/domain';
import {monitorRecord,type MonitorConfig} from './monitoring';
import {adaptivePlan,settings,isRecent,expireTemporary,type Policy} from './policy';
import {fleetDate,addDate,type FleetJob,type FleetResult} from './fleet-types';
const emptyLatest={generation_power_kw:null,consumption_power_kw:null,grid_import_power_kw:null,grid_export_power_kw:null,battery_soc_percent:null,battery_charge_power_kw:null,battery_discharge_power_kw:null,irradiance:null,provider_timestamp:''};
export async function importFleet(db:D1Database,stations:NormalizedStation[],now=Date.now(),run='direct',partial=false){
 const iso=new Date(now).toISOString(),config=await settings(db);
 for(let offset=0;offset<stations.length;offset+=25){const statements=[];
  for(const s of stations.slice(offset,offset+25)){
   if(!/^\d+$/.test(s.provider_station_id)||s.provider!=='deye'||!s.name||s.name.length>512)throw new Error('INVALID_BRIDGE_STATION');
   const id='deye:'+s.provider_station_id,active=isRecent(s.operating_since,config.recent_install_days,now)||now>Date.parse(config.go_live_at);
   statements.push(db.prepare("INSERT INTO stations(id,provider,provider_station_id,name,owner_name,contact_phone,address,latitude,longitude,timezone,installed_capacity_kwp,connection_status,first_seen_at,last_seen_at,created_at,updated_at,monitoring_enabled,provider_created_at,operating_since,discovery_run) VALUES(?,'deye',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(provider,provider_station_id) DO UPDATE SET name=excluded.name,connection_status=excluded.connection_status,last_seen_at=excluded.last_seen_at,updated_at=excluded.updated_at,discovery_run=excluded.discovery_run,source_status='present',source_missing_since=NULL").bind(id,s.provider_station_id,s.name,s.owner_name,s.contact_phone,s.address,s.latitude,s.longitude,s.timezone,s.installed_capacity_kwp,s.connection_status,iso,iso,iso,iso,active?1:0,s.provider_created_at??null,s.operating_since??null,run));
   statements.push(db.prepare("INSERT INTO monitoring_policies(station_id,mode,tier,reason,activated_at,next_poll_at,stable_since) VALUES(?,?,?,?,?,?,?) ON CONFLICT(station_id) DO NOTHING").bind(id,active?'active':'archived',active?'active':'daily',active?'new_discovery':'legacy',active?iso:null,active?iso:null,active?iso:null));
   const record:SystemRecord={station:s,devices:[],latest:emptyLatest,history:[],alerts:[],severity:'Attention',issue:null,duration:'—',confidence:0,checks:[],source_status:'present',source_missing_since:null,telemetry_status:'metadata_only'};
   statements.push(db.prepare('INSERT INTO station_records(station_id,record_json,updated_at) VALUES(?,?,?) ON CONFLICT(station_id) DO NOTHING').bind(id,JSON.stringify(record),iso));
  }await db.batch(statements);
 }
 // Absence is meaningful only after a complete, successfully paginated discovery.
 if(partial)return;
 await db.prepare("UPDATE stations SET source_status='missing',source_missing_since=COALESCE(source_missing_since,?) WHERE provider='deye' AND COALESCE(discovery_run,'')<>?").bind(iso,run).run();
 await db.prepare("INSERT INTO integration_cache(id,last_discovery_at) VALUES('deye',?) ON CONFLICT(id) DO UPDATE SET last_discovery_at=excluded.last_discovery_at").bind(iso).run();
}
export async function fleetPlan(db:D1Database,now=Date.now(),batchLimit=6,maintain=true):Promise<FleetJob[]>{
 const cap=Math.max(1,Math.min(6,Math.floor(batchLimit)));
 const iso=new Date(now).toISOString(),date=fleetDate(now);
 const usage=await db.prepare('SELECT rows_read,rows_written FROM d1_usage_totals WHERE day=?').bind(iso.slice(0,10)).first<{rows_read:number;rows_written:number}>();
 // Reserve substantial Free-plan headroom for other apps, maintenance and frontend reads.
 if(usage&&(usage.rows_read>=500000||usage.rows_written>=60000))return [];
 if(maintain)await fleetMaintenance(db,now);
 const active=await db.prepare("SELECT station_id,COALESCE(next_poll_at,?) due FROM monitoring_policies p JOIN stations s ON s.id=p.station_id WHERE p.tier='active' AND s.source_status='present' AND (next_poll_at IS NULL OR next_poll_at<=?) AND NOT EXISTS(SELECT 1 FROM fleet_jobs j WHERE j.station_id=p.station_id AND j.kind='active' AND j.status IN ('pending','leased')) ORDER BY next_poll_at LIMIT ?").bind(iso,iso,cap).all<{station_id:string;due:string}>();
 for(const row of active.results)await db.prepare("INSERT INTO fleet_jobs(id,kind,station_id,scan_date,status) VALUES(?,'active',?,?,'pending') ON CONFLICT(id) DO NOTHING").bind('active:'+row.station_id+':'+row.due,row.station_id,date).run();
 const dailySlots=await db.prepare("SELECT id FROM fleet_jobs WHERE status='pending' AND scan_date=? AND kind='daily' ORDER BY id LIMIT ?").bind(date,cap===1?(Math.floor(now/60000)%2):3).all<{id:string}>();
 const activeSlots=await db.prepare("SELECT id FROM fleet_jobs WHERE status='pending' AND scan_date=? AND kind IN ('active','alerts','discovery') ORDER BY CASE WHEN kind='discovery' THEN 0 ELSE 1 END,id LIMIT ?").bind(date,cap-dailySlots.results.length).all<{id:string}>();
 const jobs:FleetJob[]=[];
 for(const item of [...activeSlots.results,...dailySlots.results]){const lease=crypto.randomUUID();const row=await db.prepare("UPDATE fleet_jobs SET status='leased',lease_id=?,lease_until=? WHERE id=? AND status='pending' RETURNING *").bind(lease,now+300000,item.id).first<FleetJob>();if(!row)continue;
  const record=row.station_id?await db.prepare('SELECT record_json FROM station_records WHERE station_id=?').bind(row.station_id).first<{record_json:string}>():null;
  const cached=record?JSON.parse(record.record_json) as SystemRecord:null;
  const observed=row.station_id?await db.prepare('SELECT devices_at,daily_energy_at FROM station_observations WHERE station_id=?').bind(row.station_id).first<{devices_at:string|null;daily_energy_at:string|null}>():null;
  jobs.push({...row,provider_station_id:row.station_id?.replace(/^deye:/,'')??undefined,devices:observed?.devices_at&&now-Date.parse(observed.devices_at)<7*86400000?cached?.devices??[]:[],energy_from:observed?.daily_energy_at?addDate(date,-1):addDate(date,-30)});
 }
 await db.prepare("INSERT INTO bridge_state(id,heartbeat_at) VALUES('deye',?) ON CONFLICT(id) DO UPDATE SET heartbeat_at=excluded.heartbeat_at").bind(iso).run();
 return jobs;
}
export async function fleetMaintenance(db:D1Database,now=Date.now()){
 const iso=new Date(now).toISOString(),date=fleetDate(now),hour=new Date(now+8*3600000).getUTCHours();
 await expireTemporary(db,iso);
 await db.prepare("UPDATE monitoring_policies SET tier='daily',mode='archived',reason='recovered',promoted_until=NULL,next_poll_at=NULL WHERE reason='daily_anomaly' AND promoted_until<=? AND last_severity='Healthy' AND stable_since<=?").bind(iso,new Date(now-86400000).toISOString()).run();
 await db.prepare("UPDATE fleet_jobs SET status='pending',lease_id=NULL,lease_until=NULL WHERE status='leased' AND lease_until<?").bind(now).run();
 // Inventory changes are checked every six hours; no hourly full-fleet write churn.
 const discoveryId='discovery:'+new Date(Math.floor(now/(6*3600000))*6*3600000).toISOString().slice(0,13)+':page:1';
 await db.prepare("INSERT INTO fleet_jobs(id,kind,scan_date,status) VALUES(?,'discovery',?,'pending') ON CONFLICT(id) DO NOTHING").bind(discoveryId,date).run();
 await db.prepare("UPDATE station_latest SET health='Attention',stage='Data Gap',priority=2,record_json=json_set(record_json,'$.severity','Attention'),detail_json=json_set(detail_json,'$.severity','Attention') WHERE health='Healthy' AND provider_timestamp<?").bind(new Date(now-1800000).toISOString()).run();
 const existingScan=await db.prepare('SELECT scan_date FROM fleet_scans WHERE scan_date=?').bind(date).first();
 if(hour>=5&&!existingScan){
  await db.prepare("INSERT INTO fleet_scans(scan_date,started_at,total) SELECT ?,?,total FROM fleet_status WHERE id='fleet' ON CONFLICT(scan_date) DO NOTHING").bind(date,iso).run();
  await db.prepare("INSERT INTO fleet_jobs(id,kind,station_id,scan_date,status) SELECT 'daily:'||?||':'||id,'daily',id,?,'pending' FROM stations WHERE provider='deye' ON CONFLICT(id) DO NOTHING").bind(date,date).run();
 }
}
export async function ingestFleet(env:MonitorConfig,results:FleetResult[],now=Date.now()){
 const db=env.DB,iso=new Date(now).toISOString();let accepted=0;
 for(const result of results){
  const job=await db.prepare("SELECT * FROM fleet_jobs WHERE id=? AND lease_id=? AND status='leased' AND lease_until>=?").bind(result.id,result.lease_id,now).first<FleetJob>();
  if(!job)continue;if(job.kind!==result.kind||job.station_id!==result.station_id)throw new Error('BRIDGE_JOB_MISMATCH');
  if(result.error_code){await db.prepare("UPDATE fleet_jobs SET status='failed',finished_at=?,error_code=? WHERE id=?").bind(iso,/^[A-Z_]{1,80}$/.test(result.error_code)?result.error_code:'BRIDGE_PROVIDER_FAILED',job.id).run();if(job.station_id)await db.prepare("UPDATE monitoring_policies SET last_outcome='failed',next_poll_at=? WHERE station_id=?").bind(new Date(now+15*60000).toISOString(),job.station_id).run();continue}
  if(job.kind==='discovery'){
   if(!result.stations||result.stations.length>10)throw new Error('INVALID_BRIDGE_INVENTORY');const run=job.id.replace(/:page:\d+$/,'');
   if(env.COMPUTE){for(let offset=0;offset<result.stations.length;offset+=2){const response=await env.COMPUTE.fetch('https://monitor-compute/import',{method:'POST',body:JSON.stringify({stations:result.stations.slice(offset,offset+2),now,run,partial:true})});if(!response.ok)throw new Error('IMPORT_JOB_FAILED');await response.arrayBuffer()}if(!result.partial_inventory){const response=await env.COMPUTE.fetch('https://monitor-compute/import',{method:'POST',body:JSON.stringify({stations:[],now,run,partial:false})});if(!response.ok)throw new Error('IMPORT_FINALISE_FAILED');await response.arrayBuffer()}}else await importFleet(db,result.stations,now,run,result.partial_inventory===true);
   if(result.next_page){const current=Number(job.id.match(/:page:(\d+)$/)?.[1]??1);if(result.next_page!==current+1||result.next_page>1000)throw new Error('INVALID_DISCOVERY_CHECKPOINT');await db.prepare("INSERT INTO fleet_jobs(id,kind,scan_date,status) VALUES(?,'discovery',?,'pending') ON CONFLICT(id) DO NOTHING").bind(run+':page:'+result.next_page,job.scan_date).run()}
   else if(result.partial_inventory){await db.prepare('UPDATE fleet_jobs SET lease_until=? WHERE id=?').bind(now+300000,job.id).run();continue}
  }else{
   const stored=await db.prepare('SELECT record_json FROM station_records WHERE station_id=?').bind(job.station_id).first<{record_json:string}>();if(!stored)throw new Error('BRIDGE_STATION_MISSING');
   const record=JSON.parse(stored.record_json) as SystemRecord;record.history=[];
   const unchanged=job.kind==='active'&&JSON.stringify(record.latest)===JSON.stringify(result.latest)&&record.telemetry_complete===result.complete&&record.device_alert_state===result.alert_state&&now-Date.parse(record.latest.provider_timestamp)>=0&&now-Date.parse(record.latest.provider_timestamp)<900000;
   const policy=await db.prepare('SELECT * FROM monitoring_policies WHERE station_id=?').bind(job.station_id).first<Policy&{tier:string}>();if(!policy)throw new Error('BRIDGE_POLICY_MISSING');
   if(job.kind==='alerts'){if(!Array.isArray(result.alerts)||result.alerts.length>1000)throw new Error('INVALID_BRIDGE_ALERTS');record.alerts=result.alerts;await db.prepare('UPDATE monitoring_policies SET alerts_checked_at=? WHERE station_id=?').bind(iso,job.station_id).run()}
   else{
    if(!result.latest||!Array.isArray(result.devices)||result.devices.length>200||typeof result.complete!=='boolean'||!['online','offline','unknown'].includes(result.connection??''))throw new Error('INVALID_BRIDGE_TELEMETRY');
    for(const [key,value]of Object.entries(result.latest))if(key==='provider_timestamp'?typeof value!=='string':value!==null&&(typeof value!=='number'||!Number.isFinite(value)))throw new Error('INVALID_BRIDGE_METRIC');
    record.latest=result.latest;record.devices=result.devices;record.station.connection_status=result.connection!;record.telemetry_complete=result.complete;record.telemetry_status='latest';record.device_alert_state=result.alert_state;
    await db.prepare('INSERT INTO station_observations(station_id,devices_at) VALUES(?,?) ON CONFLICT(station_id) DO UPDATE SET devices_at=excluded.devices_at').bind(job.station_id,iso).run();
    if(job.kind==='daily'){
     if(!Array.isArray(result.energy)||result.energy.length>31)throw new Error('INVALID_BRIDGE_ENERGY');
     for(const e of result.energy){if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||e.date>job.scan_date||e.date<addDate(job.scan_date,-30))throw new Error('INVALID_BRIDGE_ENERGY_DATE');for(const value of [e.generation_value,e.consumption_value,e.charge_value,e.discharge_value])if(value!==null&&(!Number.isFinite(value)||value<0))throw new Error('INVALID_BRIDGE_ENERGY_VALUE')}
     if(env.COMPUTE){const response=await env.COMPUTE.fetch('https://monitor-compute/profile',{method:'POST',body:JSON.stringify({job,result,record,now})});if(!response.ok)throw new Error('PROFILE_JOB_FAILED');Object.assign(record,await response.json())}else await computeProfile(db,job,result,record,now);
    }
   }
   if(!unchanged){if(env.COMPUTE){const response=await env.COMPUTE.fetch('https://monitor-compute/evaluate',{method:'POST',body:JSON.stringify({id:job.station_id,record,now})});if(!response.ok)throw new Error('RULE_JOB_FAILED');Object.assign(record,await response.json())}else await monitorRecord(env,job.station_id!,record,now)}
   if(record.station.connection_status==='offline'&&record.severity!=='Critical')record.severity='Offline';
   record.severity=monitoringHealth(record,false,now);
   if(['Attention','Warning','Critical','Offline'].includes(record.severity)&&policy.tier==='daily'){await db.prepare("UPDATE monitoring_policies SET tier='active',mode='active',reason='daily_anomaly',activated_at=?,promoted_until=?,next_poll_at=?,stable_since=NULL WHERE station_id=?").bind(iso,new Date(now+7*86400000).toISOString(),iso,job.station_id).run();policy.activated_at=iso;policy.mode='active';policy.tier='active'}
   const plan=adaptivePlan(record.telemetry_complete===false?{...policy,stable_since:null}:policy,record.severity,record.station.data_days,now);
   record.monitoring={mode:policy.tier==='daily'?'daily':policy.mode==='temporary'?'temporary':'active',reason:policy.reason,interval_minutes:plan.interval_minutes,expires_at:policy.expires_at,next_poll_at:policy.tier==='daily'?null:plan.next_poll_at,last_outcome:record.telemetry_complete?'success':'incomplete',last_polled_at:iso};
   if(env.COMPUTE){const response=await env.COMPUTE.fetch('https://monitor-compute/finalise',{method:'POST',body:JSON.stringify({job,record,policy,now})});if(!response.ok)throw new Error('FINALISE_JOB_FAILED');await response.arrayBuffer()}else await finaliseRecord(db,job,record,policy,now);
  }
  await db.prepare("UPDATE fleet_jobs SET status='checked',finished_at=? WHERE id=?").bind(iso,job.id).run();accepted++;
 }
 const date=fleetDate(now),finishing=[db.prepare("UPDATE fleet_scans SET finished_at=? WHERE scan_date=? AND EXISTS(SELECT 1 FROM fleet_daily_status WHERE scan_date=? AND pending=0)").bind(iso,date,date)];
 if(accepted)finishing.push(db.prepare("INSERT INTO bridge_state(id,last_success_at,last_error) VALUES('deye',?,?) ON CONFLICT(id) DO UPDATE SET last_success_at=excluded.last_success_at,last_error=excluded.last_error").bind(iso,results.some(r=>r.error_code)?'PARTIAL_BRIDGE_SCAN':null),db.prepare("UPDATE integration_cache SET last_error=NULL,last_monitor_at=? WHERE id='deye' AND (last_error IS NOT NULL OR last_monitor_at<?)").bind(iso,new Date(now-1800000).toISOString()));
 await db.batch(finishing);
 return {accepted};
}
export async function fleetSummary(db:D1Database,now=Date.now()){
 const date=fleetDate(now),scan=await db.prepare('SELECT * FROM fleet_scans WHERE scan_date=?').bind(date).first();
 const counts=await db.prepare('SELECT * FROM fleet_daily_status WHERE scan_date=?').bind(date).first()??{Healthy:0,Attention:0,Warning:0,Critical:0,Offline:0,data_unavailable:0,checked:0,failed:0,pending:0};
 const tiers=await db.prepare("SELECT * FROM fleet_status WHERE id='fleet'").first();
 const bridge=await db.prepare("SELECT heartbeat_at,last_success_at,last_error FROM bridge_state WHERE id='deye'").first();
 const learning=await db.prepare("SELECT n FROM fleet_learning_counts WHERE stage='Learning'").first<{n:number}>();
 const discovered=await db.prepare('SELECT n FROM fleet_new_counts WHERE scan_date=?').bind(date).first<{n:number}>();
 const firstHealthy=await db.prepare("SELECT provider_timestamp FROM station_latest WHERE health='Healthy' ORDER BY provider_timestamp LIMIT 1").first<{provider_timestamp:string|null}>();
 const valid=firstHealthy?.provider_timestamp?Date.parse(firstHealthy.provider_timestamp)+1800000:null;
 return {date,timezone:'Asia/Kuala_Lumpur',scan,...counts,health_valid_until:valid&&Number.isFinite(valid)?new Date(valid).toISOString():null,tiers:{...tiers,Learning:learning?.n??0,new_today:discovered?.n??0},bridge};
}





export async function computeProfile(db:D1Database,job:FleetJob,result:FleetResult,record:SystemRecord,now=Date.now()){
 const iso=new Date(now).toISOString();if(!result.energy||result.energy.length>32)throw new Error('INVALID_ENERGY_WINDOW');
     // Initial 30-day provider history is kept as one bounded baseline window, not 30 bootstrap writes per station.
     const cached=await db.prepare('SELECT baseline_json FROM station_baselines WHERE station_id=?').bind(job.station_id).first<{baseline_json:string}>();
     const window=new Map<string,number>();
     if(cached){const data=JSON.parse(cached.baseline_json) as {window?:{date:string;value:number}[]};for(const e of data.window??[])if(e.date>=addDate(job.scan_date,-30)&&e.date<job.scan_date)window.set(e.date,e.value)}
     for(const e of result.energy)if(e.generation_value!==null&&e.date<job.scan_date)window.set(e.date,e.generation_value);
     const recent=result.energy.filter(e=>e.date>=addDate(job.scan_date,-1));
     for(const e of recent)await db.prepare('INSERT INTO provider_daily_energy(station_id,date,generation_value,consumption_value,charge_value,discharge_value,complete,received_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(station_id,date) DO UPDATE SET generation_value=excluded.generation_value,consumption_value=excluded.consumption_value,charge_value=excluded.charge_value,discharge_value=excluded.discharge_value,complete=excluded.complete,received_at=excluded.received_at').bind(job.station_id,e.date,e.generation_value,e.consumption_value,e.charge_value,e.discharge_value,e.date<job.scan_date?1:0,iso).run();
     const values=[...window].filter(([d])=>d<addDate(job.scan_date,-1)).map(([,v])=>v).sort((a,b)=>a-b),baseline=values.length>=7?values[Math.floor(values.length/2)]:null;
     const yesterday=result.energy.find(e=>e.date===addDate(job.scan_date,-1))?.generation_value??null;
     record.daily_energy={scan_date:job.scan_date,checked_at:iso,yesterday_value:yesterday,today_value:result.energy.find(e=>e.date===job.scan_date)?.generation_value??null,baseline_value:baseline,baseline_days:values.length,drop_percent:baseline&&yesterday!==null?Math.round((1-yesterday/baseline)*100):null,available:yesterday!==null};
     await db.prepare('UPDATE station_observations SET daily_energy_at=? WHERE station_id=?').bind(iso,job.station_id).run();
     await db.prepare('INSERT INTO station_baselines(station_id,baseline_json,updated_at) VALUES(?,?,?) ON CONFLICT(station_id) DO UPDATE SET baseline_json=excluded.baseline_json,updated_at=excluded.updated_at').bind(job.station_id,JSON.stringify({...record.daily_energy,window:[...window].map(([date,value])=>({date,value}))}),iso).run();
     const profile=await db.prepare('SELECT AVG(generation_power_kw) average_pv_kw,AVG(consumption_power_kw) average_load_kw,SUM(samples) samples,COUNT(*) days FROM station_daily WHERE station_id=? AND date>=?').bind(job.station_id,addDate(job.scan_date,-30)).first<{average_pv_kw:number|null;average_load_kw:number|null;samples:number|null;days:number}>();
     const days=profile?.days??0,samples=profile?.samples??0;
     const confidence=Math.min(100,Math.round(Math.min(days/30,1)*50+Math.min(samples/Math.max(1,days*24),1)*50));
     record.profile={days:profile?.days??0,samples:profile?.samples??0,confidence,average_pv_kw:profile?.average_pv_kw??null,average_load_kw:profile?.average_load_kw??null,updated_at:iso};
     await db.prepare('INSERT INTO station_profiles(station_id,profile_json,confidence,updated_at) VALUES(?,?,?,?) ON CONFLICT(station_id) DO UPDATE SET profile_json=excluded.profile_json,confidence=excluded.confidence,updated_at=excluded.updated_at').bind(job.station_id,JSON.stringify(record.profile),confidence,iso).run();
 return record;
}

export async function finaliseRecord(db:D1Database,job:FleetJob,record:SystemRecord,policy:Policy,now=Date.now()){
 const iso=new Date(now).toISOString(),plan=adaptivePlan(record.telemetry_complete===false?{...policy,stable_since:null}:policy,record.severity,record.station.data_days,now);
   await db.batch([
     db.prepare('UPDATE station_records SET record_json=?,updated_at=? WHERE station_id=?').bind(JSON.stringify(record),iso,job.station_id),
    db.prepare('UPDATE monitoring_policies SET interval_minutes=?,next_poll_at=?,stable_since=?,last_outcome=?,last_polled_at=?,last_severity=?,daily_checked_at=CASE WHEN ? THEN ? ELSE daily_checked_at END WHERE station_id=?').bind(plan.interval_minutes,policy.tier==='daily'?null:plan.next_poll_at,plan.stable_since,record.telemetry_complete?'success':'incomplete',iso,record.severity,job.kind==='daily'?1:0,iso,job.station_id),
    ]);
    await db.prepare('UPDATE station_latest SET stage=? WHERE station_id=? AND stage<>?').bind(recordLearningStage(record,now),job.station_id,recordLearningStage(record,now)).run();
   if(['Warning','Critical','Offline'].includes(record.severity)&&job.kind!=='alerts'&&(!policy.alerts_checked_at||now-Date.parse(policy.alerts_checked_at)>=1800000))await db.prepare("INSERT INTO fleet_jobs(id,kind,station_id,scan_date,status) VALUES(?,'alerts',?,?,'pending') ON CONFLICT(id) DO NOTHING").bind('alerts:'+job.station_id+':'+iso.slice(0,16),job.station_id,fleetDate(now)).run();
   const age=now-Date.parse(record.latest.provider_timestamp),available=record.telemetry_complete&&age>=-300000&&age<=1800000&&[record.latest.generation_power_kw,record.latest.consumption_power_kw,record.latest.battery_soc_percent].some(v=>v!==null)&&(!record.daily_energy||record.daily_energy.available);
   await db.prepare('UPDATE fleet_jobs SET result_health=?,result_available=? WHERE id=?').bind(record.severity,available?1:0,job.id).run();
}

