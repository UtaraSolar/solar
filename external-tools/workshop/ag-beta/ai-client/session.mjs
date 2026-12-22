import { translate as t } from './config.mjs';

async function bounded(promise) {
  let timer;
  try { return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('login_timeout')),15000);})]); }
  finally { clearTimeout(timer); }
}

// Loaded only after employee sign-in is requested. Manual AG never initialises
// Firebase or subscribes to CRM. Reuses the main site's Firebase persistence.
export async function requestEmployeeSession() {
  const [appSDK, authSDK] = await bounded(Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
  ]));
  const app=appSDK.getApps().find(app=>app.name==='[DEFAULT]') || appSDK.initializeApp({
    apiKey:'AIzaSyCLVRqhcxcMm8I9CswOvcUsDbKObfFjLOQ',authDomain:'spower-crm.firebaseapp.com',projectId:'spower-crm',
  });
  let auth;
  try { auth=authSDK.initializeAuth(app,{persistence:[authSDK.indexedDBLocalPersistence,authSDK.browserLocalPersistence]}); }
  catch(error) { if(error.code!=='auth/already-initialized')throw error; auth=authSDK.getAuth(app); }
  await bounded(auth.authStateReady());
  if(auth.currentUser)return bounded(auth.currentUser.getIdToken(true));
  return new Promise((resolve,reject)=>{
    const node=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
    const dialog=node('dialog');dialog.id='agEmployeeLogin';
    const title=node('h2',t('员工账号登录','Employee sign-in'));
    const info=node('p',t('使用现有员工账号确认 AI 权限。登录由 Firebase 处理，不发送给 AI。','Use your existing employee account to verify AI access. Firebase handles sign-in; credentials are never sent to AI.'));
    const form=node('form'),emailLabel=node('label',t('员工邮箱','Employee email')),email=node('input'),passwordLabel=node('label',t('密码','Password')),password=node('input'),status=node('p'),cancel=node('button',t('取消','Cancel')),submit=node('button',t('登录','Sign in'));
    email.type='email';email.autocomplete='username';email.required=true;password.type='password';password.autocomplete='current-password';password.required=true;
    emailLabel.append(email);passwordLabel.append(password);cancel.type='button';submit.type='submit';status.setAttribute('role','status');
    let result='',busy=false,closed=false;
    cancel.onclick=()=>dialog.close();
    form.onsubmit=async event=>{
      event.preventDefault();if(busy)return;busy=true;submit.disabled=true;status.textContent=t('正在确认登录…','Signing in…');
      try {
        const credential=await authSDK.signInWithEmailAndPassword(auth,email.value.trim(),password.value);
        if(closed)return;result=await credential.user.getIdToken(true);dialog.close();
      }catch {if(!closed)status.textContent=t('登录未完成，请检查账号、密码及网络后重试。','Sign-in failed. Check your account, password and connection.');}
      finally {password.value='';busy=false;submit.disabled=false;}
    };
    dialog.addEventListener('close',()=>{closed=true;password.value='';dialog.remove();result?resolve(result):reject(new Error('login_cancelled'));},{once:true});
    form.append(emailLabel,passwordLabel,status,cancel,submit);dialog.append(title,info,form);document.body.append(dialog);dialog.showModal();email.focus();
  });
}
