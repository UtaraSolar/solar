import type {D1Database} from '@cloudflare/workers-types'
import {ProviderError} from './providers/DeyeProvider'
export async function reserveDeyeRequest(db:D1Database){
 const at=new Date().toISOString(),month=at.slice(0,7),day=at.slice(0,10),minute=at.slice(0,16)
 const accepted=await db.prepare("INSERT INTO request_budget(id,month_key,day_key,minute_key,month_count,day_count,minute_count) VALUES('deye',?,?,?,1,1,1) ON CONFLICT(id) DO UPDATE SET month_key=excluded.month_key,day_key=excluded.day_key,minute_key=excluded.minute_key,month_count=CASE WHEN month_key=excluded.month_key THEN month_count+1 ELSE 1 END,day_count=CASE WHEN day_key=excluded.day_key THEN day_count+1 ELSE 1 END,minute_count=CASE WHEN minute_key=excluded.minute_key THEN minute_count+1 ELSE 1 END WHERE (month_key<>excluded.month_key OR month_count<80000) AND (day_key<>excluded.day_key OR day_count<2800) AND (minute_key<>excluded.minute_key OR minute_count<30) RETURNING id").bind(month,day,minute).first();
 if(!accepted)throw new ProviderError('DEYE_CALL_BUDGET_REACHED')
}
