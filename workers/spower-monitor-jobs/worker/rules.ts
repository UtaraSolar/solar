import type {SystemRecord,Severity} from '../src/domain'
export interface RuleResult {code:string;title:string;severity:Severity;confidence:number;checks:string[];facts:Record<string,number|string|null>}
export function detectRules(record:SystemRecord,now:number,staleSince:string|null,lowSocSince:string|null):RuleResult[]{
 const results:RuleResult[]=[]
 if(record.daily_energy&&!record.daily_energy.available)results.push({code:'DAILY_ENERGY_UNAVAILABLE',title:'Daily energy data unavailable',severity:'Attention',confidence:95,checks:['Check provider daily generation history'],facts:{daily_energy_available:0}})
 if(record.daily_energy?.available&&record.daily_energy.baseline_days>=7&&record.daily_energy.drop_percent!==null&&record.daily_energy.drop_percent>=40)results.push({code:'LOW_DAILY_GENERATION',title:'PV generation lower than usual',severity:record.daily_energy.drop_percent>=70&&record.daily_energy.baseline_days>=14?'Warning':'Attention',confidence:record.daily_energy.baseline_days>=14?75:55,checks:['Review cloud cover and weather before diagnosing equipment','Check active provider alarms','Inspect shade, logger and inverter availability'],facts:{drop_percent:record.daily_energy.drop_percent,baseline_days:record.daily_energy.baseline_days}})
 if(record.telemetry_complete===false)results.push({code:'TELEMETRY_INCOMPLETE',title:'Incomplete device telemetry',severity:'Attention',confidence:95,checks:['Check site internet and logger connectivity'],facts:{complete_device_telemetry:0}})
 if(record.device_alert_state)results.push({code:'DEVICE_ALERT_STATE',title:'Device reports an alert state',severity:'Warning',confidence:95,checks:['Review active provider alarms','Follow manufacturer inspection procedure'],facts:{provider_device_alert_state:2}})
 const stamp=Date.parse(record.latest.provider_timestamp),age=(now-stamp)/60000
 const staleDuration=staleSince?(now-Date.parse(staleSince))/60000:0
 if(Number.isFinite(stamp)&&age>=30&&staleDuration>=15)results.push({code:'STALE_TELEMETRY',title:'Telemetry has stopped updating',severity:'Warning',confidence:95,checks:['Check site internet and logger connectivity','Check inverter power and provider status'],facts:{data_age_minutes:Math.floor(age),confirmed_duration_minutes:Math.floor(staleDuration)}})
 const soc=record.latest.battery_soc_percent,lowDuration=lowSocSince?(now-Date.parse(lowSocSince))/60000:0
 if(record.station.data_days>=3&&Number.isFinite(stamp)&&age>=0&&age<=15&&soc!==null&&soc<=10&&lowDuration>=30)results.push({code:'SUSTAINED_LOW_SOC',title:'Battery SOC remains low',severity:'Warning',confidence:80,checks:['Review active provider alarms','Check BMS communication','Review charge limits and TOU settings in the provider app'],facts:{battery_soc_percent:soc,confirmed_duration_minutes:Math.floor(lowDuration)}})
 const fault=record.alerts.find(a=>a.status==='active'&&['Warning','Critical'].includes(a.severity))
 if(fault)results.push({code:'PROVIDER_FAULT',title:'Active inverter fault',severity:fault.severity,confidence:95,checks:['Read the provider fault code','Follow manufacturer inspection procedure'],facts:{fault_code: /^[A-Za-z0-9 _-]{1,40}$/.test(fault.alert_code)?fault.alert_code:'unavailable'}})
 return results
}
