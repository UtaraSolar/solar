import type {
  SolarProvider,
  NormalizedStation,
  NormalizedDevice,
  NormalizedLatestData,
  NormalizedHistoryPoint,
  NormalizedAlert,
} from "../../src/domain";
type Row = Record<string, unknown>;
export interface DeyeConfig {
  baseUrl: string;
  accessToken: string;
  powerUnit?: "W" | "kW";
  refreshAccessToken?: () => Promise<string>;
  maxAttempts?: number;
}
export class ProviderError extends Error {
  constructor(publicCode: string) {
    super(publicCode);
    this.name = "ProviderError";
  }
}
const number = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const text = (v: unknown): string | null =>
  typeof v === "string" && v.trim() ? v.trim() : null;
export function timestamp(v: unknown): string {
  if (typeof v === "number") return new Date(v * 1000).toISOString();
  if (typeof v === "string" && /^\d{10}$/.test(v))
    return new Date(Number(v) * 1000).toISOString();
  if (
    typeof v === "string" &&
    /(Z|[+-]\d\d:\d\d)$/.test(v) &&
    Number.isFinite(Date.parse(v))
  )
    return new Date(v).toISOString();
  return "";
}
export function normalizeStation(r: Row): NormalizedStation {
  if (!Number.isSafeInteger(r.id))
    throw new ProviderError("INVALID_STATION_ID");
  return {
    provider: "deye",
    provider_station_id: String(r.id),
    name: text(r.name) ?? `Station ${r.id}`,
    owner_name: text(r.ownerName),
    contact_phone: text(r.contactPhone),
    address: text(r.locationAddress),
    latitude: number(r.locationLat),
    longitude: number(r.locationLng),
    timezone: text(r.regionTimezone) ?? "UTC",
    installed_capacity_kwp: number(r.installedCapacity) ?? 0,
    connection_status:
      r.connectionStatus === "ALL_OFFLINE"
        ? "offline"
        : r.connectionStatus === "NORMAL"
          ? "online"
          : "unknown",
    data_days: 0,
    provider_created_at: timestamp(r.createdDate)||null,
    operating_since: timestamp(r.startOperatingTime)||null,
  };
}
export function normalizeLatest(
  r: Row,
  unit?: "W" | "kW",
): NormalizedLatestData {
  const power = (v: unknown) =>
    unit && number(v) !== null ? Number(v) / (unit === "W" ? 1000 : 1) : null;
  return {
    generation_power_kw: power(r.generationPower),
    consumption_power_kw: power(r.consumptionPower),
    grid_import_power_kw: power(r.purchasePower),
    grid_export_power_kw: power(r.wirePower),
    battery_soc_percent: number(r.batterySOC),
    battery_charge_power_kw: power(r.chargePower),
    battery_discharge_power_kw: power(r.dischargePower),
    irradiance: number(r.irradiateIntensity),
    provider_timestamp: timestamp(r.lastUpdateTime),
  };
}
const rows = (v: unknown): Row[] => {
  if (
    !Array.isArray(v) ||
    v.some((r) => !r || typeof r !== "object" || Array.isArray(r))
  )
    throw new ProviderError("INVALID_PROVIDER_RESPONSE");
  return v as Row[];
};
export interface DeviceReading {device_sn:string;state:number|null;latest:NormalizedLatestData}
export function normalizeDeviceReading(r:Row):DeviceReading {
 const points=rows(r.dataList),value=(keys:string[],units:string[])=>{for(const key of keys){const p=points.find(p=>p.key===key&&units.includes(String(p.unit)));if(p){const v=typeof p.value==='number'?p.value:typeof p.value==='string'&&p.value.trim()?Number(p.value):NaN;if(Number.isFinite(v))return {value:v,unit:String(p.unit)}}}return null};
 const kw=(keys:string[])=>{const p=value(keys,['W','kW']);return p?p.value/(p.unit==='W'?1000:1):null};
 const soc=value(['SOC','BMSSOC'],['%']);
 return {device_sn:String(r.deviceSn),state:number(r.deviceState),latest:{...normalizeLatest({lastUpdateTime:r.collectionTime}),generation_power_kw:kw(['TotalSolarPower','TotalDCInputPower']),consumption_power_kw:kw(['TotalConsumptionPower']),battery_soc_percent:soc&&soc.value>=0&&soc.value<=100?soc.value:null}};
}
export function aggregateDevices(expected:string[],readings:DeviceReading[]):{latest:NormalizedLatestData;complete:boolean;alert:boolean;connection:'online'|'offline'|'unknown'} {
 const selected=readings.filter(r=>expected.includes(r.device_sn)),times=selected.map(r=>Date.parse(r.latest.provider_timestamp));
 const complete=expected.length>0&&selected.length===expected.length&&times.every(Number.isFinite)&&Math.max(...times)-Math.min(...times)<=120000;
 const sum=(key:'generation_power_kw'|'consumption_power_kw')=>complete&&selected.every(r=>r.latest[key]!==null)?selected.reduce((n,r)=>n+r.latest[key]!,0):null;
 const socs=selected.map(r=>r.latest.battery_soc_percent).filter((v):v is number=>v!==null);
 return {complete,alert:selected.some(r=>r.state===2),connection:selected.length&&selected.every(r=>r.state===3)?'offline':complete&&selected.every(r=>r.state===1||r.state===2)?'online':'unknown',latest:{...normalizeLatest({}),provider_timestamp:complete?new Date(Math.min(...times)).toISOString():'',generation_power_kw:sum('generation_power_kw'),consumption_power_kw:sum('consumption_power_kw'),battery_soc_percent:complete&&socs.length===1?socs[0]:null}};
}
export class DeyeProvider implements SolarProvider {
  providerName = "deye" as const;
  private config: DeyeConfig;
  private transport: typeof fetch;
  private pause: (ms: number) => Promise<void>;
  private usage: (
    status: number,
    latency: number,
    path: string,
  ) => Promise<void>;
  private beforeRequest: () => Promise<void>;
  private refreshed = false;
  constructor(
    config: DeyeConfig,
    transport = fetch,
    pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
    usage = async (_s: number, _l: number, _p: string) => {},
    beforeRequest = async () => {},
  ) {
    const u = new URL(config.baseUrl);
    if (
      u.origin !== "https://eu1-developer.deyecloud.com" ||
      !["/", "/v1.0", "/v1.0/"].includes(u.pathname) ||
      u.search ||
      u.username ||
      u.password
    )
      throw new ProviderError("INVALID_BASE_URL");
    if (!config.accessToken.trim())
      throw new ProviderError("TOKEN_NOT_CONFIGURED");
    this.config = { ...config, baseUrl: u.origin };
    this.transport = transport;
    this.pause = pause;
    this.usage = usage;
    this.beforeRequest = beforeRequest;
  }
  private async call(path: string, body: Row): Promise<Row> {
    const allowed = [
      "/station/list",
      "/station/device",
      "/station/latest",
      "/station/history",
      "/station/alertList",
      "/device/latest",
    ];
    if (!allowed.includes(path)) throw new ProviderError("READ_ONLY_ENDPOINT");
    const attempts=this.config.maxAttempts??3;
    for (let attempt = 0; attempt < attempts; attempt++) {
      await this.beforeRequest();
      const started = Date.now();
      let res: Response;
      try {
        const request = this.transport;
        res = await request(`${this.config.baseUrl}/v1.0${path}`, {
          method: "POST",
          redirect: "manual",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "SPOWER-Monitor/1.0",
            Authorization: `Bearer ${this.config.accessToken.replace(/^Bearer\s+/i, "").trim()}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(15000),
        });
      } catch (error) {
        if(error instanceof TypeError)throw new ProviderError('INVALID_FETCH_REQUEST');
        await this.usage(0, Date.now() - started, path);
        if (attempt === attempts-1) throw new ProviderError("PROVIDER_TIMEOUT");
        await this.pause(1000 * 2 ** attempt);
        continue;
      }
      await this.usage(res.status, Date.now() - started, path);
      if (res.status === 429 || res.status >= 500) {
        await res.body?.cancel();
        if (attempt === attempts-1)
          throw new ProviderError(
            res.status === 429 ? "PROVIDER_RATE_LIMIT" : "PROVIDER_UNAVAILABLE",
          );
        const retry = Number(res.headers.get("Retry-After"));
        await this.pause(
          Math.min(
            30000,
            Math.max(
              1000 * 2 ** attempt,
              Number.isFinite(retry) ? retry * 1000 : 0,
            ),
          ) + Math.floor(Math.random() * 250),
        );
        continue;
      }
      if (!res.ok) {
        await res.body?.cancel();
        if ((res.status === 401 || res.status === 403) && !this.refreshed && this.config.refreshAccessToken) {
          this.refreshed = true;
          this.config.accessToken = await this.config.refreshAccessToken();
          continue;
        }
        throw new ProviderError(
          res.status === 401 || res.status === 403
            ? "PROVIDER_AUTH_REJECTED"
            : "PROVIDER_REQUEST_FAILED",
        );
      }
      const reader = res.body?.getReader();
      if (!reader) throw new ProviderError("INVALID_PROVIDER_RESPONSE");
      let bytes = 0;
      const chunks: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 2_000_000) {
          await reader.cancel();
          throw new ProviderError("PROVIDER_RESPONSE_TOO_LARGE");
        }
        chunks.push(value);
      }
      let data: Row;
      try {
        const buffer = new Uint8Array(bytes);
        let offset = 0;
        for (const chunk of chunks) {
          buffer.set(chunk, offset);
          offset += chunk.length;
        }
        data = JSON.parse(new TextDecoder().decode(buffer));
      } catch {
        throw new ProviderError("INVALID_PROVIDER_RESPONSE");
      }
      if (data.success !== true)
        throw new ProviderError("PROVIDER_REJECTED_REQUEST");
      return data;
    }
    throw new ProviderError("PROVIDER_UNAVAILABLE");
  }
  private async pages(path: string, body: Row, key: string): Promise<Row[]> {
    const all: Row[] = [];
    const seen = new Set<string>();
    for (let page = 1; page <= 10000; page++) {
      const result = await this.call(path, { ...body, page, size: 100 });
      const items = rows(result[key]);
      const signature = JSON.stringify(items);
      if (items.length && seen.has(signature))
        throw new ProviderError("REPEATED_PROVIDER_PAGE");
      seen.add(signature);
      all.push(...items);
      const total = number(result.total);
      if (total !== null && all.length >= total) return all;
      if (!items.length) {
        if (total !== null && all.length < total)
          throw new ProviderError("INCOMPLETE_STATION_LIST");
        return all;
      }
      if (total === null && items.length < 100) return all;
      await this.pause(250);
    }
    throw new ProviderError("PAGINATION_LIMIT");
  }
  async testConnection() {
    await this.call("/station/list", { page: 1, size: 1 });
    return { connected: true, message: "Deye station list accessible" };
  }
  async listStationsPage(page:number,size=10) {
    if(!Number.isInteger(page)||page<1||page>1000||size<1||size>10)throw new ProviderError('INVALID_DISCOVERY_PAGE');
    const result=await this.call('/station/list',{page,size});
    const items=rows(result.stationList);
    if(items.length>size)throw new ProviderError('PROVIDER_PAGE_TOO_LARGE');
    if(!items.length&&number(result.total)!==null&&(page-1)*size<Number(result.total))throw new ProviderError('INCOMPLETE_STATION_LIST');
    return {stations:items.map(r=>({...normalizeStation(r),initial_latest:normalizeLatest(r,this.config.powerUnit)})),hasMore:number(result.total)!==null?page*size<Number(result.total):items.length===size};
  }
  async listStations() {
    const result = await this.pages("/station/list", {}, "stationList");
    const all = result.map(r=>({...normalizeStation(r),initial_latest:normalizeLatest(r,this.config.powerUnit)}));
    if (new Set(all.map((s) => s.provider_station_id)).size !== all.length)
      throw new ProviderError("DUPLICATE_PROVIDER_STATION");
    return all;
  }
  async listStationDevices(id: string): Promise<NormalizedDevice[]> {
    return (
      await this.pages(
        "/station/device",
        { stationIds: [Number(id)] },
        "deviceListItems",
      )
    ).map((r) => ({
      provider_device_id: String(r.deviceId ?? r.deviceSn),
      device_sn: String(r.deviceSn ?? ""),
      device_type: text(r.deviceType) ?? "Unknown",
      device_state:
        r.connectStatus === 0
          ? "offline"
          : r.connectStatus === 1
            ? "online"
            : "unknown",
      product_id: text(r.productId),
    }));
  }
  async getStationLatest(id: string) {
    return normalizeLatest(
      await this.call("/station/latest", { stationId: Number(id) }),
      this.config.powerUnit,
    );
  }
  async getStationDevicesBatch(ids:string[]){
    if(!ids.length||ids.length>10||ids.some(id=>!/^\d+$/.test(id)))throw new ProviderError('INVALID_STATION_BATCH');
    const items=await this.pages('/station/device',{stationIds:ids.map(Number)},'deviceListItems');
    const result=new Map(ids.map(id=>[id,[] as NormalizedDevice[]]));
    for(const r of items){const id=String(r.stationId);if(!result.has(id)||typeof r.deviceSn!=='string')throw new ProviderError('INVALID_STATION_BATCH_RESPONSE');result.get(id)!.push({provider_device_id:String(r.deviceId??r.deviceSn),device_sn:r.deviceSn,device_type:text(r.deviceType)??'Unknown',device_state:r.connectStatus===0?'offline':r.connectStatus===2?'alert':r.connectStatus===1?'online':'unknown',product_id:text(r.productId)})}
    return result;
  }
  async getDailyEnergy(id:string,from:string,to:string){
    const data=await this.call('/station/history',{stationId:Number(id),granularity:2,startAt:from,endAt:to});
    return rows(data.stationDataItems).map(r=>{const date=Number.isInteger(r.year)&&Number.isInteger(r.month)&&Number.isInteger(r.day)?`${r.year}-${String(r.month).padStart(2,'0')}-${String(r.day).padStart(2,'0')}`:timestamp(r.timeStamp).slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<from||date>=to)throw new ProviderError('INVALID_DAILY_DATE');const energy=(v:unknown)=>number(v)!==null&&Number(v)>=0?Number(v):null;return {date,generation_value:energy(r.generationValue),consumption_value:energy(r.consumptionValue),charge_value:energy(r.chargeValue),discharge_value:energy(r.dischargeValue)}});
  }
  async getDeviceLatest(devices: {device_sn:string;device_type:string}[]): Promise<DeviceReading[]> {
    const unique=new Map<string,{device_sn:string;device_type:string}>();
    for(const d of devices){if(!d.device_sn||d.device_sn.length>128)throw new ProviderError('INVALID_DEVICE_SN');unique.set(d.device_type+':'+d.device_sn,d)}
    const result:DeviceReading[]=[];
    const types=[...new Set([...unique.values()].map(d=>d.device_type))];
    for(const type of types){const group=[...unique.values()].filter(d=>d.device_type===type);
      for(let i=0;i<group.length;i+=10){const batch=group.slice(i,i+10);const data=await this.call('/device/latest',{deviceList:batch.map(d=>d.device_sn),deviceType:type});
        const requested=new Set(batch.map(d=>d.device_sn));const seen=new Set<string>();
        for(const row of rows(data.deviceDataList)){const sn=text(row.deviceSn);if(!sn||!requested.has(sn)||seen.has(sn))throw new ProviderError('INVALID_DEVICE_BATCH_RESPONSE');seen.add(sn);result.push(normalizeDeviceReading(row));}
      }
    }
    return result;
  }
  async getStationHistory(
    id: string,
    start: Date,
    _end: Date,
  ): Promise<NormalizedHistoryPoint[]> {
    const data = await this.call("/station/history", {
      stationId: Number(id),
      granularity: 1,
      startAt: start.toISOString().slice(0, 10),
    });
    return rows(data.stationDataItems)
      .map((r) => {
        const at = timestamp(r.timeStamp);
        return {
          ...normalizeLatest(
            { ...r, lastUpdateTime: r.timeStamp },
            this.config.powerUnit,
          ),
          timestamp: at,
        };
      })
      .filter((p) => p.timestamp);
  }
  async getStationAlerts(
    id: string,
    start: Date,
    end: Date,
  ): Promise<NormalizedAlert[]> {
    return (
      await this.pages(
        "/station/alertList",
        {
          stationId: Number(id),
          startTimestamp: Math.floor(start.getTime() / 1000),
          endTimestamp: Math.floor(end.getTime() / 1000),
        },
        "stationAlertItems",
      )
    ).map((r) => ({
      provider_alert_id: String(r.alertId),
      alert_code: String(r.alertCode ?? ""),
      title: text(r.alertName) ?? "Provider alert",
      severity:
        r.level === 2 ? "Critical" : r.level === 1 ? "Warning" : "Attention",
      started_at: timestamp(r.alertStartTime),
      status: r.status === 1 ? "active" : "resolved",
    }));
  }
}


