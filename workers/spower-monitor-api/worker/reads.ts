import type {D1Database} from '@cloudflare/workers-types';
import {monitoringHealth,type SystemRecord,HEALTH_STATUSES,LEARNING_STAGES} from '../src/domain';
export interface ListOptions {page?:number;query?:string;health?:string;tier?:string;stage?:string;battery?:string;sort?:string;id?:string;days?:number;dashboard?:boolean}
export async function listLatest(db:D1Database,options:ListOptions={}){
 const integration=await db.prepare("SELECT last_error FROM integration_cache WHERE id='deye'").first<{last_error:string|null}>();
 const providerFailed=!!integration?.last_error&&integration.last_error!=='PARTIAL_SYNC_FAILURE';
 if(options.id){
  if(!/^deye:\d+$/.test(options.id))throw new Error('INVALID_STATION');
  const row=await db.prepare('SELECT detail_json FROM station_latest WHERE station_id=?').bind(options.id).first<{detail_json:string}>();
  if(!row)return {systems:[],total:0,page:0};
  const record=JSON.parse(row.detail_json) as SystemRecord;
  const days=[1,7,30].includes(options.days??1)?options.days??1:1;
  const from=new Date(Date.now()-days*86400000).toISOString();
  const table=days===1?'station_hourly':'station_daily',key=days===1?'hour':'date';
  const points=await db.prepare(`SELECT ${key} AS timestamp,generation_power_kw,consumption_power_kw,grid_import_power_kw,grid_export_power_kw,battery_soc_percent,battery_charge_power_kw,battery_discharge_power_kw FROM ${table} WHERE station_id=? AND ${key}>=? ORDER BY ${key} LIMIT ?`).bind(options.id,days===1?from:from.slice(0,10),days===1?25:31).all<Record<string,unknown>>();
  record.history=points.results.map(p=>({...p,provider_timestamp:p.timestamp,irradiance:null})) as SystemRecord['history'];
  const profile=await db.prepare('SELECT profile_json FROM station_profiles WHERE station_id=?').bind(options.id).first<{profile_json:string}>();
  if(profile)record.profile=JSON.parse(profile.profile_json);
  record.severity=monitoringHealth(record,providerFailed);
  return {systems:[record],total:1,page:0,aggregation:days===1?'hourly':'daily'};
 }
 const page=Number.isFinite(options.page)?Math.min(1000,Math.max(0,Math.trunc(options.page??0))):0,conditions:string[]=[],values:(string|number)[]=[];
 if(options.query){conditions.push('name LIKE ?');values.push('%'+options.query.slice(0,100)+'%')}
 if(HEALTH_STATUSES.includes(options.health as never)){conditions.push('health=?');values.push(options.health!)}
 if(['daily','active','temporary'].includes(options.tier??'')){conditions.push('tier=?');values.push(options.tier==='temporary'?'active':options.tier!)}
 if(LEARNING_STAGES.includes(options.stage as never)){conditions.push('stage=?');values.push(options.stage!)}
 if(['With Battery','Without Battery'].includes(options.battery??'')){conditions.push('has_battery=?');values.push(options.battery==='With Battery'?1:0)}
 if(options.dashboard){conditions.push("tier='active' AND health<>'Healthy'")}
 const where=conditions.length?' WHERE '+conditions.join(' AND '):'';
 const order=options.sort==='Name'?'name COLLATE NOCASE,station_id':options.sort==='Last Update'?'provider_timestamp DESC,station_id':options.sort==='Generation'?'generation_power_kw DESC,station_id':options.sort==='Battery SOC'?'battery_soc_percent DESC,station_id':'priority,station_id';
 const rows=await db.prepare('SELECT record_json FROM station_latest'+where+' ORDER BY '+order+' LIMIT 10 OFFSET ?').bind(...values,page*10).all<{record_json:string}>();
 const total=where?await db.prepare('SELECT COUNT(*) total FROM station_latest'+where).bind(...values).first<{total:number}>():await db.prepare("SELECT total FROM fleet_status WHERE id='fleet'").first<{total:number}>();
 return {systems:rows.results.map(r=>{const s=JSON.parse(r.record_json) as SystemRecord;return {...s,severity:monitoringHealth(s,providerFailed)}}),total:total?.total??0,page,page_size:10};
}
export function listOptions(url:URL):ListOptions {const p=url.searchParams;return {page:Number(p.get('page')??0),query:p.get('q')??undefined,health:p.get('health')??undefined,tier:p.get('tier')??undefined,stage:p.get('stage')??undefined,battery:p.get('battery')??undefined,sort:p.get('sort')??undefined,id:p.get('id')??undefined,days:Number(p.get('days')??1),dashboard:p.get('view')==='dashboard'}}
export async function d1Usage(db:D1Database){
 const day=new Date().toISOString().slice(0,10);
 const rows=await db.prepare('SELECT feature,query_key,SUM(rows_read) rows_read,SUM(rows_written) rows_written,SUM(executions) executions FROM d1_query_usage WHERE day=? GROUP BY feature,query_key ORDER BY rows_read DESC LIMIT 40').bind(day).all();
 const totals=await db.prepare('SELECT rows_read,rows_written,updated_at FROM d1_usage_totals WHERE day=?').bind(day).first();
 return {day,timezone:'UTC',daily_allowance:5000000,approximate:true,query_sample_rate:1/16,soft_limits:{reads:500000,writes:60000},totals,scope:'Feature totals are measured; query rankings ending sample_estimate use 1/16 sampling. Excludes earlier usage, migrations, CLI and account-wide analytics. Overall estimate includes telemetry overhead.',queries:rows.results};
}


