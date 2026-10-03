import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c={window:{}};for(const p of ['ag-equipment.js','ag-core.js','agreement/catalog.js','agreement/commercial.js','agreement/import-model.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),c);Object.assign(c,c.window);}
let tests=0;for(const e of c.AGCatalog.entries){for(const code of [e.code,e.code.toLowerCase(),e.code.replaceAll('-','-\n')]){
const r=c.AGImportModel.parse(e.brand+'\n'+code+'\n2 Unit\nGrand Total: RM 50,000');assert.equal(r.fields[e.field],e.value,e.code);assert.equal(r.fields[e.field==='batteryModel'?'batteryQty':e.field==='pcsModel'?'pcsQty':'inverterQty'],'2 UNIT',e.code);assert.equal(r.fields.sysPrice,'50,000.00');tests++;}
const bad=c.AGImportModel.parse(e.code+' 1.5 Unit\nGrand Total: RM 50,000');assert.ok(!bad.fields[e.field==='batteryModel'?'batteryQty':e.field==='pcsModel'?'pcsQty':'inverterQty'],e.code);tests++;}
const duo=c.AGImportModel.parse('Sungrow SG15T-CN 1 Unit\nDEYE SUN-12K-SG05LP3-EU-SM2 2 Unit\nGrand Total: RM 50,000');assert.equal(duo.fields.systemType,'string');assert.equal(duo.fields.hybridQty,'2 UNIT');
const multi=c.AGImportModel.parse('SG15T-CN 1 Unit\nSG20RT 2 Unit');assert.equal(multi.fields.inverterModel,undefined);
for(const e of c.AGCatalog.entries)assert.ok(c.AGEquipment[e.field].includes(e.value));
for(const e of c.AGCatalog.entries){
 const naked=c.AGImportModel.parse(e.code+'\nQty: 3 Unit\nGrand Total RM 60,000');assert.equal(naked.fields[e.field],e.value);assert.equal(naked.fields[e.field==='batteryModel'?'batteryQty':e.field==='pcsModel'?'pcsQty':'inverterQty'],'3 UNIT');tests++;
 const identity=c.AGImportModel.parse('Name: '+e.code+'\nAddress: '+e.code);assert.ok(!identity.catalogEvidence?.[e.field]);tests++;
 const near=c.AGImportModel.parse(e.code+'X 2 Unit');assert.ok(!near.catalogEvidence?.[e.field],e.code);tests++;
}
assert.equal(c.AGImportModel.parse('ELT-12 2 Unit RM 8,000').fields.sysPrice,undefined);
assert.match(c.AGImportModel.parse('Dyness 16.076KW\nPowerBrick Plus 2 Unit').fields.batteryModel,/16\.076KW/);
console.log('PASS',c.AGCatalog.entries.length,'catalog models;',tests,'exact/split/lowercase/invalid-quantity checks; mixed and duplicate models');
