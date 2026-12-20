import { statusMessage } from './status.mjs';

/** Mount only inside the authenticated admin area once the backend is connected.
 * No sample numbers or browser-local totals are used when the server is unavailable.
 */
export function mountQuotaPanel(container, { token, language = 'zh', endpoint = '/api/ai/admin', fetcher = fetch, confirmChange = window.confirm.bind(window) } = {}) {
  const en = language === 'en';
  const t = (zh, english) => en ? english : zh;
  const node = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  const panel = node('section', '', 'ai-quota-panel');
  panel.append(node('small', t('AI 管理 · 全站统一入口', 'AI CONTROL · SHARED SITE GATEWAY')),
    node('h2', t('AI 用量与可用状态', 'AI usage & availability')));
  const status = node('p', t('正在读取后端统计…', 'Loading server statistics…'), 'ai-quota-state');
  status.setAttribute('role', 'status');
  const content = node('div');
  const refreshButton = node('button', t('刷新统计', 'Refresh statistics'));
  refreshButton.type = 'button';
  panel.append(status, content, refreshButton);
  container.replaceChildren(panel);
  let busy = false, destroyed = false, confirming = false;
  const controller = new AbortController();

  async function api(path, options = {}) {
    if (typeof token !== 'function') throw new Error('No authenticated session');
    const bearer = await token();
    if (!bearer) throw new Error('No authenticated session');
    const response = await fetcher(endpoint + path, { ...options, cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
      headers: { Authorization: 'Bearer ' + bearer, ...(options.method ? { 'Content-Type': 'application/json' } : {}) } });
    if (!response.ok) { const error=new Error('Server unavailable'); error.httpStatus=response.status;
      const body=await response.json().catch(()=>({}));
      if (/^(control_unavailable|(identity|role)_(transport|payload|http_[1-5][0-9]{2}))$/.test(body.supportCode||'')) error.supportCode=body.supportCode;
      throw error; }
    const data = await response.json();
    if (data.provider !== 'cloudflare' || data.scope !== 'this_gateway_only' || !data.usage || !Array.isArray(data.features) || !data.policy) throw new Error('Invalid statistics');
    return data;
  }

  function render(data) {
    status.textContent = statusMessage(data.state, language);
    content.replaceChildren();
    content.append(node('p', t('Cloudflare · 仅统计已接入统一入口的调用，不包含账户其他项目。',
      'Cloudflare · Calls through this gateway only; other account projects are not included.'), 'ai-quota-muted'));
    const metrics = node('div', '', 'ai-quota-metrics');
    for (const [field, label] of [['requests', t('已预留调用', 'Reserved calls')], ['succeeded', t('成功', 'Succeeded')], ['failed', t('失败', 'Failed')], ['pending', t('待完成／待核实', 'Pending / unconfirmed')]]) {
      const card = node('div'); card.append(node('span', label), node('strong', String(data.usage[field] ?? '—'))); metrics.append(card);
    }
    content.append(metrics);
    content.append(node('p', t(`本站安全预算（保守预留）：${data.usage.reservedUnits} / ${data.siteBudgetUnits ?? '未设定'}。不是 Cloudflare 实际账单用量。`,
      `Site safety budget (conservative reservations): ${data.usage.reservedUnits} / ${data.siteBudgetUnits ?? 'not configured'}. Not actual Cloudflare billed usage.`)));
    content.append(node('p', t('账户真实剩余额度：未核实 · Puter：未接入统计', 'Actual account allowance remaining: unverified · Puter: not tracked'), 'ai-quota-muted'));
    const featureNames = {
      ag_extract: t('协议资料提取', 'Agreement extraction'), ag_review: t('协议资料复核', 'Agreement review'),
      copilot: t('小太阳／业务助手', 'Solar / sales assistant'), roof_review: t('屋顶复核', 'Roof review'),
    };
    const list = node('dl', '', 'ai-quota-features');
    for (const feature of data.features) { list.append(node('dt', featureNames[feature.feature] || feature.feature), node('dd', String(feature.requests))); }
    if (data.features.length) content.append(list);
    else content.append(node('p', t('今天尚无已接入的调用记录。', 'No gateway calls recorded today.')));
    if (data.resetAt) content.append(node('p', t('每日统计重置：', 'Daily statistics reset: ') + new Intl.DateTimeFormat(en ? 'en-MY' : 'zh-CN', {
      timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'medium', timeStyle: 'short',
    }).format(new Date(data.resetAt)) + t('（马来西亚时间）', ' (Malaysia time)'), 'ai-quota-muted'));
    const controls = node('div', '', 'ai-quota-controls');
    for (const [key, label] of [['paused', t('暂停全站 Cloudflare AI', 'Pause site-wide Cloudflare AI')],
      ['requireLogin', t('AI 仅限员工登录使用', 'Require employee login for AI')],['extractEnabled',t('开启 AG 不规则文字识别','Enable AG irregular-text extraction')]]) {
      const row = node('label'); const input = node('input'); input.type = 'checkbox'; input.checked = data.policy[key]; input.dataset.policy = key;
      row.append(input, node('span', label)); controls.append(row);
    }
    const save = node('button', t('确认并保存设置', 'Confirm & save settings')); save.type = 'button';
    save.onclick = async () => {
      if (busy || confirming) return;
      confirming = true;
      let confirmed;
      try { confirmed = await confirmChange(t('确认修改全站 AI 设置？仅影响已接入的 AI，手动填写与文件工具不受影响。',
        'Change site-wide AI settings? Only connected AI is affected. Manual entry and document tools remain available.')); }
      finally { confirming = false; }
      if (!confirmed || destroyed) return;
      const policy = Object.fromEntries([...controls.querySelectorAll('input')].map(input => [input.dataset.policy, input.checked]));
      await load(() => api('/policy', { method: 'PUT', body: JSON.stringify(policy) }));
    };
    controls.append(save); content.append(controls);
    content.append(node('p', t('开关由服务器验证超管权限后执行；仅修改页面按钮不能绕过。',
      'The server verifies Super Admin access before applying settings. Hiding or changing buttons cannot bypass it.'), 'ai-quota-muted'));
  }

  async function load(getData) {
    if (busy || destroyed) return;
    busy = true; panel.setAttribute('aria-busy', 'true');
    panel.querySelectorAll('button,input').forEach(el => el.disabled = true);
    try { const data = await getData(); if (!destroyed) render(data); }
    catch (error) { if (!destroyed) { content.replaceChildren(); status.textContent = error.httpStatus === 403 ? t('后端未确认此账号为启用中的超级管理员，无法读取或修改 AI 设置。请确认账号权限。','The server could not verify an active Super Admin for this account. AI settings are unavailable; check account access.') : t('无法读取后端统计，暂不显示用量或剩余额度。手动工具不受影响。',
      'Server statistics are unavailable. Usage and remaining allowance are not shown. Manual tools are unaffected.'); if (error.httpStatus) status.textContent += ' (HTTP '+error.httpStatus+')'; if(error.supportCode) status.textContent+=' ['+error.supportCode+']'; } }
    finally { busy = false; if (!destroyed) { panel.removeAttribute('aria-busy'); panel.querySelectorAll('button,input').forEach(el => el.disabled = false); } }
  }
  const refresh = () => load(() => api('/usage'));
  refreshButton.onclick = refresh;
  void refresh();
  return { refresh, destroy() { destroyed = true; controller.abort(); container.replaceChildren(); } };
}
