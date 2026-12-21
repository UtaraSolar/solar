(() => {
  const observer = new MutationObserver(mount);
  observer.observe(document.body, { childList: true, subtree: true });
  mount();

  function mount() {
    const explain = document.getElementById('clauseExplanations');
    if (!explain) return;
    observer.disconnect();
    const actions = document.createElement('div');
    actions.className = 'ag-vote-actions';
    explain.before(actions);
    actions.append(explain);

    const button = document.createElement('button');
    const dialog = document.createElement('dialog');
    const header = document.createElement('header');
    const title = document.createElement('strong');
    const close = document.createElement('button');
    const frame = document.createElement('iframe');
    button.type = close.type = 'button';
    button.id = 'ag-update-vote';
    button.setAttribute('aria-haspopup', 'dialog');
    dialog.id = 'ag-vote-dialog';
    title.id = 'ag-vote-heading';
    dialog.setAttribute('aria-labelledby', title.id);
    frame.title = 'Update vote';
    header.append(title, close);
    dialog.append(header, frame);
    actions.append(button);
    document.body.append(dialog);

    const english = () => document.documentElement.lang.startsWith('en');
    const refresh = () => {
      button.textContent = english() ? 'Pick what’s next' : '下一版，你来选';
      title.textContent = english() ? 'Which update would help you most?' : '你最想要哪项更新？';
      close.textContent = english() ? 'Close' : '关闭';
    };
    refresh();
    new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    button.onclick = () => {
      const url = 'https://spower-tools.pages.dev/?embed=1&lang=' + (english() ? 'en' : 'zh');
      if (frame.src !== url) frame.src = url;
      dialog.showModal();
      close.focus();
    };
    close.onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => button.focus());
  }
})();
