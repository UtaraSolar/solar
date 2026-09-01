import page from './site.js';
import client from './client-simple.js';
import localeFix from './locale-fix.js';

// Keep the designed page separate from its small interaction corrections.
// The first calculation must seed the sliders with the recommended values;
// afterwards the visitor's slider changes must remain under their control.
export default page
  // V23.5 tariff update: AFA is RM0.038. This is a public estimate, not a quote.
  .replaceAll('+.0259)', '+.038)')
  .replace(
    "$('go').onclick=function(){shown=true;var x=calc();$('panelrange').value=x.p;$('batteryrange').value=x.b;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
    "$('go').onclick=function(){var x=calc();$('panelrange').value=x.auto;$('batteryrange').value=(x.auto>=25||+$('day').value>=50)?2:1;shown=true;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
  )
  .replace("if(shown){$('panelrange').value=x.p;$('batteryrange').value=x.b}", '')
  .replace('id="batteryrange" type="range" min="0" max="8"', 'id="batteryrange" type="range" min="0" max="2"')
  .replace(
    '<div class="field"><label id="phaselabel">',
    '<div class="field afaField"><label id="afaLabel">AFA 附加费（RM/kWh）</label><div class="afaInput">RM <input id="afa" type="number" min="0" max="1" step="0.0001" value="0.038"></div></div><div class="field"><label id="phaselabel">',
  )
  .replace(
    '<div class="notice" id="notice"></div>',
    '<section class="assessment"><div><small id="priceLabel"></small><strong id="priceValue"></strong><p id="priceNote"></p></div><div class="assessmentSeal">☀<span id="assessmentSeal">初步评估</span></div></section><div class="notice" id="notice"></div>',
  )
  .replace('<div class="eyebrow">LIVE SOLAR POSSIBILITY</div>', '<div class="eyebrow" id="resultKicker">LIVE SOLAR POSSIBILITY</div>')
  .replace('<small>655W per panel</small>', '<small id="panelSpec">655W per panel</small>')
  .replace('<small>16.076 kWh each · 14.4 kWh usable</small>', '<small id="batterySpec">16.076 kWh each · 14.4 kWh usable</small>')
  .replace(
    '</style></head>',
    '<style>.fields{grid-template-columns:1.2fr .8fr .9fr .9fr 1.15fr}.afaInput{font-size:15px;font-weight:850;color:#f6d980}.afaInput input{width:68%;border:0;background:transparent;color:var(--ink);outline:0;font:900 20px inherit}.assessment{display:flex;justify-content:space-between;align-items:center;gap:20px;margin:0 13px 13px;padding:18px 20px;border:1px solid #ffd15b4d;border-radius:16px;background:linear-gradient(105deg,#352a0c,#171d17 55%,#101820)}.assessment small{display:block;color:#f7d970;font-size:11px;font-weight:950;letter-spacing:.1em}.assessment strong{display:block;margin:5px 0;font-size:31px;letter-spacing:-.065em;color:#fff4c2}.assessment p{max-width:680px;margin:0;color:#c6cbd2;font-size:12px;line-height:1.55}.assessmentSeal{display:grid;place-items:center;flex:0 0 86px;width:86px;aspect-ratio:1;border:1px solid #dcff5870;border-radius:50%;background:#dcff5810;color:#dcff58;font-size:28px}.assessmentSeal span{margin-top:-12px;font-size:10px;font-weight:900;color:#f5ffc7}.compareToggle{margin:0 13px 13px;width:calc(100% - 26px);border:1px solid #d9ff5f70;border-radius:13px;background:#d9ff5f;color:#10140a;padding:14px;font-weight:950;font-size:15px;cursor:pointer}.compare{display:none;margin:0 13px 13px;padding:18px;border:1px solid #8298dc4f;border-radius:16px;background:linear-gradient(135deg,#121b2e,#171a23)}.compare.show{display:block;animation:compareIn .32s ease both}.compare h4{margin:0;color:#f6f8ff;font-size:18px}.compare p{margin:6px 0 15px;color:#abb6c9;font-size:13px}.compareGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.compareCard{padding:15px;border:1px solid #ffffff18;border-radius:13px;background:#0d121d}.compareCard.best{border-color:#d9ff5f78;background:linear-gradient(145deg,#1a2412,#111914)}.compareCard b{display:block;color:#d9ff5f;font-size:12px;letter-spacing:.08em}.compareCard strong{display:block;margin:7px 0;color:#fff;font-size:24px}.compareCard span{display:block;margin-top:5px;color:#aeb8c9;font-size:12px}.compareControls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.compareControl{padding:12px;border-radius:12px;background:#0d121d}.compareControl label{display:flex;justify-content:space-between;color:#d9e0ef;font-size:12px;font-weight:800}.compareControl output{color:#d9ff5f}.compareControl input{width:100%;margin-top:10px;accent-color:#d9ff5f}@keyframes compareIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media(max-width:820px){.fields{grid-template-columns:1fr 1fr}.afaField{grid-column:span 2}}@media(max-width:620px){.assessment{padding:16px;align-items:flex-start}.assessment strong{font-size:28px}.assessmentSeal{flex-basis:60px;width:60px;font-size:21px}.assessmentSeal span{font-size:8px}.compareGrid,.compareControls{grid-template-columns:1fr}}</style></head>',
  )
  .replace(
    '</body>',
    `<script>
      (function(){
        usage = function(bill){
          var afa = +$('afa').value;
          if(!isFinite(afa) || afa < 0 || afa > 1) afa = 0.038;
          function rate(base){
            var raw = bill / base, above = raw - 1500;
            var cost = 1500 * base + above * base * 1.08;
            return cost / raw;
          }
          var low = rate(((.2703 + .0455 + .1285) * 1.016) + afa), k = bill / low;
          if(k <= 1500) return {k:k, rate:low};
          var high = rate(((.3703 + .0455 + .1285) * 1.016) + afa);
          return {k:bill / high, rate:high};
        };
        var baseRender = render;
        render = function(){
          baseRender();
          if(!shown) return;
          var x = calc();
          var tier = x.kwp <= 6.5 ? 1 : x.kwp <= 12 ? 2 : x.kwp <= 18 ? 3 : 4;
          if(x.b >= 2 && tier < 4) tier += 1;
          var priceBand = 'RM' + tier + 'x,xxx' + (tier === 4 ? '+' : '');
          var conservativeSave = Math.min(x.bill, x.save * (x.b >= 2 ? 0.93 : 0.888));
          var ratio = x.gen / x.u;
          var grade = ratio >= 0.75 && ratio <= 1.08 ? 'A' : 'B';
          var priceLabel = lang === 'zh' ? 'SPOWER 初步适配评估 · ' + grade : lang === 'ms' ? 'PENILAIAN AWAL SPOWER · ' + grade : 'SPOWER EARLY-FIT ASSESSMENT · ' + grade;
          var priceNote = lang === 'zh'
            ? '根据您填写的用电资料得出的初步预算范围；最终方案将按屋顶条件与实际需求确认。'
            : lang === 'ms'
              ? 'Julat bajet awal berdasarkan maklumat penggunaan yang anda isi; cadangan akhir akan disahkan mengikut keadaan bumbung dan keperluan sebenar.'
              : 'An early budget range based on the electricity details you entered; the final system is confirmed after roof and usage review.';
          $('priceLabel').textContent = priceLabel;
          $('priceValue').textContent = priceBand;
          $('priceNote').textContent = priceNote;
          $('assessmentSeal').textContent = lang === 'zh' ? '初步评估' : lang === 'ms' ? 'Penilaian awal' : 'Early fit';
          $('saving').textContent = 'RM' + Math.round(conservativeSave).toLocaleString();
          $('annual').textContent = 'RM' + Math.round(conservativeSave * 12).toLocaleString() + ' / year';
          $('after').textContent = 'RM' + Math.round(x.bill - conservativeSave).toLocaleString();
          $('notice').textContent = lang === 'zh'
            ? '✓ ' + grade + ' 级初步适配：已按保守用电时段估算。屋顶朝向、遮挡、安装面积与现场电表仍须由顾问确认。'
            : lang === 'ms'
              ? '✓ Padanan awal ' + grade + ': anggaran menggunakan corak penggunaan konservatif. Arah bumbung, teduhan, ruang dan meter perlu disahkan oleh penasihat.'
              : '✓ ' + grade + ' early fit: estimated with a conservative usage profile. Roof direction, shading, space and meter must be confirmed by an adviser.';
        };
        document.querySelector('.contact').insertAdjacentHTML('beforebegin',
          '<button class="compareToggle" id="compareToggle" type="button"></button><section class="compare" id="compare"><h4 id="compareTitle"></h4><p id="compareCopy"></p><div class="compareGrid"><article class="compareCard"><b id="compareALabel"></b><strong id="compareAKwp"></strong><span id="compareAPanels"></span><span id="compareASaving"></span><span id="compareAGeneration"></span></article><article class="compareCard best"><b id="compareBLabel"></b><strong id="compareBKwp"></strong><span id="compareBPanels"></span><span id="compareBSaving"></span><span id="compareBGeneration"></span></article></div><div class="compareControls"><div class="compareControl"><label><span id="comparePanelsLabel"></span><output id="comparePanelsValue"></output></label><input id="comparePanels" type="range" min="1" max="80"></div><div class="compareControl"><label><span id="compareBatteryLabel"></span><output id="compareBatteryValue"></output></label><input id="compareBattery" type="range" min="0" max="2"></div></div></section>'
        );
        function compareText(){
          return lang === 'zh' ? {toggle:'↔ 比较两个方案',title:'方案对比',copy:'比较目前的推荐与您可自行调整的第二个方案。',a:'当前方案',b:'方案 B（可调整）',panels:'太阳板',battery:'电池',saving:'预计月省',generation:'预计月发电',unitP:'片',unitB:'台'}
            : lang === 'ms' ? {toggle:'↔ Bandingkan dua pilihan',title:'Perbandingan sistem',copy:'Bandingkan cadangan semasa dengan pilihan kedua yang boleh anda laras.',a:'Cadangan semasa',b:'Pilihan B (boleh laras)',panels:'Panel solar',battery:'Bateri',saving:'Jimat bulanan',generation:'Janaan bulanan',unitP:'panel',unitB:'unit'}
            : {toggle:'↔ Compare two options',title:'System comparison',copy:'Compare your current recommendation with a second option you can adjust.',a:'Current recommendation',b:'Option B (adjustable)',panels:'Solar panels',battery:'Battery',saving:'Est. monthly saving',generation:'Est. monthly generation',unitP:'panels',unitB:'units'};
        }
        function comparisonScenario(p,b){
          var bill=+$('bill').value||1,sun=stateMap[$('state').value]||3.2,u=usage(bill),day=+$('day').value/100,kwp=p*.655,f=curves[sun].map(function(v){return v/100*kwp}),dayH=u.k*day/30/12,gen=f.reduce(function(a,v){return a+v},0),sur=f.map(function(v){return v-dayH}).filter(function(v){return v>0}).reduce(function(a,v){return a+v},0),self=gen-sur,offset=Math.min(b*14.4,sur),exportD=Math.max(0,gen-self-offset),save=Math.min(bill,(self+offset)*30*u.rate+exportD*.3703*30);
          return {p:p,b:b,kwp:kwp,save:save,gen:gen*30};
        }
        function renderCompare(){
          var t=compareText(),a=calc(),b=comparisonScenario(+$('comparePanels').value||a.p,+$('compareBattery').value||0);
          $('compareToggle').textContent=t.toggle;$('compareTitle').textContent=t.title;$('compareCopy').textContent=t.copy;$('compareALabel').textContent=t.a;$('compareBLabel').textContent=t.b;
          $('compareAKwp').textContent=a.kwp.toFixed(2)+' kWp';$('compareBKwp').textContent=b.kwp.toFixed(2)+' kWp';
          $('compareAPanels').textContent=a.p+' '+t.unitP+' · '+a.b+' '+t.unitB;$('compareBPanels').textContent=b.p+' '+t.unitP+' · '+b.b+' '+t.unitB;
          $('compareASaving').textContent=t.saving+': RM'+Math.round(a.save).toLocaleString();$('compareBSaving').textContent=t.saving+': RM'+Math.round(b.save).toLocaleString();
          $('compareAGeneration').textContent=t.generation+': '+Math.round(a.gen).toLocaleString()+' kWh';$('compareBGeneration').textContent=t.generation+': '+Math.round(b.gen).toLocaleString()+' kWh';
          $('comparePanelsLabel').textContent=t.panels;$('compareBatteryLabel').textContent=t.battery;$('comparePanelsValue').textContent=b.p+' '+t.unitP;$('compareBatteryValue').textContent=b.b+' '+t.unitB;
        }
        function seedCompare(){var a=calc();$('comparePanels').value=Math.min(80,a.p+2);$('compareBattery').value=a.b===2?1:Math.min(2,a.b+1);renderCompare()}
        var baseRenderForCompare=render;
        render=function(){baseRenderForCompare();renderCompare()};
        var baseGo=$('go').onclick;
        $('go').onclick=function(){baseGo();seedCompare()};
        $('compareToggle').onclick=function(){var box=$('compare');box.classList.toggle('show');if(box.classList.contains('show'))renderCompare()};
        $('comparePanels').oninput=renderCompare;$('compareBattery').oninput=renderCompare;
        seedCompare();
        $('panelrange').oninput = render;
        $('batteryrange').oninput = render;
        $('afa').oninput = render;
      })();
    </script></body>`,
  )
  // All recommendation math now runs in the Worker endpoint.  The browser
  // receives only rounded assessment results and never the calculation chain.
  .replace(/<script>[\s\S]*<\/script><\/body>/, '<script>'+client+'\n'+localeFix+'</script></body>')
  // Mobile is a first-class layout: one clear column, reachable actions and
  // no clipped header, cards or comparison controls on narrow phones.
  .replace('</head>', `<style>
    @media(max-width:620px){
      html{overflow-x:hidden}body{padding-bottom:max(16px,env(safe-area-inset-bottom))}.wrap{width:calc(100% - 20px)}
      .top{height:auto;min-height:64px;padding:10px 0;gap:8px}.logo{width:112px;min-width:0}.lang{gap:4px}.lang button{padding:7px 8px;font-size:10px}
      .hero{padding:20px 0 18px}.sunbox{height:170px;margin-bottom:-4px}.sun{width:112px}.orbit{width:202px}.sunnote{bottom:3px;font-size:10px;padding:7px 9px}
      .hero h1{font-size:clamp(35px,11vw,45px);line-height:.98;margin:11px 0}.hero p{font-size:14px;line-height:1.6}.calculator{margin:4px 0 34px;border-radius:20px}
      .intro{padding:18px 16px 12px}.intro h2{font-size:25px}.intro p{font-size:13px;line-height:1.55}.step{padding:11px 16px;font-size:12px}
      .fields{grid-template-columns:1fr;padding:10px;gap:9px}.field,.field:first-child,.field:last-child,.afaField{grid-column:span 1;padding:13px}.field label{margin-bottom:7px}.bill{font-size:20px}.bill input{font-size:27px}
      .go{width:calc(100% - 20px);margin:0 10px 12px;padding:15px 12px}.result{margin:0 10px 14px;border-radius:17px}.resulthead{padding:17px 16px}.resulthead h3{font-size:25px}.tag{float:none;display:inline-block;margin-bottom:9px;padding:6px 9px}
      .stats{grid-template-columns:1fr 1fr}.stat{padding:14px 12px;min-width:0}.stat small{font-size:11px;line-height:1.35}.stat strong{font-size:24px;white-space:nowrap}.stat span{font-size:11px;line-height:1.35}
      .adjust{padding:10px;gap:9px}.adjustbox{padding:14px}.assessment{margin:0 10px 10px;padding:15px;gap:10px;border-radius:14px}.assessment p{font-size:11px}.assessmentSeal{display:none}
      .compareToggle{width:calc(100% - 20px);margin:0 10px 10px;padding:13px 10px;font-size:14px}.compare{margin:0 10px 10px;padding:14px;border-radius:14px}.compare h4{font-size:17px}.compare p{font-size:12px}.compareCard{padding:13px}.compareCard strong{font-size:22px}.compareControls{gap:9px}.compareControl{padding:11px}
      .notice{margin:0 10px 10px;padding:11px 12px;font-size:12px}.contact{padding:16px}.contact strong{font-size:15px}.contact p{font-size:12px}.wa{min-height:48px;font-size:15px}.trust{margin-bottom:28px}.trust article{padding:16px}
    }
    @media(max-width:360px){.logo{width:98px}.lang button{padding:6px;font-size:9px}.hero h1{font-size:34px}.stats{grid-template-columns:1fr}.sunbox{height:152px}}
  </style></head>`)
  .replace('</head>', `<style>
    :root{--bg:#090d14;--card:#111722;--card2:#161f2c;--ink:#f7f7f0;--muted:#a9b0ba;--lime:#dcff58;--gold:#ffd15b;--green:#3ed183;--line:#ffffff17}
    body{background:radial-gradient(ellipse 60% 35% at 90% 0,#486f1d42,transparent 68%),radial-gradient(ellipse 50% 30% at 0 52%,#712f4526,transparent 70%),var(--bg);color:var(--ink)}
    .sunbox{display:none}.wrap{width:min(1080px,calc(100% - 32px))}.hero{grid-template-columns:1fr;min-height:0;padding:56px 0 28px;gap:0}.hero h1{max-width:720px;font-size:clamp(38px,6vw,64px);letter-spacing:-.07em;line-height:1.02;margin:12px 0}.hero h1 i{color:var(--lime);font-style:normal}.hero p{max-width:600px;font-size:16px;line-height:1.7}.calculator{margin:12px 0 44px;background:linear-gradient(145deg,#151d28,#0c1119);border-color:var(--line);border-radius:22px;box-shadow:0 28px 90px #0007}.intro{padding:26px 28px 18px}.steps{border-color:var(--line);background:transparent}.step{padding:14px 20px;border-color:var(--line)}.fields{grid-template-columns:1.2fr .8fr .9fr 1.15fr;padding:18px;background:transparent}.afaField{display:none}.field{border-color:#ffffff12;background:#0a0f17;border-radius:14px}.field label{color:#bec4cd}.bill,.bill input{color:var(--ink)}.go{background:var(--lime);color:#172009;border-radius:13px;box-shadow:none}.go:hover{transform:none;box-shadow:none}
    .result{background:#0b1119;border-color:#dcff5860;border-radius:18px}.result>.resulthead,.result>.stats,.result>.adjust,.result>.assessment,.result>.notice{display:none}.compare{display:none;margin:0 13px 13px;padding:22px;border:1px solid #8298dc4f;border-radius:18px;background:linear-gradient(135deg,#121b2e,#171a23)}.compare.show{display:block}.compare h4{color:#f6f8ff;font-size:22px}.compare p{color:#abb6c9;line-height:1.55}.compareGrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.optionCard{min-width:0;padding:18px;border:1px solid #ffffff18;border-radius:15px;background:#0d121d;color:#fff}.optionCard.featured{border:2px solid #d9ff5f78;background:linear-gradient(145deg,#1a2412,#111914)}.optionCard .optionName,.optionCard.featured .optionName{color:#d9ff5f;font-size:13px;font-weight:900;letter-spacing:.03em}.optionCard strong{display:block;margin:10px 0;color:#fff;font-size:27px;letter-spacing:-.05em}.optionCard span{display:block;margin:7px 0;color:#aeb8c9;font-size:13px}.optionSave{display:flex;justify-content:space-between;align-items:end;margin:16px 0 10px;padding:12px 0;border-top:1px solid #ffffff18;border-bottom:1px solid #ffffff18}.optionSave small{color:#aeb8c9;font-weight:750}.optionSave b{color:#d9ff5f;font-size:22px;letter-spacing:-.04em}.contact{background:#dcff580b;border-top:1px solid #ffffff12}.contact p{color:var(--muted)}.wa{background:var(--green);color:#062917;box-shadow:none}.trust{gap:12px}.trust article{background:#ffffff03;border-color:var(--line)}.trust b{color:var(--gold)}.trust h3{color:var(--ink)}.trust p{color:var(--muted)}.foot{border-color:var(--line);color:#7e8791}
    @media(max-width:620px){.wrap{width:calc(100% - 20px)}.top{min-height:62px}.logo{width:112px}.hero{padding:29px 0 18px}.hero h1{font-size:clamp(35px,10.5vw,45px)}.hero p{font-size:14px}.calculator{border-radius:18px;margin-bottom:30px}.intro{padding:20px 16px 12px}.intro h2{font-size:25px}.steps{grid-template-columns:1fr}.step{padding:11px 16px;border-right:0;border-bottom:1px solid var(--line)}.step:last-child{border-bottom:0}.fields{grid-template-columns:1fr;padding:10px;gap:9px}.field,.field:first-child,.field:last-child{grid-column:span 1;padding:13px}.compare{margin:0 10px 10px;padding:16px;border-radius:15px}.compareGrid{grid-template-columns:1fr}.optionCard{padding:16px}.optionCard strong{font-size:25px}.contact{padding:17px}.wa{min-height:48px}.trust{margin-bottom:25px}}
  </style></head>`);
