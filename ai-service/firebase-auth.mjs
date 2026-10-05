import { readJSON } from './io.mjs';

function failure(stage, status) { const error=new Error('Identity verification unavailable'); error.supportCode=stage+(Number.isInteger(status)?'_'+status:''); return error; }

/** Google validates the actual ID token via accounts:lookup. Decoding claims
 * alone NEVER establishes identity. Role documents are then read with that same
 * token under Firestore rules; no service-account bypass or browser role flags.
 */
export function firebaseAuthenticator({ projectId, webApiKey, fetcher = fetch, now = Date.now }) {
  if (!/^[a-z0-9-]{3,64}$/.test(projectId) || typeof webApiKey !== 'string' || !webApiKey) throw new TypeError('Firebase config missing');
  return async request => {
    const authorization = request.headers.get('authorization');
    if (!authorization) return null;
    if (!/^Bearer [A-Za-z0-9_.-]+$/.test(authorization) || authorization.length > 8192) return null;
    const token = authorization.slice(7); let claims;
    try {
      const parts = token.split('.'); if (parts.length !== 3) return null;
      const decode = value => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0))));
      const header = decode(parts[0]); claims = decode(parts[1]);
      const seconds = Math.floor(now() / 1000);
      if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid ||
        claims.aud !== projectId || claims.iss !== 'https://securetoken.google.com/' + projectId ||
        typeof claims.sub !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(claims.sub) ||
        !Number.isInteger(claims.exp) || claims.exp <= seconds ||
        !Number.isInteger(claims.iat) || claims.iat > seconds ||
        !Number.isInteger(claims.auth_time) || claims.auth_time > seconds) return null;
    } catch { return null; }
    const lookup = await fetcher('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(webApiKey), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token }),
      signal: AbortSignal.timeout(8000), redirect: 'manual',
    }).catch(()=>{throw failure('identity_transport');});
    if ([400,401,403].includes(lookup.status)) return null;
    if (!lookup.ok) throw failure('identity_http',lookup.status);
    const account = (await readJSON(lookup.body, 65536).catch(()=>{throw failure('identity_payload');})).users?.[0];
    if (!account || account.localId !== claims.sub || account.disabled === true ||
      (account.validSince && (!Number.isFinite(Number(account.validSince)) || claims.auth_time < Number(account.validSince)))) return null;
    const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/`;
    const get = async (collection, mask) => {
      const response = await fetcher(base + collection + '/' + encodeURIComponent(claims.sub) + '?mask.fieldPaths=' + mask, {
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(8000),
      }).catch(()=>{throw failure('role_transport');});
      if ([401,403,404].includes(response.status)) return null;
      if (!response.ok) throw failure('role_http',response.status);
      return readJSON(response.body, 16384).catch(()=>{throw failure('role_payload');});
    };
    const user = await get('users', 'active');
    if (user?.fields?.active?.booleanValue !== true) return null;
    const admin = await get('admins', 'founder');
    // A successful empty/malformed response must not confer Super Admin.
    const adminName = `projects/${projectId}/databases/(default)/documents/admins/${claims.sub}`;
    return { uid: claims.sub, active: true, superAdmin: admin?.name === adminName,
      ...(typeof account.displayName==='string' ? {displayName:account.displayName.slice(0,100)} : {}) };
  };
}
