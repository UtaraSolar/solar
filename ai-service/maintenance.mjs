import {readJSON,reply} from './io.mjs';
export async function handleMaintenance(request,{env,allowed,authenticate,now=Date.now}){
 const path=new URL(request.url).pathname,publicRead=path==='/api/site/maintenance';
 if(publicRead){
  if(request.method!=='GET')return reply({error:'method_not_allowed'},405);
  const row=await env.DB.prepare('SELECT scope,message,revision,updated_at FROM site_maintenance WHERE id=1').first();
  if(!row)return reply({error:'not_initialized'},503);
  const response=reply({scope:row.scope,message:row.message,revision:row.revision,updatedAt:row.updated_at});
  response.headers.set('Cache-Control','public, max-age=15');return response;
 }
 if(request.method!=='PUT')return reply({error:'method_not_allowed'},405);
 if(!allowed)return reply({error:'forbidden_origin'},403);
 const identity=await authenticate(request);
 if(!identity?.active||!identity.superAdmin)return reply({error:'super_admin_required'},403);
 let body;
 try{
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json')throw Error();
  body=await readJSON(request.body,2048);
  if(!body||Object.keys(body).sort().join(',')!=='message,revision,scope'||
   !['off','all','agreement'].includes(body.scope)||typeof body.message!=='string'||body.message.length>500||
   !Number.isSafeInteger(body.revision)||body.revision<0)throw Error();
 }catch{return reply({error:'invalid_setting'},400);}
 const time=now();
 // Atomic optimistic update and audit prevent simultaneous admins overwriting each other.
 const result=await env.DB.batch([
  env.DB.prepare('UPDATE site_maintenance SET scope=?,message=?,revision=revision+1,updated_at=?,updated_by=? WHERE id=1 AND revision=?').bind(body.scope,body.message,time,identity.uid,body.revision),
  env.DB.prepare('INSERT INTO maintenance_audit(revision,scope,updated_at,updated_by) SELECT revision,scope,updated_at,updated_by FROM site_maintenance WHERE id=1 AND changes()=1')
 ]);
 if(!result[0].meta.changes)return reply({error:'state_changed_refresh'},409);
 return reply({saved:true,revision:body.revision+1});
}
