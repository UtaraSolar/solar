/* Presentation only: no form writes, storage, requests, or export hooks. */
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stagger=()=>document.querySelectorAll('.fields').forEach(group=>{
    Array.from(group.children).forEach((field,index)=>field.style.setProperty('--ag-order',index));
  });
  stagger();
  document.addEventListener('pointerdown',event=>{
    const button=event.target.closest('button');
    if(!button||button.disabled||reduced.matches)return;
    button.classList.remove('ag-tap');
    void button.offsetWidth;
    button.classList.add('ag-tap');
  },{passive:true});
  document.addEventListener('animationend',event=>{
    if(event.animationName==='agTap')event.target.classList.remove('ag-tap');
  });
})();
