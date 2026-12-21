import {createQuoteLiveCore} from './quote-live-core.mjs';
const SDK='https://www.gstatic.com/firebasejs/11.10.0/';
const OWNER='REPLACE_WITH_AUTHORIZED_OWNER_EMAIL',APP_NAME='spower-quote-live-v1';
const PUBLIC_CONFIG=Object.freeze({apiKey:'REPLACE_WITH_CONFIGURED_FIREBASE_WEB_API_KEY',authDomain:'spower-quotation-vault.firebaseapp.com',projectId:'spower-quotation-vault',appId:'1:741895208511:web:c4619791a6d1b95471c28a'});
const approved=new Map([
 ['https://spower-internal.pages.dev',new Set(['/quotation/'])]
]);
export function isQuoteLivePage(location=globalThis.location){
 return !!approved.get(location?.origin)?.has(location?.pathname);
}
export function hasVerifiedOwnerClaim(user,identity){
 const p=identity?.claims;
 return !!user && user.email===OWNER && user.emailVerified===true && Array.isArray(user.providerData)
   && user.providerData.some(item=>item.providerId==='google.com')
   && identity?.signInProvider==='google.com' && p?.email===OWNER && p?.email_verified===true && p?.sub===user.uid;
}
const fail=code=>new Error(code);
let prepared;
export function prepareQuoteLive(){
 // No Firebase document reads or writes are performed by preparation/module evaluation.
 if(!isQuoteLivePage()||!globalThis.window||globalThis.window.top!==globalThis.window.self)throw fail('ORIGIN_NOT_AUTHORISED');
 if(!prepared)prepared=setup().catch(()=>{prepared=null;throw fail('SYNC_UNAVAILABLE');});
 return prepared;
}
async function setup(){
 const [appSdk,authSdk,fs]=await Promise.all(['app','auth','firestore'].map(n=>import(SDK+'firebase-'+n+'.js')));
 const app=appSdk.getApps().find(a=>a.name===APP_NAME)||appSdk.initializeApp(PUBLIC_CONFIG,APP_NAME);
 const base=authSdk.getAuth(app);
 const db=fs.initializeFirestore(app,{localCache:fs.memoryLocalCache()});
 // On first preparation no connection is enabled; when user connects it defaults to browser session.
 let active=null,gate=false,ticket=0,epoch=0,verifying=0,disposed=false,connecting=false;
 const listeners=new Set();
 function publish(next){
  active=next;
  for(const fn of listeners)try{fn()}catch{}
 }
 const current=()=>active&&gate&&!disposed&&base.currentUser?.uid===active.uid?active:null;
 const authPort={current,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
 async function checkIdentity(user,attempt){
  const turn=++verifying;
  if(!gate||disposed||!user||base.currentUser!==user||user.email!==OWNER||!user.emailVerified){
   if(active)publish(null);return null;
  }
  if(active&&active.uid!==user.uid)publish(null);
  let identity;
  try{identity=await authSdk.getIdTokenResult(user);}catch{if(turn===verifying&&active)publish(null);return null;}
  if(turn!==verifying||attempt!==ticket||!gate||disposed||base.currentUser!==user)return current();
  if(!hasVerifiedOwnerClaim(user,identity)){
   if(active)publish(null);return null;
  }
  // Revalidating a still-eligible same user after normal refresh need not disrupt in-flight lists.
  if(active?.uid!==user.uid)publish(Object.freeze({uid:user.uid,epoch:++epoch}));
  return current();
 }
 const off=authSdk.onIdTokenChanged(base,user=>{
  if(!gate||disposed||!user||active?.uid!==user.uid){if(active)publish(null);}
  if(gate&&!disposed&&user)void checkIdentity(user,ticket);
 });
 const rows=uid=>fs.collection(db,'quoteLive',uid,'rows');
 const ref=(uid,key)=>fs.doc(rows(uid),key);
 const query=(uid,n,last)=>fs.query(rows(uid),fs.orderBy('createdAt','desc'),fs.orderBy(fs.documentId(),'desc'),...(last?[fs.startAfter(last)]:[]),fs.limit(n));
 function convert(s){return {rows:s.docs.map(d=>[d.id,d.data()]),last:s.docs.at(-1),cached:s.metadata.fromCache,pending:s.metadata.hasPendingWrites};}
 const adapter={
  async readOne(uid,key){
   const d=await fs.getDocFromServer(ref(uid,key));
   return d.exists()&&!d.metadata.fromCache&&!d.metadata.hasPendingWrites?d.data():null;
  },
  async putIfAbsent(uid,key,value,check){
   const target=ref(uid,key);
   await fs.runTransaction(db,async tx=>{
    check();const found=await tx.get(target);check();
    if(!found.exists())tx.set(target,{...value,createdAt:fs.serverTimestamp()});
   },{maxAttempts:3});
  },
  async page(uid,n,last){return convert(await fs.getDocsFromServer(query(uid,n,last)));},
  watch(uid,n,onNext,onError){return fs.onSnapshot(query(uid,n),{includeMetadataChanges:true},s=>onNext(convert(s)),onError);},
  validTime(v){return v instanceof fs.Timestamp&&Number.isFinite(v.toMillis());}
 };
 const core=createQuoteLiveCore(authPort,adapter);
 async function connect({consent=false,rememberDevice=false,reuseSignedInOwner=false}={}){
  if(consent!==true)throw fail('CONSENT_REQUIRED');
  if(connecting||disposed)throw fail('AUTH_UNAVAILABLE');
  connecting=true;gate=false;++verifying;if(active)publish(null);const attempt=++ticket;
  try{
   await authSdk.setPersistence(base,rememberDevice===true?authSdk.browserLocalPersistence:authSdk.browserSessionPersistence);
   if(attempt!==ticket||disposed)throw fail('SCOPE_LOST');
   const existing=base.currentUser;
   let user;
   if(reuseSignedInOwner===true&&existing?.email===OWNER&&existing.emailVerified){
    user=existing;
   }else{
    const provider=new authSdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
    user=(await authSdk.signInWithPopup(base,provider)).user;
   }
   if(attempt!==ticket||disposed){if(base.currentUser===user)try{await authSdk.signOut(base)}catch{};throw fail('SCOPE_LOST');}
   gate=true;
   const a=await checkIdentity(user,attempt);
   if(!a||attempt!==ticket||disposed){
    gate=false;if(active)publish(null);
    try{await authSdk.signOut(base)}catch{}
    throw fail('AUTH_NOT_VERIFIED');
   }
   return Object.freeze({uid:a.uid});
  }catch(e){
   if(attempt===ticket){gate=false;++verifying;if(active)publish(null);}
   if(['SCOPE_LOST','AUTH_NOT_VERIFIED'].includes(e?.message))throw fail(e.message);
   throw fail('AUTH_UNAVAILABLE');
  }finally{connecting=false;}
 }
 async function disconnect(){
  gate=false;++ticket;++verifying;if(active)publish(null);
  try{await authSdk.signOut(base);await authSdk.setPersistence(base,authSdk.browserSessionPersistence);}catch{throw fail('AUTH_UNAVAILABLE');}
 }
 return Object.freeze({
  auth:core.auth,get ownerUid(){return core.ownerUid;},putVerified:core.putVerified,listPage:core.listPage,watch:core.watch,
  connect,disconnect,forgetDevice:disconnect,
  dispose(){gate=false;disposed=true;++ticket;++verifying;if(active)publish(null);off();core.dispose();}
 });
}

