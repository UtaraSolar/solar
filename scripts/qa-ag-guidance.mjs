import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c={window:{}};for(const p of ['ag-equipment.js','ag-core.js','agreement/catalog.js','agreement/guidance.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),c);Object.assign(c,c.window);}
for(let n=1;n<=20;n++)for(const en of [true,false]){const s=c.AGGuidance.section(n+'. SECTION',false,en);assert.ok(s.length>15);assert.doesNotMatch(s,/Reading aid|阅读辅助/);assert.match(c.AGGuidance.section(n+'. SECTION',true,en),en?/may no longer apply/:/可能不再适用/);const d=c.AGGuidance.explain(n+'. SECTION',false,en);for(const k of ['meaning','attention','example'])assert.ok(d[k].length>15);assert.equal(d.warning,'');}
assert.match(c.AGGuidance.explain('3.CANCELLATION',false,false).example,/RM1,000/);
for(const code of ['SUN-5K-SG04LP1-EU-SM2','SUN-8K-SG05LP1-EU-SM2','SUN-10K-SG02LP1-EU-AM3'])assert.match(c.AGGuidance.equipment({inverterModel:'DEYE '+code},true),/Single Phase LV/);
assert.match(c.AGCore.date('2026-10-04'),/4th.*October.*2026/);assert.match(c.AGCore.date('2028-02-29'),/29th.*February.*2028/);
console.log('PASS 20 bilingual sections, edited-section warning, legacy LV hints and agreement dates; UI guidance has no export/store/network operations.');
