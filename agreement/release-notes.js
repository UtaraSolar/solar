/* Shared AG release content: main-site and standalone update panels use this list. */
window.AGReleaseNotes=Object.freeze([
 {id:'ag-17023',version:'170.23',date:'2026-10-06',scope:'all',zh:{title:'维修通知恢复与设备型号核对',body:'维修改为可关闭的小通知，不再锁住协议填写。关闭同一条通知后刷新不会重复显示；配置读取失败及旧维修缓存不会永久封锁 AG。逆变器选型中的功率、相数、HV／LV 提示不写入合同，真实型号及产品规格保留。主站与独立入口共用这份更新记录。'},en:{title:'Dismissible maintenance notices and equipment checks',body:'Maintenance is a dismissible notice rather than an agreement-form lock. Reloading keeps the same notice dismissed. Unavailable configuration and old maintenance cache cannot permanently lock AG. Inverter selection hints for power, phase and HV/LV are excluded from contract model text; actual model codes and product specifications remain. Main and standalone entries share these release notes.'}}
]);
window.AGReleaseNotes[0].zh.body+=' 独立 AG 新增轻量开屏动画，手机保留，不拦截操作。';
window.AGReleaseNotes[0].en.body+=' Standalone AG includes a lightweight opening animation on desktop and mobile without blocking interaction.';
window.AGReleaseNotes[0].version='170.24';
window.AGReleaseNotes[0].zh.body+=' 加强开屏光环、步骤与字段渐入、按钮触控反馈；旧版本更新默认折叠。修正长自定义 PDF 跨页时页脚干扰成品核对的问题。';
window.AGReleaseNotes[0].en.body+=' Added opening rings, step and field entrance motion, and touch feedback. Previous updates are collapsed by default. Fixed footer interference with cross-checking long custom PDFs across page boundaries.';
document.getElementById('betaUpdates')?.addEventListener('click',()=>{
 const host=document.getElementById('changesList');if(!host)return;
 const en=document.documentElement.lang==='en';
 const history=document.createElement('details');history.className='ag-update-history';
 const summary=document.createElement('summary');summary.textContent=en?'Previous updates':'历史更新';
 history.append(summary,...Array.from(host.childNodes));
 host.replaceChildren(history);
 const nodes=window.AGReleaseNotes.flatMap(item=>{const heading=document.createElement('strong'),body=document.createElement('p'),content=item[en?'en':'zh'];heading.textContent=item.version+' · '+content.title;body.textContent=content.body;return [heading,body]});
 host.prepend(...nodes);
});
