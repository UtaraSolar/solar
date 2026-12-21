import type {NormalizedStation,NormalizedDevice,NormalizedLatestData,NormalizedAlert} from '../src/domain';
export interface DailyEnergy {date:string;generation_value:number|null;consumption_value:number|null;charge_value:number|null;discharge_value:number|null}
export interface FleetJob {id:string;kind:'discovery'|'daily'|'active'|'alerts';station_id:string|null;scan_date:string;lease_id:string;provider_station_id?:string;devices:NormalizedDevice[];energy_from?:string}
export interface FleetResult {id:string;lease_id:string;kind:FleetJob['kind'];station_id:string|null;error_code?:string;partial_inventory?:boolean;next_page?:number;stations?:NormalizedStation[];devices?:NormalizedDevice[];latest?:NormalizedLatestData;complete?:boolean;connection?:'online'|'offline'|'unknown';alert_state?:boolean;energy?:DailyEnergy[];alerts?:NormalizedAlert[]}
export function fleetDate(now=Date.now()){return new Date(now+8*3600000).toISOString().slice(0,10)}
export function addDate(date:string,days:number){return new Date(Date.parse(date+'T00:00:00Z')+days*86400000).toISOString().slice(0,10)}
