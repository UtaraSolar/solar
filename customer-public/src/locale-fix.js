export default String.raw`
// Keep every customer-facing calculator label in the selected language.
// This is deliberately a presentation layer: no calculation inputs or logic
// are changed here.
(function(){
  function words(){
    if(lang==='zh')return {afa:'AFA 附加费（RM/kWh）',result:'太阳能初步方案',panel:'每片',each:'每台',usable:'可用',month:'／月',year:'年',sun:'小时日照曲线'};
    if(lang==='ms')return {afa:'Caj AFA (RM/kWh)',result:'CADANGAN SOLAR AWAL',panel:'setiap panel',each:'setiap unit',usable:'boleh guna',month:' / bulan',year:'tahun',sun:'jam profil cahaya'};
    return {afa:'AFA surcharge (RM/kWh)',result:'EARLY SOLAR OPTIONS',panel:'per panel',each:'each',usable:'usable',month:' / month',year:'year',sun:'hour sunshine profile'};
  }
  function set(id,value){var node=$(id);if(node)node.textContent=value}
  function applyStatic(x){
    var t=words();
    set('afaLabel',t.afa);set('resultKicker',t.result);
    set('panelSpec','655W '+t.panel);
    set('batterySpec','16.076 kWh '+t.each+' · 14.4 kWh '+t.usable);
    if(!x)return;
    var state=$('state').value;
    set('sunnote',state+' · '+x.sun+' '+t.sun);
    set('tag',state+' · '+x.sun+' '+t.sun);
    set('capacity',x.b?(x.b*14.4).toFixed(1)+' kWh '+t.usable:'—');
    set('annual',fmt(x.save*12)+' / '+t.year);
    set('generation',Math.round(x.gen).toLocaleString()+' kWh'+t.month);
  }
  var originalRender=render;
  render=function(x){originalRender(x);applyStatic(x)};
  var originalTranslate=translate;
  translate=function(){originalTranslate();applyStatic(current)};
  applyStatic(current);
})();
`;
