// Re-check only the signed-in user's existing role under normal Firestore rules.
// Never uses an owner credential, local role flag, email allowlist or role write.
export async function verifyAdminAccess(user,{projectId,fetcher=fetch}={}){
 if(!user?.uid)return {state:'denied'};
 if(!/^[a-z0-9-]{3,64}$/.test(projectId||''))return {state:'error',code:'configuration'};
 let token;try{token=await user.getIdToken(true);}catch{return {state:'error',code:'session'};}
 if(typeof token!=='string'||!token)return {state:'error',code:'session'};
 const name='projects/'+projectId+'/databases/(default)/documents/admins/'+user.uid;
 let response;try{response=await fetcher('https://firestore.googleapis.com/v1/'+name+'?mask.fieldPaths=founder',{headers:{Authorization:'Bearer '+token},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});}catch{return {state:'error',code:'network'};}
 if(response.status===404)return {state:'denied'};
 if(response.status===403)return {state:'error',code:'permission_denied'};
 if(response.status===401)return {state:'error',code:'session'};
 if(!response.ok)return {state:'error',code:'server'};
 try{const body=await response.json();return body.name===name?{state:'allowed'}:{state:'error',code:'response'};}catch{return {state:'error',code:'response'};}
}
export function createAdminAccessCheck({getUser,onResult,verify=verifyAdminAccess,projectId}){
 let serial=0;
 return async function refresh(){const revision=++serial,user=getUser();onResult({state:user?'pending':'denied'});const result=await verify(user,{projectId});if(revision!==serial||getUser()!==user)return;onResult(result);};
}
