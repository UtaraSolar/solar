import page from './site.js';

// Keep the designed page separate from its small interaction corrections.
// The first calculation must seed the sliders with the recommended values;
// afterwards the visitor's slider changes must remain under their control.
export default page
  .replace(
    "$('go').onclick=function(){shown=true;var x=calc();$('panelrange').value=x.p;$('batteryrange').value=x.b;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
    "$('go').onclick=function(){var x=calc();$('panelrange').value=x.auto;$('batteryrange').value=x.autoB;shown=true;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
  )
  .replace("if(shown){$('panelrange').value=x.p;$('batteryrange').value=x.b}", '');
