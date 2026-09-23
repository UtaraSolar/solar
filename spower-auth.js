(function(){
  const $=id=>document.getElementById(id);
  const auth=$('kbAuth'), loginTab=$('kbSwLogin'), regTab=$('kbSwReg');
  if(!auth||!loginTab||!regTab)return;
  function sync(){
    const active=!auth.classList.contains('v2-hide');
    document.body.classList.toggle('sp-auth-active',active);
    const login=loginTab.classList.contains('on');
    loginTab.setAttribute('aria-selected',String(login));
    regTab.setAttribute('aria-selected',String(!login));
    loginTab.tabIndex=login?0:-1;regTab.tabIndex=login?-1:0;
  }
  [loginTab,regTab].forEach(tab=>tab.addEventListener('click',()=>requestAnimationFrame(sync)));
  new MutationObserver(sync).observe(auth,{attributes:true,subtree:true,attributeFilter:['class']});
  [['kbLoginReveal','kbLoginPw'],['kbRegReveal','kbRegPw']].forEach(([buttonId,inputId])=>{
    const button=$(buttonId),input=$(inputId);if(!button||!input)return;
    button.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';button.textContent=show?'隐藏':'显示';button.setAttribute('aria-label',show?'隐藏密码':'显示密码');input.focus()});
  });
  [['kbLoginForm','kbLoginBtn'],['kbRegForm','kbRegBtn']].forEach(([formId,buttonId])=>{
    const form=$(formId),button=$(buttonId);if(!form||!button)return;
    form.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();button.click()}});
  });
  sync();
  if((location.hostname==='127.0.0.1'||location.hostname==='localhost')&&new URLSearchParams(location.search).get('auth-preview')==='1'){
    const preview=()=>{
      document.querySelectorAll('.tab-content').forEach(node=>node.classList.remove('active'));
      $('kbTab')?.classList.add('active');$('kbSetup')?.classList.add('v2-hide');
      auth.classList.remove('v2-hide');$('kbMain')?.classList.add('v2-hide');sync();
    };
    preview();setTimeout(preview,500);setTimeout(preview,1600);
  }
})();
