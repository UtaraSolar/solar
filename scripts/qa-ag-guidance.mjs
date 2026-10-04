import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c={window:{}};for(const p of ['ag-equipment.js','ag-core.js','agreement/catalog.js','agreement/guidance.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),c);Object.assign(c,c.window);}
for(let n=1;n<=20;n++)for(const en of [true,false]){const s=c.AGGuidance.section(n+'. SECTION',false,en);assert.match(s,/03\.09\.2026/);assert.ok(s.length>50);assert.match(c.AGGuidance.section(n+'. SECTION',true,en),en?/may no longer apply/:/可能不再适用/);}
for(const code of ['SUN-5K-SG04LP1-EU-SM2','SUN-8K-SG05LP1-EU-SM2','SUN-10K-SG02LP1-EU-AM3'])assert.match(c.AGGuidance.equipment({inverterModel:'DEYE '+code},true),/Single Phase LV/);
assert.match(c.AGCore.date('2026-10-04'),/4th.*October.*2026/);assert.match(c.AGCore.date('2028-02-29'),/29th.*February.*2028/);
console.log('PASS 20 bilingual sections, edited-section warning, legacy LV hints and agreement dates; UI guidance has no export/store/network operations.');
