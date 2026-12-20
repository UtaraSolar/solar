const signingKeys=new Map<string,Promise<CryptoKey>>();
export async function bridgeSignature(secret:string,method:string,path:string,time:string,nonce:string,body:string){
 let pending=signingKeys.get(secret);if(!pending){pending=crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);if(signingKeys.size<2)signingKeys.set(secret,pending)}const key=await pending;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body));
 const hex=(v:ArrayBuffer)=>Array.from(new Uint8Array(v),n=>n.toString(16).padStart(2,'0')).join('');
 return hex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode([method,path,time,nonce,hex(digest)].join('\n'))));
}
export async function verifyBridge(request:Request,env:{DB:D1Database;BRIDGE_SHARED_SECRET?:string},body:string){
 const time=request.headers.get('X-Bridge-Time')??'',nonce=request.headers.get('X-Bridge-Nonce')??'',signature=request.headers.get('X-Bridge-Signature')??'';
 if(!env.BRIDGE_SHARED_SECRET||env.BRIDGE_SHARED_SECRET.length<32||!/^\d{13}$/.test(time)||Math.abs(Date.now()-Number(time))>120000||!/^[-a-zA-Z0-9]{20,80}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(signature))return false;
 const expected=await bridgeSignature(env.BRIDGE_SHARED_SECRET,request.method,new URL(request.url).pathname,time,nonce,body);
 let difference=0;for(let i=0;i<64;i++)difference|=signature.charCodeAt(i)^expected.charCodeAt(i);if(difference)return false;
 const [,accepted]=await env.DB.batch([env.DB.prepare('DELETE FROM bridge_nonces WHERE expires_at<?').bind(Date.now()),env.DB.prepare('INSERT INTO bridge_nonces(nonce,expires_at) VALUES(?,?) ON CONFLICT(nonce) DO NOTHING RETURNING nonce').bind(nonce,Date.now()+180000)]);
 return accepted.results.length===1;
}
