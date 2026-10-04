import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c={window:{}};for(const p of ['ag-equipment.js','ag-core.js','agreement/catalog.js','agreement/commercial.js','agreement/import-model.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),c);Object.assign(c,c.window);}
let seed=17012;const pick=a=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a[seed%a.length];};
const entries=c.AGCatalog.entries,inverters=entries.filter(e=>e.field==='inverterModel'),batteries=entries.filter(e=>e.field==='batteryModel'),pcs=entries.filter(e=>e.field==='pcsModel');
for(let i=0;i<600;i++){
 const inv=pick(inverters),bat=i%3?pick(batteries):null,p= i%4?pick(pcs):null,iq=1+i%5,bq=1+i%8,pq=1+i%3,total=50000+i*37;
 const source=['LONGi LR8-66HYD-655M (655W) 22 PCS',inv.brand+' '+inv.code+' '+iq+' UNIT',bat?bat.brand+' '+bat.code+' '+bq+' UNIT':'Battery Energy Storage System - ( )',p?'PCS '+p.brand+' '+p.code+' '+pq+' UNIT':'','RSD QA-RSD 11 UNIT RM 1980',i%2?'Grand Total including SST: RM '+total:'Grand Total: RM '+total].join('\n');
 const r=c.AGImportModel.parse(source);assert.equal(r.fields.inverterModel,inv.value);assert.equal(r.fields.inverterQty,iq+' UNIT');assert.equal(r.fields.panelQty,'22 PCS');assert.equal(r.fields.sysPrice,total.toLocaleString('en-US',{minimumFractionDigits:2}));
 if(bat){assert.equal(r.fields.batteryModel,bat.value);assert.equal(r.fields.batteryQty,bq+' UNIT');}else assert.ok(!r.fields.batteryQty);
 if(p){assert.equal(r.fields.pcsModel,p.value);assert.equal(r.fields.pcsQty,pq+' UNIT');}
}
assert.match(c.AGImportModel.parse('Dyness 16.076 KW PowerBrick Plus (LV) 2 Unit').fields.batteryModel,/KW PowerBrick Plus \(LV\)$/);
console.log('PASS 600 seeded random software combinations; with/without battery, 1-8 batteries, inverter, PCS, RSD and SST totals. Not electrical compatibility certification.');
