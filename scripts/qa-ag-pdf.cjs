const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
global.window=global;
global.PDFLib=require(path.join(root,'vendor/pdf-lib.min.js'));
global.fontkit=require(path.join(root,'vendor/fontkit.umd.min.js'));
for(const file of ['ag-pdf-template.js','ag-pdf-export.js'])vm.runInThisContext(fs.readFileSync(path.join(root,file),'utf8'));
const values={INVOICE:'QA2609/001',AGREEMENT_LONG_DATE:'8th day of September, 2026',AGREEMENT_LONG_DATE_UPPER:'8TH DAY OF SEPTEMBER, 2026',CUSTNAME:'QA CUSTOMER',ICNO:'900101-01-0001',ADDRESS:'10, QA Road, 05000 Alor Setar, Kedah',IC_ADDRESS:'20, QA Registered Road, 05000 Alor Setar, Kedah',SYSSIZE:'9.92 KWP',SYSPRICE:'RM 33,800.00',PANELMODEL:'LONGI LR8-66HYD-655M',PANELQTY:'16 PCS',INVERTER:'DEYE SUN-8K-SG05LP1-EU-SM2',BATTERY:'Not included',BATTERYQTY:'0',COMPANY_SIGNER:'QA AUTHORISED SIGNER',COMPANY_SIGNER_TITLE:'HEAD OF SALES',COMPANY_WITNESS:'QA COMPANY WITNESS',COMPANY_WITNESS_IC:'910101-01-0002',CUSTOMER_WITNESS:'QA CUSTOMER WITNESS',CUSTOMER_WITNESS_IC:'920101-01-0003'};
(async()=>{
 const blob=await buildAgOfficialPdf(values);
 const bytes=Buffer.from(await blob.arrayBuffer());
 fs.writeFileSync(path.join(root,'qa-artifacts/pdf-export-qa.pdf'),bytes);
 const pdf=await PDFLib.PDFDocument.load(bytes);
 if(pdf.getPageCount()!==18)throw Error('Expected 18 pages');
 fs.writeFileSync(path.join(root,'qa-artifacts/pdf-export-values.json'),JSON.stringify(values,null,2));
 console.log('PASS: official PDF generated, 18 pages, '+bytes.length+' bytes');
})().catch(e=>{console.error(e);process.exitCode=1;});
