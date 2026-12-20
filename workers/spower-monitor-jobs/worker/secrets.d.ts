interface Env {
 JOBS?:import('@cloudflare/workers-types').Fetcher;
 DEYE_TRANSPORT?:'bridge'|'direct';BRIDGE_SHARED_SECRET?:string;
 AI?:import('./ai').ServerAiBinding;
 MONITOR_ENABLED?:string;MONITOR_PILOT_IDS?:string;AI_ENABLED?:string;AI_MODEL?:string;
 DEYE_APP_ID?:string;DEYE_APP_SECRET?:string;DEYE_ACCOUNT_EMAIL?:string;DEYE_ACCOUNT_USERNAME?:string;DEYE_PASSWORD_SHA256?:string;DEYE_COMPANY_ID?:string;TOKEN_ENCRYPTION_KEY?:string;DEYE_ACCESS_TOKEN?:string;
}
