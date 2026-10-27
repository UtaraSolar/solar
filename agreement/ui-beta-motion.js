/* Beta presentation only: never reads or writes form values or draft storage. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),running=new Set();
 function play(element,frames,options){
  if(reduced.matches||!element||!element.animate)return;
  const animation=element.animate(frames,options);running.add(animation);
  animation.finished.catch(()=>{}).finally(()=>running.delete(animation));
 }
 function reveal(panel){
  play(panel,[{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
  panel.querySelectorAll('.field').forEach((field,index)=>play(field,[{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,delay:Math.min(index,7)*24,easing:'ease-out'}));
 }
 document.querySelectorAll('[data-panel]').forEach(panel=>{
  new MutationObserver(records=>{if(records.some(r=>r.attributeName==='hidden')&&!panel.hidden)reveal(panel)}).observe(panel,{attributes:true,attributeFilter:['hidden']});
 });
 document.querySelectorAll('.intro,.steps,.summary').forEach((element,index)=>play(element,[{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:360,delay:index*55,easing:'ease-out'}));
 document.addEventListener('toggle',event=>{
  const element=event.target;
  if(element instanceof HTMLDetailsElement&&element.open)play(element,[{opacity:.6},{opacity:1}],{duration:240,easing:'ease-out'});
 },true);
 document.addEventListener('pointerdown',event=>{
  const button=event.target.closest('button');if(!button||button.disabled)return;
  play(button,[{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});
 },{passive:true});
 reduced.addEventListener('change',()=>{if(reduced.matches)for(const animation of running)animation.cancel()});
})();
