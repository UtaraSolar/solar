import type {D1Database} from '@cloudflare/workers-types';
import type {Severity} from '../src/domain';
export interface MonitorSettings {go_live_at:string;recent_install_days:number;pilots_initialized:number}
export interface Policy {station_id:string;mode:'archived'|'active'|'temporary';tier?:'daily'|'active';reason:string;activated_at:string|null;expires_at:string|null;next_poll_at:string|null;interval_minutes:number;stable_since:string|null;boost_until:string|null;last_outcome:string|null;last_polled_at:string|null;alerts_checked_at:string|null;last_severity:Severity}
export function isRecent(operating:string|null|undefined,days:number,now:number){const at=Date.parse(operating??'');return days>0&&Number.isFinite(at)&&at<=now&&now-at<=days*86400000}
export function adaptivePlan(policy:Policy,severity:Severity,dataDays:number,now:number){
 const bad=severity!=='Healthy';
 const stable=bad?null:(policy.stable_since??new Date(now).toISOString());
 const boost=null;
 const age=(now-Date.parse(policy.activated_at??new Date(now).toISOString()))/86400000;
 const stableDays=stable?(now-Date.parse(stable))/86400000:0;
 const interval=bad?5:dataDays>=30&&age>=30&&stableDays>=7?30:dataDays>=7&&age>=7&&stableDays>=1?15:5;
 return {interval_minutes:interval,stable_since:stable,boost_until:bad?boost:null,next_poll_at:new Date(now+interval*60000).toISOString()};
}
export async function settings(db:D1Database){const value=await db.prepare("SELECT * FROM monitor_settings WHERE id='default'").first<MonitorSettings>();if(!value)throw new Error('MONITOR_SETTINGS_UNAVAILABLE');return value}
export async function expireTemporary(db:D1Database,iso:string){await db.batch([
 db.prepare("UPDATE stations SET monitoring_enabled=0 WHERE id IN (SELECT station_id FROM monitoring_policies WHERE mode='temporary' AND expires_at<=?)").bind(iso),
 db.prepare("UPDATE monitoring_policies SET mode='archived',tier='daily',reason='temporary_expired',expires_at=NULL,next_poll_at=NULL WHERE mode='temporary' AND expires_at<=?").bind(iso)
])}
export async function initializePilots(db:D1Database,ids:string[],now:number){const config=await settings(db);if(config.pilots_initialized)return;const iso=new Date(now).toISOString();for(const id of ids){await db.batch([
 db.prepare("UPDATE monitoring_policies SET mode='active',reason='pilot',activated_at=?,next_poll_at=?,stable_since=? WHERE station_id=? AND reason='legacy'").bind(iso,iso,iso,'deye:'+id),
 db.prepare("UPDATE stations SET monitoring_enabled=1 WHERE id=? AND EXISTS(SELECT 1 FROM monitoring_policies p WHERE p.station_id=stations.id AND p.mode='active')").bind('deye:'+id)
])}await db.prepare("UPDATE monitor_settings SET pilots_initialized=1 WHERE id='default'").run()}
export async function setStationPolicy(db:D1Database,id:string,mode:'daily'|'archived'|'active'|'temporary',hours:number,actor:string){
 const daily=mode==='daily'||mode==='archived';
 const at=new Date().toISOString(),expires=mode==='temporary'?new Date(Date.now()+hours*3600000).toISOString():null;
 await db.batch([
 db.prepare("UPDATE monitoring_policies SET mode=?,tier=?,reason=?,activated_at=?,expires_at=?,next_poll_at=?,interval_minutes=5,stable_since=?,boost_until=NULL WHERE station_id=?").bind(daily?'archived':mode,daily?'daily':'active',daily?'manual_daily':mode==='temporary'?'troubleshooting':'manual',daily?null:at,expires,daily?null:at,daily?null:at,id),
 db.prepare('UPDATE stations SET monitoring_enabled=? WHERE id=?').bind(daily?0:1,id),
 db.prepare('INSERT INTO audit_logs(id,actor,action,target_id,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),actor,'monitor_'+mode,id,at)
 ]);
}
export async function setRecentWindow(db:D1Database,days:number,actor:string,audit=true){const at=new Date().toISOString();await db.batch([
 db.prepare("UPDATE monitor_settings SET recent_install_days=?,updated_at=? WHERE id='default'").bind(days,at),
 ...(audit?[db.prepare('INSERT INTO audit_logs(id,actor,action,target_id,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),actor,'recent_window_'+days,'default',at)]:[])
]);const candidates=await db.prepare("SELECT s.id,s.operating_since,p.mode,p.reason FROM stations s JOIN monitoring_policies p ON p.station_id=s.id WHERE p.reason IN ('legacy','recent_window') AND s.source_status='present'").all<{id:string;operating_since:string|null;mode:string;reason:string}>();
 for(const station of candidates.results){const active=isRecent(station.operating_since,days,Date.now());if(active&&station.mode==='archived')await db.batch([db.prepare("UPDATE monitoring_policies SET mode='active',reason='recent_window',activated_at=?,next_poll_at=?,stable_since=? WHERE station_id=?").bind(at,at,at,station.id),db.prepare('UPDATE stations SET monitoring_enabled=1 WHERE id=?').bind(station.id)]);else if(!active&&station.reason==='recent_window')await db.batch([db.prepare("UPDATE monitoring_policies SET mode='archived',reason='legacy',next_poll_at=NULL WHERE station_id=?").bind(station.id),db.prepare('UPDATE stations SET monitoring_enabled=0 WHERE id=?').bind(station.id)])}
}
