import {createPrivateAgHistory} from './ag-cloud-core.mjs';
const SDK='https://www.gstatic.com/firebasejs/11.10.0/firebase-';
const APP='spower-beta';
const HOST='https://workshop-beta.spower-tools.pages.dev';
const PATH='/ag-beta/agreement/';
export function isNewAgCloudRoute(loc){return loc?.origin===HOST&&loc?.pathname===PATH;}
export async function prepareAgCloud({config}){
 if(!isNewAgCloudRoute(window.location)||!config?.projectId)throw Error('CLOUD_NOT_APPROVED');
 const [app,a,f]=await Promise.all(['app','auth','firestore'].map(x=>import(SDK+x+'.js')));
 const instance=app.getApps().find(x=>x.name===APP)??app.initializeApp(config,APP);
 if(instance.options.projectId!==config.projectId)throw Error('CLOUD_NOT_APPROVED');
 const auth=a.getAuth(instance),db=f.getFirestore(instance);
 let accepted=null, authUser=null, emit, serial=0, stop, blocked=false;
 const isCurrent=uid=>accepted===uid&&auth.currentUser===authUser;
 const col=uid=>f.collection(db,'agPrivateHistory',uid,'records');
 const body=ref=>f.doc(ref,'private','content');
 function server(s){if(s.metadata.fromCache||s.metadata.hasPendingWrites)throw Error('SERVER_CONFIRMATION_REQUIRED');return s;}
 const history=createPrivateAgHistory({
  subscribe(fn){
   emit=fn;stop=a.onIdTokenChanged(auth,async user=>{
    const n=++serial;
    if(user!==authUser){accepted=null;authUser=null;emit(null);}
    if(!user||blocked)return;
    let result;
    try{result=await a.getIdTokenResult(user);}catch{}
    if(serial!==n||auth.currentUser!==user)return;
    accepted=user.emailVerified===true&&result?.signInProvider==='google.com'&&result.claims?.email_verified===true&&result.claims?.sub===user.uid?user.uid:null;
    authUser=accepted?user:null;emit(accepted);
   },()=>{serial++;accepted=null;authUser=null;emit(null);});
   return ()=>{serial++;stop?.();accepted=null;authUser=null;};
  },isCurrent,
  async create(uid,row,check){
   const ref=f.doc(col(uid));
   // A transaction has no offline queued-write fallback and resolves after server acknowledgment.
   await f.runTransaction(db,async tx=>{
    check();const before=await tx.get(ref);check();if(before.exists())throw Error('ID_ALREADY_EXISTS');
    tx.set(ref,{name:row.name,version:1,updatedAt:f.serverTimestamp()});
    tx.set(body(ref),{payload:row.payload});
   },{maxAttempts:2});
   return ref.id;
  },
  async list(uid){
   const s=server(await f.getDocsFromServer(f.query(col(uid),f.orderBy('updatedAt','desc'),f.limit(30))));
   return s.docs.map(d=>({id:d.id,name:d.data().name,updatedAt:d.data().updatedAt?.toMillis()}));
  },
  async read(uid,id){
   const d=server(await f.getDocFromServer(body(f.doc(col(uid),id))));
   return d.exists()?d.data():null;
  }
 });
 return Object.freeze({history,
  async signIn(){
   if(window.top!==window.self)throw Error('OPEN_STANDALONE');
   blocked=false;
   const provider=new a.GoogleAuthProvider();
   provider.setCustomParameters({prompt:'select_account'});
   return a.signInWithPopup(auth,provider);
  },
  async signOut(){blocked=true;serial++;accepted=null;authUser=null;emit(null);await a.signOut(auth);}
 });
}
