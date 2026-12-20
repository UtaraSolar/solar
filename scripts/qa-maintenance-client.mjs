// Unit tests only: fake DOM/storage/network, not a live-browser controller.
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const source=(await readFile(new URL('../ai-client/maintenance.mjs',import.meta.url),'utf8')).replace(/^import[^\n]+\n/,'');
const store=(seed={})=>{const m=new Map(Object.entries(seed));return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}};
async function boot({response,fail=false,local=store(),session=store()}={}){
 const elements=[];const el=tag=>{const node={tag,hidden:false,children:[],append(...items){this.children.push(...items)},setAttribute(){},remove(){},addEventListener(){}};elements.push(node);return node};
 const body=el('body'),document={createElement:el,body,documentElement:el('html'),addEventListener(){},hidden:false};
 const window={addEventListener(){}};
 runInNewContext(source,{document,window,location:{pathname:'/agreement/',hash:''},localStorage:local,sessionStorage:session,MutationObserver:class{observe(){}},endpoint:'https://test',t:zh=>zh,Date,JSON,Number,setTimeout:()=>1,clearTimeout(){},AbortSignal,fetch:async()=>{if(fail)throw Error('offline');return {ok:true,json:async()=>response}}});
 await new Promise(resolve=>setImmediate(resolve));
 return {layer:elements.find(e=>e.id==='agMaintenance'),dismiss:elements.filter(e=>e.tag==='button').at(-1),local,session};
}
const state={scope:'all',message:'',revision:1};
let result=await boot({response:{...state,scope:'off'}});assert.equal(result.layer.hidden,true);
result=await boot({response:state});assert.equal(result.layer.hidden,false);result.dismiss.onclick();assert.equal(result.layer.hidden,true);
assert.equal((await boot({response:state,session:result.session})).layer.hidden,true);
assert.equal((await boot({response:{...state,revision:2},session:result.session})).layer.hidden,false);
const local=store({'spower-maintenance-state-v2':JSON.stringify(state),'ag-draft':'preserve'});
result=await boot({fail:true,local});assert.equal(result.layer.hidden,true);assert.equal(local.getItem('spower-maintenance-state-v2'),null);assert.equal(local.getItem('ag-draft'),'preserve');
assert.equal((await boot({response:{scope:'bad',message:'',revision:1}})).layer.hidden,true);
assert.equal((await boot({response:state,session:{getItem(){throw Error()},setItem(){throw Error()}}})).layer.hidden,false);
assert.equal(/\.inert\s*=/.test(source),false);
const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');
assert.ok(sw.includes('instalment|agreement|ai-client'));assert.ok(sw.includes("endsWith('/v41-shell.js')"));
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.ok(html.includes('v41-shell.js?v=20261031-main-controls'));assert.ok(html.includes('sw.js?v=17023'));
console.log('PASS maintenance client: OFF/ON, dismissal, refresh, new revision, legacy cache with outage, invalid configuration, storage exception, draft preservation, no inert lock, cache-version guards');
