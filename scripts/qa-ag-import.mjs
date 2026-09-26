import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../ag-core.js',import.meta.url),'utf8'),context);
const parse=text=>JSON.parse(JSON.stringify(context.window.AGCore.parseDetailed(text)));
// Fictitious identity. The user's original invoice is never stored in this fixture.
const sample=`INVOICE
Name : QA CUSTOMER
NRIC: 900101-01-0001
HP No: 0100000000
Email: [qa@example.invalid](mailto:qa@example.invalid)
Address:
10 QA Road
08000 QA Town, Kedah

---
Longi 655w 14.41kWp 22pcs
DEYE Hybrid Inverter
Model : DEYE HYBRID
SUN-12K-SG05LP3-EU-SM2
Dyness 16.076KW
Model : PowerBrick Plus (LV) x 2 unit
RM45,619`;
const r=parse(sample);
assert.equal(r.fields.custName,'QA CUSTOMER');assert.equal(r.fields.icNo,'900101-01-0001');
assert.equal(r.fields.address,'10 QA Road\n08000 QA Town, Kedah');
assert.equal(r.fields.sysSize,'14.41 KWP');assert.equal(r.fields.panelModel,'LONGI 655W');assert.equal(r.fields.panelQty,'22 PCS');
assert.equal(r.fields.inverterModel,'DEYE SUN-12K-SG05LP3-EU-SM2');assert.equal(r.fields.systemType,'hybrid');
assert.equal(r.fields.batteryModel,'Dyness 16.076 KW PowerBrick Plus (LV)');assert.equal(r.fields.batteryQty,'2 UNIT');assert.equal(r.fields.sysPrice,'45,619.00');
assert.equal(r.contacts.email,'qa@example.invalid');assert.equal(r.contacts.phone,'0100000000');assert.equal(r.warnings.length,1);
assert.equal(parse('Sub Total: RM 40,000\nSST: RM 2,000\nGrand Total: RM 42,000').fields.sysPrice,'42,000.00');
assert.equal(parse('RM30,000\nRM40,000').fields.sysPrice,undefined);
assert.equal(parse('Balance Payable: RM 5,000').fields.sysPrice,undefined);
assert.equal(parse('Grand Total: RM 42,000\nAmount Due: RM 2,000').fields.sysPrice,'42,000.00');
assert.equal(parse('10.48kWp\n7.86kWp').fields.sysSize,undefined);
assert.equal(parse('Longi Solar 620Wp 9.92kWp 16pcs').fields.panelModel,'LONGI 620W');
assert.equal(parse('LONGi LR8-66HYD-655M (655W) 16 PCS').fields.panelModel,'LONGI LR8-66HYD-655M 655W');
assert.equal(parse('Dyness 5.12kWh x 3 unit').fields.batteryModel,'Dyness 5.12kWh');
assert.equal(parse('Dyness 5.12kWh x 3 unit').fields.batteryQty,'3 UNIT');
assert.equal(parse('DEYE Hybrid Inverter\nModel: SUN-8K-SG05LP3-EU-SM2\nDyness 16.076kWh\nModel: PowerBrick Plus x 1 unit').fields.inverterModel,'DEYE SUN-8K-SG05LP3-EU-SM2');
assert.equal(parse('APsystems Micro Inverter\nModel: DS3-L\nPCS\nModel: QA PCS').fields.inverterModel,'APSYSTEMS DS3-L');
assert.equal(parse('APsystems Micro Inverter\nModel: DS3-L\nPCS\nModel: QA PCS').fields.pcsModel,'QA PCS');
assert.equal(parse('Address:\n10 QA Road\nDEYE Hybrid Inverter').fields.address,'10 QA Road');
assert.equal(parse('No Battery').fields.batteryModel,'');
assert.equal(parse('Date: 31/02/2026').fields.agreeDateIso,undefined);
assert.equal(parse('Date: 25/09/2026').fields.agreeDateIso,'2026-09-25');
assert.equal(parse('Invoice Number: SP123456').fields.invoiceNo,'SP123456');
assert.throws(()=>parse('a'.repeat(200001)));
console.log('PASS invoice extraction: multiline sample, model separation, contacts, totals, conflicts, units, no-battery, dates and legacy formats (synthetic data only).');
