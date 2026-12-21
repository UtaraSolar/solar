import type {D1Database} from '@cloudflare/workers-types'
import type {SystemRecord} from '../src/domain'
import {detectRules} from './rules'
import {WorkersAiProvider,qualifiesForAi,type ServerAiBinding} from './ai'
export interface MonitorConfig {DB:D1Database;AI?:ServerAiBinding;AI_ENABLED?:string;AI_MODEL?:string;COMPUTE?:import('@cloudflare/workers-types').Fetcher}
export async function monitorRecord(env:MonitorConfig,id:string,record:SystemRecord,now=Date.now()){
 record.issue=null;record.severity='Healthy';record.confidence=0;record.checks=[];record.duration='—';delete record.diagnostic;
 const iso=new Date(now).toISOString(),stamp=Date.parse(record.latest.provider_timestamp),fresh=Number.isFinite(stamp)&&now-stamp>=0&&now-stamp<=900000
 const old=await env.DB.prepare('SELECT * FROM station_observations WHERE station_id=?').bind(id).first<{stale_since:string|null;low_soc_since:string|null}>()
 const stale=Number.isFinite(stamp)&&now-stamp>=1800000?(old?.stale_since??iso):null
 const low=fresh&&record.latest.battery_soc_percent!==null&&record.latest.battery_soc_percent<=10?(old?.low_soc_since??iso):null
 if(stale!==(old?.stale_since??null)||low!==(old?.low_soc_since??null))await env.DB.prepare('INSERT INTO station_observations(station_id,stale_since,low_soc_since) VALUES(?,?,?) ON CONFLICT(station_id) DO UPDATE SET stale_since=excluded.stale_since,low_soc_since=excluded.low_soc_since').bind(id,stale,low).run()
 if(fresh){
  const v=record.latest
  await env.DB.prepare('INSERT INTO station_timeseries(id,station_id,timestamp,generation_power_kw,consumption_power_kw,grid_import_power_kw,grid_export_power_kw,battery_soc_percent,battery_charge_power_kw,battery_discharge_power_kw) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(station_id,timestamp) DO NOTHING').bind(crypto.randomUUID(),id,v.provider_timestamp,v.generation_power_kw,v.consumption_power_kw,v.grid_import_power_kw,v.grid_export_power_kw,v.battery_soc_percent,v.battery_charge_power_kw,v.battery_discharge_power_kw).run()
 }
 const stats=await env.DB.prepare('SELECT first_sample,last_sample,sample_count FROM station_sample_stats WHERE station_id=?').bind(id).first<{first_sample:string;last_sample:string;sample_count:number}>()
 record.history=[]
 record.station.data_days=stats&&stats.sample_count>1?Math.floor((Date.parse(stats.last_sample)-Date.parse(stats.first_sample))/86400000):0
 const rules=detectRules(record,now,stale,low)
 const active=await env.DB.prepare("SELECT id,rule_code FROM anomalies WHERE station_id=? AND status='active'").bind(id).all<{id:string;rule_code:string}>()
 for(const prior of active.results)if(!rules.some(r=>r.code===prior.rule_code)&&(prior.rule_code==='PROVIDER_FAULT'||(Number.isFinite(stamp)&&(prior.rule_code!=='SUSTAINED_LOW_SOC'||record.latest.battery_soc_percent!==null))))await env.DB.prepare("UPDATE anomalies SET status='resolved',resolved_at=? WHERE id=?").bind(iso,prior.id).run()
 for(const rule of rules){
  const prior=active.results.find(a=>a.rule_code===rule.code),anomalyId=prior?.id??crypto.randomUUID()
  await env.DB.prepare("INSERT INTO anomalies(id,station_id,anomaly_type,severity,title,summary,rule_code,confidence,detected_at,last_seen_at,status,metrics_json) VALUES(?,?,?,?,?,?,?,?,?,?,'active',?) ON CONFLICT(id) DO UPDATE SET severity=excluded.severity,confidence=excluded.confidence,last_seen_at=excluded.last_seen_at,metrics_json=excluded.metrics_json WHERE severity<>excluded.severity OR confidence<>excluded.confidence OR metrics_json<>excluded.metrics_json OR last_seen_at<strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 minutes')").bind(anomalyId,id,rule.code,rule.severity,rule.title,rule.title,rule.code,rule.confidence,iso,iso,JSON.stringify(rule.facts)).run()
  if(!prior)await env.DB.prepare('INSERT INTO notification_states(anomaly_id) VALUES(?)').bind(anomalyId).run()
 }
 const rank={Critical:0,Warning:1,Attention:2,Offline:2,Healthy:3}
 const strongest=rules.sort((a,b)=>rank[a.severity]-rank[b.severity])[0]
 if(strongest){record.issue=strongest.title;record.severity=strongest.severity;record.confidence=strongest.confidence;record.checks=strongest.checks;const finding=await env.DB.prepare("SELECT detected_at FROM anomalies WHERE station_id=? AND rule_code=? AND status='active'").bind(id,strongest.code).first<{detected_at:string}>();record.duration=finding?Math.max(0,Math.floor((now-Date.parse(finding.detected_at))/60000))+' min':'—'}
 // At most one diagnosis per station/run. Durable jobs reuse unchanged anomaly results.
 if(strongest&&env.AI_ENABLED==='true'&&env.AI&&env.AI_MODEL){
  const anomaly=await env.DB.prepare("SELECT id FROM anomalies WHERE station_id=? AND rule_code=? AND status='active'").bind(id,strongest.code).first<{id:string}>()
  if(anomaly){
   const input={rule_code:strongest.code,severity:strongest.severity,confidence:strongest.confidence,facts:strongest.facts,baseline:{days:record.station.data_days,summary:'Collected monitoring samples only; power units may be unverified.'},confirmed_preferences:{}}
   const fingerprint=strongest.code+':'+strongest.severity+':'+(strongest.facts.fault_code??'stable')
   const priorJob=await env.DB.prepare('SELECT id FROM ai_jobs WHERE anomaly_id=? AND fingerprint=?').bind(anomaly.id,fingerprint).first();
   const job=!priorJob&&qualifiesForAi(input,'new')?await env.DB.prepare("INSERT INTO ai_jobs(id,anomaly_id,fingerprint,status,attempted_at) SELECT ?,?,?,'running',? WHERE (SELECT COUNT(*) FROM ai_jobs WHERE attempted_at>=strftime('%Y-%m-%dT00:00:00.000Z','now'))<5 AND (SELECT COUNT(*) FROM ai_jobs WHERE attempted_at>=strftime('%Y-%m-01T00:00:00.000Z','now'))<100 ON CONFLICT(anomaly_id,fingerprint) DO NOTHING RETURNING id").bind(crypto.randomUUID(),anomaly.id,fingerprint,iso).first<{id:string}>():null
   if(job){let success=0,outputSize=0;try{
    const result=await new WorkersAiProvider(env.AI,env.AI_MODEL).diagnose(input)
    outputSize=JSON.stringify(result).length
    await env.DB.prepare('INSERT INTO diagnostics(id,anomaly_id,station_id,source,summary,possible_causes_json,recommended_checks_json,confidence,model,input_fingerprint,created_at,result_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),anomaly.id,id,'cloudflare-workers-ai',result.summary,JSON.stringify(result.possible_causes),JSON.stringify(result.recommended_checks),strongest.confidence,env.AI_MODEL,fingerprint,iso,JSON.stringify(result)).run()
    record.diagnostic=result;success=1
   }catch{/* A failed diagnosis never changes deterministic rule findings. */}finally{
    await env.DB.prepare('INSERT INTO ai_usage(id,created_at,model,input_size,output_size,success) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),iso,env.AI_MODEL,JSON.stringify(input).length,outputSize,success).run()
    await env.DB.prepare('UPDATE ai_jobs SET status=? WHERE id=?').bind(success?'success':'failed',job.id).run()
   }}
   if(!record.diagnostic){const cached=await env.DB.prepare('SELECT result_json FROM diagnostics WHERE anomaly_id=? AND input_fingerprint=? ORDER BY created_at DESC LIMIT 1').bind(anomaly.id,fingerprint).first<{result_json:string|null}>();if(cached?.result_json)record.diagnostic=JSON.parse(cached.result_json)}
  }
 }
 return record
}
