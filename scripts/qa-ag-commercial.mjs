import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context={window:{}};
for(const file of ['ag-core.js','agreement/commercial.js','agreement/import-model.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),context);Object.assign(context,context.window);}
const parse=s=>JSON.parse(JSON.stringify(context.AGImportModel.parse(s)));
const source=`Quotation
Supply & Installation of Solar PV Systems for 14.41 kWp
Solar PV Module:
Trina Solar MONO-BIFACIAL MODULE N-Type
(655 W) Half-cell layout Monocrystalline
22 Pcs
Solar Inverter:
String Inverter - (Sungrow String Inverter SG15T-CN) 1 Unit RM 44,985
Hybrid String Inverter - ( )
Battery:
Battery Energy Storage System - ( )
Power Control System - (xxxxx) X Unit
SBDU200 X Unit RM X
Rapid Shutdown Device (RSD) 11 Unit RM 1980
CCC / CAS / PSS Fee of Study RM X`;
const r=parse(source).fields;
assert.equal(r.sysSize,'14.41 KWP');assert.equal(r.panelQty,'22 PCS');assert.match(r.panelModel,/TRINA.*655W/);
assert.equal(r.inverterModel,'SUNGROW SG15T-CN');assert.equal(r.inverterQty,'1 UNIT');assert.equal(r.systemType,'string');
assert.equal(r.hybridModel,'');assert.equal(r.pcsModel,'');assert.equal(r.sbduModel,'');assert.equal(r.sbduQty,'');
assert.equal(r.rsdModel,'Rapid Shutdown Device (RSD)');assert.equal(r.rsdQty,'11 UNIT');assert.equal(r.rsdAmount,'1980');
assert.equal(r.batteryModel,'');assert.equal(r.batteryQty,'');assert.equal(r.sysPrice,undefined);
assert.equal(parse(source.replace('1 Unit RM 44,985','1 Unit\nRM 44,985')).fields.sysPrice,undefined);
const mixed=parse(`String Inverter - (Sungrow SG15T-CN) 2 Unit
Hybrid String Inverter - (DEYE SUN-12K-SG05LP3-EU-SM2) 1 Unit
Battery: Dyness 16.076 kWh
Model: PowerBrick Plus x 2 unit
Power Control System - (QA PCS) 3 Unit RM 500
SBDU200 4 Unit RM 600
Rapid Shutdown Device (RSD) QA-RSD-01 12 Unit RM 2160
Grand Total: RM 50,000`).fields;
assert.equal(mixed.batteryQty,'2 UNIT');assert.equal(mixed.hybridModel,'DEYE SUN-12K-SG05LP3-EU-SM2');assert.equal(mixed.hybridQty,'1 UNIT');
assert.equal(mixed.pcsModel,'QA PCS');assert.equal(mixed.pcsQty,'3 UNIT');assert.equal(mixed.sbduModel,'SBDU200');assert.equal(mixed.sbduQty,'4 UNIT');assert.equal(mixed.rsdModel,'QA-RSD-01');assert.equal(mixed.sysPrice,'50,000.00');
const clauses=[{id:'p99',section:'SCHEDULE I',text:'Inverter : {{INVERTER}}'}];
const changes=context.AGCommercial.effectiveEdits(mixed,{},clauses);
assert.match(changes.p99,/SBDU200/);assert.doesNotMatch(changes.p99,/Amount: RM/);assert.match(changes.p99,/QA PCS/);
assert.deepEqual(Array.from(context.AGCommercial.extraLines({rsdModel:'Rapid Shutdown Device (RSD)',rsdQty:'11',rsdAmount:'1980'})),['Rapid Shutdown Device (RSD) : Qty: 11 UNIT']);
const namedSource='Rapid Shutdown Device (RSD): AP RSD-D-20(TS4) 11 Unit RM 1980';
const named=context.AGCommercial.extract(namedSource,context.AGCore.parseDetailed(namedSource));
assert.equal(named.fields.rsdModel,'AP RSD-D-20(TS4)');
assert.deepEqual(Array.from(context.AGCommercial.extraLines(named.fields)),['Rapid Shutdown Device (RSD) : AP RSD-D-20(TS4) | Qty: 11 UNIT']);
assert.equal(context.AGCommercial.effectiveEdits({...mixed,rsdQty:'22'}, {},clauses).p99.includes('Qty: 22 UNIT'),true);
assert.deepEqual(JSON.parse(JSON.stringify(context.AGCommercial.effectiveEdits({systemType:'hybrid',inverterModel:'QA'},{},clauses))),{});
assert.deepEqual(JSON.parse(JSON.stringify(context.AGCommercial.effectiveEdits({systemType:'micro',pcsModel:'QA PCS'},{},clauses))),{});
assert.match(context.AGCommercial.effectiveEdits(mixed,{p99:'Customer-specific inverter text'},clauses).p99,/^Customer-specific inverter text\n/);
assert.throws(()=>context.AGCommercial.effectiveEdits(mixed,{},[]));
assert.equal(parse('DEYE Hybrid Inverter\nModel: SUN-12K-SG05LP3-EU-SM2\nDyness 16.076KW\nModel: PowerBrick Plus (LV) x 2 unit\nRM45,619').fields.inverterQty,undefined);
console.log('PASS commercial AG: screenshot text, split panel, string + hybrid, independent quantities, placeholders, no battery/RSD leakage, totals, Schedule I and unchanged residential path');
