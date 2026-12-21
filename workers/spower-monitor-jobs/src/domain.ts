export type ProviderName = "deye" | "sungrow" | "mock";
export const HEALTH_STATUSES=['Healthy','Attention','Warning','Critical','Offline'] as const;
export type Severity = typeof HEALTH_STATUSES[number];
export const LEARNING_STAGES=['Learning','Early Pattern','Preliminary Profile','Reliable Profile','Mature Baseline','Re-learning','Insufficient Data','Data Gap'] as const;
export type LearningStage = typeof LEARNING_STAGES[number];
export const CONFIDENCE_LABELS=['Low Confidence','Medium Confidence','High Confidence'] as const;
export function confidenceLabel(score:number){return Number.isFinite(score)&&score>=80?'High Confidence':Number.isFinite(score)&&score>=50?'Medium Confidence':'Low Confidence'}
export interface NormalizedStation {
  provider: ProviderName;
  provider_station_id: string;
  name: string;
  owner_name: string | null;
  contact_phone: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  installed_capacity_kwp: number;
  connection_status: "online" | "offline" | "unknown";
  data_days: number;
  initial_latest?: NormalizedLatestData;
  provider_created_at?: string | null;
  operating_since?: string | null;
}
export interface NormalizedDevice {
  provider_device_id: string;
  device_sn: string;
  device_type: string;
  device_state: string;
  product_id: string | null;
}
export interface NormalizedLatestData {
  generation_power_kw: number | null;
  consumption_power_kw: number | null;
  grid_import_power_kw: number | null;
  grid_export_power_kw: number | null;
  battery_soc_percent: number | null;
  battery_charge_power_kw: number | null;
  battery_discharge_power_kw: number | null;
  irradiance: number | null;
  provider_timestamp: string;
}
export interface NormalizedHistoryPoint extends NormalizedLatestData {
  timestamp: string;
}
export interface NormalizedAlert {
  provider_alert_id: string;
  alert_code: string;
  title: string;
  severity: Severity;
  started_at: string;
  status: "active" | "resolved";
}
export interface SolarProvider {
  providerName: ProviderName;
  testConnection(): Promise<{ connected: boolean; message: string }>;
  listStations(): Promise<NormalizedStation[]>;
  listStationDevices(id: string): Promise<NormalizedDevice[]>;
  getStationLatest(id: string): Promise<NormalizedLatestData>;
  getStationHistory(
    id: string,
    start: Date,
    end: Date,
    granularity?: string,
  ): Promise<NormalizedHistoryPoint[]>;
  getStationAlerts(
    id: string,
    start: Date,
    end: Date,
  ): Promise<NormalizedAlert[]>;
}
export interface SystemRecord {
  profile?:{days:number;samples:number;confidence:number;average_pv_kw:number|null;average_load_kw:number|null;updated_at:string};
  daily_energy?:{scan_date:string;checked_at:string;yesterday_value:number|null;today_value:number|null;baseline_value:number|null;baseline_days:number;drop_percent:number|null;available:boolean};
  monitoring?: {mode:'daily'|'archived'|'active'|'temporary';reason:string;interval_minutes:number;expires_at:string|null;next_poll_at:string|null;last_outcome:string|null;last_polled_at:string|null};
  device_alert_state?: boolean;
  telemetry_complete?: boolean;
  diagnostic?: {summary:string;possible_causes:{cause:string;confidence:number}[];recommended_checks:string[];needs_technician:boolean;limitations:string};
  telemetry_status?: "metadata_only" | "latest";
  station: NormalizedStation;
  devices: NormalizedDevice[];
  latest: NormalizedLatestData;
  history: NormalizedHistoryPoint[];
  alerts: NormalizedAlert[];
  severity: Severity;
  issue: string | null;
  duration: string;
  confidence: number;
  checks: string[];
  source_status: "present" | "missing";
  source_missing_since: string | null;
}
export function learningStage(days: number):LearningStage {
  return days < 3
    ? "Learning"
    : days < 7
      ? "Early Pattern"
      : days < 14
        ? "Preliminary Profile"
        : days < 30
          ? "Reliable Profile"
          : "Mature Baseline";
}
export function recordLearningStage(record:SystemRecord,now=Date.now()):LearningStage {
 if(record.telemetry_status==='metadata_only')return 'Insufficient Data';
 const stamp=Date.parse(record.latest.provider_timestamp);
 if(record.telemetry_complete===false||!Number.isFinite(stamp)||stamp>now+300000||now-stamp>Math.max(30,(record.monitoring?.interval_minutes??5)*2)*60000)return 'Data Gap';
 if(![record.latest.generation_power_kw,record.latest.consumption_power_kw,record.latest.battery_soc_percent].some(n=>n!==null&&Number.isFinite(n)))return 'Insufficient Data';
 return learningStage(record.station.data_days);
}
export function monitoringHealth(record:SystemRecord,providerFailed=false,now=Date.now()):Severity {
 if(record.severity==='Critical')return 'Critical';
 if(record.station.connection_status==='offline')return 'Offline';
 if(record.severity==='Warning')return 'Warning';
 if(providerFailed||record.source_status==='missing'||record.monitoring?.last_outcome==='failed'||record.telemetry_status==='metadata_only'||['Data Gap','Insufficient Data'].includes(recordLearningStage(record,now)))return 'Attention';
 return record.severity;
}
