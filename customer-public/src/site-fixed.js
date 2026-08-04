import page from './site.js';

// Keep the designed page separate from its small interaction corrections.
// The first calculation must seed the sliders with the recommended values;
// afterwards the visitor's slider changes must remain under their control.
export default page
  .replace(
    "$('go').onclick=function(){shown=true;var x=calc();$('panelrange').value=x.p;$('batteryrange').value=x.b;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
    "$('go').onclick=function(){var x=calc();$('panelrange').value=x.auto;$('batteryrange').value=(x.auto>=25||+$('day').value>=50)?2:1;shown=true;$('result').classList.add('show');render();$('result').scrollIntoView({behavior:'smooth',block:'center'})};",
  )
  .replace("if(shown){$('panelrange').value=x.p;$('batteryrange').value=x.b}", '')
  .replace('id="batteryrange" type="range" min="0" max="8"', 'id="batteryrange" type="range" min="0" max="2"')
  .replace(
    '<div class="notice" id="notice"></div>',
    '<div class="priceband"><small id="priceLabel"></small><strong id="priceValue"></strong><span id="priceNote"></span></div><div class="notice" id="notice"></div>',
  )
  .replace(
    '</style></head>',
    '<style>.priceband{display:grid;grid-template-columns:auto auto 1fr;gap:11px;align-items:center;margin:0 13px 13px;padding:13px 15px;border:1px solid #ffd15b4d;border-radius:13px;background:linear-gradient(100deg,#ffd15b12,#ffffff03)}.priceband small{color:#f6d980;font-weight:900;letter-spacing:.06em}.priceband strong{font-size:22px;color:#fff3bf;letter-spacing:-.04em}.priceband span{color:var(--muted);font-size:12px;line-height:1.45}@media(max-width:620px){.priceband{grid-template-columns:1fr}.priceband strong{font-size:27px}}</style></head>',
  )
  .replace(
    '</body>',
    `<script>
      (function(){
        var baseRender = render;
        render = function(){
          baseRender();
          if(!shown) return;
          var x = calc();
          var inverter = phase === 'single'
            ? (x.kwp <= 5 ? 4600 : x.kwp <= 8 ? 5600 : 6600)
            : (x.kwp <= 8 ? 7500 : x.kwp <= 12 ? 7800 : x.kwp <= 15 ? 8600 : 12100);
          var equipment = x.p * 1100 + inverter;
          var prefix = Math.floor(equipment / 1000);
          var conservativeSave = Math.min(x.bill, x.save * (x.b >= 2 ? 0.93 : 0.888));
          var ratio = x.gen / x.u;
          var grade = ratio >= 0.75 && ratio <= 1.08 ? 'A' : 'B';
          var priceLabel = lang === 'zh' ? 'SPOWER 初步适配评估 · ' + grade : lang === 'ms' ? 'PENILAIAN AWAL SPOWER · ' + grade : 'SPOWER EARLY-FIT ASSESSMENT · ' + grade;
          var priceNote = lang === 'zh'
            ? '面板＋逆变器约 RM' + prefix + ',xxx；电池加配 RM7,500／台。仅供初步比较，现场勘察后确认。'
            : lang === 'ms'
              ? 'Panel + inverter sekitar RM' + prefix + ',xxx; bateri tambahan RM7,500 setiap unit. Tertakluk kepada semakan tapak.'
              : 'Panels + inverter about RM' + prefix + ',xxx; add RM7,500 per battery. Confirmed after site assessment.';
          $('priceLabel').textContent = priceLabel;
          $('priceValue').textContent = 'RM' + prefix + ',xxx';
          $('priceNote').textContent = priceNote;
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
      })();
    </script></body>`,
  );
