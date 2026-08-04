import page from './site.js';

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
  .replace(
    '</style></head>',
    '<style>.fields{grid-template-columns:1.2fr .8fr .9fr .9fr 1.15fr}.afaInput{font-size:15px;font-weight:850;color:#f6d980}.afaInput input{width:68%;border:0;background:transparent;color:var(--ink);outline:0;font:900 20px inherit}.assessment{display:flex;justify-content:space-between;align-items:center;gap:20px;margin:0 13px 13px;padding:18px 20px;border:1px solid #ffd15b4d;border-radius:16px;background:linear-gradient(105deg,#352a0c,#171d17 55%,#101820)}.assessment small{display:block;color:#f7d970;font-size:11px;font-weight:950;letter-spacing:.1em}.assessment strong{display:block;margin:5px 0;font-size:31px;letter-spacing:-.065em;color:#fff4c2}.assessment p{max-width:680px;margin:0;color:#c6cbd2;font-size:12px;line-height:1.55}.assessmentSeal{display:grid;place-items:center;flex:0 0 86px;width:86px;aspect-ratio:1;border:1px solid #dcff5870;border-radius:50%;background:#dcff5810;color:#dcff58;font-size:28px}.assessmentSeal span{margin-top:-12px;font-size:10px;font-weight:900;color:#f5ffc7}@media(max-width:820px){.fields{grid-template-columns:1fr 1fr}.afaField{grid-column:span 2}}@media(max-width:620px){.assessment{padding:16px;align-items:flex-start}.assessment strong{font-size:28px}.assessmentSeal{flex-basis:60px;width:60px;font-size:21px}.assessmentSeal span{font-size:8px}}</style></head>',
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
        $('panelrange').oninput = render;
        $('batteryrange').oninput = render;
        $('afa').oninput = render;
      })();
    </script></body>`,
  );
