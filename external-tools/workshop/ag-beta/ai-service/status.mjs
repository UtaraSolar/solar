const COPY = {
  ready: ['AI 可以使用', 'AI is available'],
  unconfigured: ['AI 尚未开放，请先使用手动工具。', 'AI is not enabled yet. Please use the manual tools.'],
  quota_exhausted: ['今日免费 AI 额度已用完，请在额度恢复后再试。', 'The daily free AI allowance is exhausted. Please try after it resets.'],
  site_limit: ['今日本站 AI 用量已达安全上限，请稍后再试。', 'The site has reached its daily AI safety limit. Please try after the reset.'],
  maintenance: ['AI 维护中，暂时无法使用。', 'AI is temporarily paused for maintenance.'],
  login_required: ['请使用员工账号登录后使用 AI。', 'Please sign in with your employee account to use AI.'],
  rate_limited: ['操作太频繁，请稍后再试。', 'Too many requests. Please try again later.'],
  busy: ['AI 服务繁忙，请稍后再试。', 'AI is busy. Please try again later.'],
  timeout: ['AI 请求超时，未自动重试。请检查后再试。', 'AI timed out. It was not retried automatically. Please review before retrying.'],
  duplicate: ['这次请求已提交，未重复调用 AI。', 'This request was already submitted. AI was not called again.'],
  unavailable: ['AI 暂时无法使用，请稍后再试。', 'AI is temporarily unavailable. Please try again later.'],
  failed: ['AI 请求未完成，请稍后再试。', 'The AI request did not complete. Please try again later.'],
};

export function statusMessage(state, language = 'zh') {
  const en = language === 'en';
  const message = (COPY[state] || COPY.unavailable)[en ? 1 : 0];
  return state === 'ready' ? message : message + (en
    ? ' Manual entry and existing document tools remain available.'
    : ' 手动填写和现有文件工具仍可使用。');
}
