import type {D1Database,D1PreparedStatement,D1Result} from '@cloudflare/workers-types';
const sqlKeys=new Map<string,string>();
export function meteredDb(original:D1Database,feature:string,lightweight=false){
 const counts=new Map<string,{read:number;written:number;executions:number}>();
 const statements=new WeakMap<object,{raw:D1PreparedStatement;key:string}>();
 const key=(sql:string)=>{const cached=sqlKeys.get(sql);if(cached)return cached;let hash=2166136261;for(let i=0;i<sql.length;i++)hash=Math.imul(hash^sql.charCodeAt(i),16777619);const label=(sql.match(/(?:FROM|INTO|UPDATE)\s+([a-z_]+)/i)?.[1]??'transaction')+'_'+(hash>>>0).toString(16);if(sqlKeys.size<256)sqlKeys.set(sql,label);return label};
 const add=(label:string,result:D1Result)=>{const c=counts.get(label)??{read:0,written:0,executions:0};c.read+=result.meta?.rows_read??0;c.written+=result.meta?.rows_written??0;c.executions++;counts.set(label,c)};
 const wrap=(raw:D1PreparedStatement,label:string):D1PreparedStatement=>{
  const statement={bind(...values:unknown[]){return wrap(raw.bind(...values),label)},async all(){const r=await raw.all();add(label,r);return r},async run(){const r=await raw.run();add(label,r);return r},async first(column?:string){const r=await raw.all();add(label,r);const row=r.results[0] as Record<string,unknown>|undefined;return column?row?.[column]??null:row??null},async raw(){throw new Error('UNMETERED_RAW_QUERY_DISABLED')}} as unknown as D1PreparedStatement;
  statements.set(statement,{raw,key:label});return statement;
 };
 const db={prepare(sql:string){return wrap(original.prepare(sql),lightweight?'bounded_job_queries':key(sql))},async batch(items:D1PreparedStatement[]){const data=items.map(s=>statements.get(s)!);const r=await original.batch(data.map(s=>s.raw));r.forEach((v,i)=>add(data[i].key,v));return r}} as unknown as D1Database;
 return {db,async flush(){
  const hour=new Date().toISOString().slice(0,13),day=hour.slice(0,10);
  const entries=[...counts].sort((a,b)=>b[1].read-a[1].read);
  if(!entries.length)return;
  // Bounded telemetry writes; never one telemetry INSERT per station/query.
  const total=entries.reduce((a,[,v])=>({read:a.read+v.read,written:a.written+v.written,executions:a.executions+v.executions}),{read:0,written:0,executions:0});
  if(lightweight){
   await original.batch([
    original.prepare("INSERT INTO d1_query_usage(day,hour,feature,query_key,rows_read,rows_written,executions) VALUES(?,?,?,'_feature_total',?,?,?) ON CONFLICT(day,hour,feature,query_key) DO UPDATE SET rows_read=rows_read+excluded.rows_read,rows_written=rows_written+excluded.rows_written,executions=executions+excluded.executions").bind(day,hour,feature,total.read,total.written,total.executions),
    original.prepare('INSERT INTO d1_usage_totals(day,rows_read,rows_written,updated_at) VALUES(?,?,?,?) ON CONFLICT(day) DO UPDATE SET rows_read=rows_read+excluded.rows_read,rows_written=rows_written+excluded.rows_written,updated_at=excluded.updated_at').bind(day,total.read+2,total.written+4,new Date().toISOString()),
   ]);return;
  }
  const selected:[string,{read:number;written:number;executions:number}][]=[['_feature_total',total]];
  // Exact per-feature totals; 1/16 query samples produce approximate query rankings.
  // This avoids 15 telemetry writes for every five-minute station poll.
  if(!lightweight&&(crypto.getRandomValues(new Uint8Array(1))[0]&15)===0)for(const [label,v]of entries.slice(0,15))selected.push([label+'_sample_estimate',{read:v.read*16,written:v.written*16,executions:v.executions*16}]);
  let read=entries.reduce((n,[,v])=>n+v.read,0),written=entries.reduce((n,[,v])=>n+v.written,0);
  for(let i=0;i<selected.length;i+=8){const chunk=selected.slice(i,i+8);const result=await original.prepare('INSERT INTO d1_query_usage(day,hour,feature,query_key,rows_read,rows_written,executions) VALUES '+chunk.map(()=>'(?,?,?,?,?,?,?)').join(',')+' ON CONFLICT(day,hour,feature,query_key) DO UPDATE SET rows_read=rows_read+excluded.rows_read,rows_written=rows_written+excluded.rows_written,executions=executions+excluded.executions').bind(...chunk.flatMap(([label,v])=>[day,hour,feature,label,v.read,v.written,v.executions])).run();read+=result.meta.rows_read??0;written+=result.meta.rows_written??0}
  await original.prepare('INSERT INTO d1_usage_totals(day,rows_read,rows_written,updated_at) VALUES(?,?,?,?) ON CONFLICT(day) DO UPDATE SET rows_read=rows_read+excluded.rows_read,rows_written=rows_written+excluded.rows_written,updated_at=excluded.updated_at').bind(day,read+1,written+1,new Date().toISOString()).run();
 }};
}
