const fs=require('node:fs/promises');
const path=require('node:path');
global.JSZip=require(path.join(process.env.SPOWER_QA_NODE_MODULES,'jszip'));
const core=require('../spower-proposal-builder.js');

const root=path.resolve(__dirname,'..');
const templatePath=path.join(root,'spower_commercial_official_template.pptx');
const output=path.join(root,'qa-output','commercial-proposal');

function result(seed={}){
  return {
    systemKwp:'10.48',panelQty:'16',panelWatt:'655',inverterQty:'1',inverterPhase:'Three Phase',batteryQty:'0',batteryCapacity:'0',
    tnbBill:'1,200+-',monthlySavings:'980+-',billAfterSolar:'220',monthlyGeneration:'1,380',paybackYears:'4.8',dayPercent:'86%',nightPercent:'14%',
    averageTnbBill:'1,200',averageDemand:'2,050',estimatedMonthlyYield:'1,380',oneToOnePercent:'82%',oneToOneAmount:'804',atapPercent:'18%',atapAmount:'176',
    totalMonthlySavings:'980',yearlySavings:'11,760',maxDemandSaving:'-',capitalAllowance:'7,123.20',greenTaxAllowance:'4,273.92',totalInvestment:'29,680.00',netInvestment:'18,282.88',
    quotationAmount:'31,000.00',afterDiscount:'28,000.00',sst:'1,680.00',quotationTotal:'29,680.00',paymentDeposit:'1,484.00',paymentProgress:'13,356.00',paymentFinal:'14,840.00',
    pcsModel:'-',pcsQty:'-',hybridModel:'-',accessoryQty:'-',accessoryAmount:'-',extraQty:'-',extraAmount:'-',miscAmount:'-',...seed
  };
}
function base(name){
  const state=core.defaultState();
  state.proposalDraft.client={clientName:name,preparedBy:'QA Sales',meterType:'3 Phase (100A)',roofType:'Metal Deck'};
  state.proposalDraft.warrantyConfirmed=true;state.proposalDraft.timelineConfirmed=true;
  state.proposalOptions.forEach(o=>o.enabled=false);state.proposalOptions[0].enabled=true;
  state.calculatorResult.A=result();
  return state;
}
async function asBuffer(blob){return Buffer.isBuffer(blob)?blob:Buffer.from(await blob.arrayBuffer())}
async function generate(state,optionId,fileName){
  core.__setStateForQa(state);const option=state.proposalOptions.find(x=>x.id===optionId);const source=await fs.readFile(templatePath);const blob=await core.__buildDeck(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),option);const data=await asBuffer(blob);const target=path.join(output,fileName);await fs.writeFile(target,data);return target;
}
async function inspect(file,expected,forbidden=[]){
  const zip=await JSZip.loadAsync(await fs.readFile(file));const pres=await zip.file('ppt/presentation.xml').async('string');const slideCount=(pres.match(/<p:sldId\b/g)||[]).length;let text='';for(const name of Object.keys(zip.files).filter(x=>/^ppt\/slides\/slide\d+\.xml$/.test(x)))text+=await zip.file(name).async('string');
  const findings=[];if(slideCount!==15)findings.push('slide count '+slideCount);if(!text.includes(expected))findings.push('expected client missing');for(const old of forbidden)if(text.includes(old))findings.push('customer residue: '+old);if(/Txx Kxxxx Tx|99999\+\-|2,000,000|Dyness PowerBrick14\.336/.test(text))findings.push('dummy template value remains');return {file:path.relative(root,file),slideCount,size:(await fs.stat(file)).size,findings};
}

(async()=>{
  await fs.mkdir(output,{recursive:true});
  const noBattery=base('QA NO BATTERY SDN BHD');
  const f1=await generate(noBattery,'A','01_QA_No_Battery_Commercial_Proposal.pptx');

  const oneBattery=base('QA SINGLE BATTERY SDN BHD');
  oneBattery.proposalOptions[0].devices.battery='battery-dyness-16076';oneBattery.calculatorResult.A=result({batteryQty:'1',batteryCapacity:'16.076',totalInvestment:'36,040.00',netInvestment:'22,180.00',quotationAmount:'37,000.00',afterDiscount:'34,000.00',sst:'2,040.00',quotationTotal:'36,040.00',paymentDeposit:'1,802.00',paymentProgress:'16,218.00',paymentFinal:'18,020.00'});
  const f2=await generate(oneBattery,'A','02_QA_Single_Battery_Commercial_Proposal.pptx');

  const abc=base('QA ABC CUSTOM DEVICE SDN BHD');
  abc.proposalOptions.forEach(o=>o.enabled=true);
  abc.calculatorResult.A=result({systemKwp:'9.17',panelQty:'14'});
  abc.calculatorResult.B=result({systemKwp:'10.48',panelQty:'16',batteryQty:'1',batteryCapacity:'14.336'});
  abc.calculatorResult.C=result({systemKwp:'12.00',panelQty:'20',panelWatt:'600',inverterQty:'2',inverterPhase:'Three Phase',batteryQty:'2',batteryCapacity:'32.152'});
  const c=abc.proposalOptions[2];c.devices={panel:'custom-panel',inverter:'custom-inverter',battery:'custom-battery'};c.customDevices={
    panel:{brand:'QA Solar',model:'QX-600',spec:'600 Wp custom test panel',warranty:'15-year product / 30-year performance'},
    inverter:{brand:'QA Power',model:'INV-6K-3P',spec:'6 kW · Three Phase',phase:'Three Phase',warranty:'10 years'},
    battery:{brand:'QA Storage',model:'BAT-16076',spec:'16.076 kWh',capacity:'16.076',warranty:'10 years or 8,000 cycles'}
  };
  const f3a=await generate(abc,'A','03A_QA_ABC_Option_A_Commercial_Proposal.pptx');
  const f3b=await generate(abc,'B','03B_QA_ABC_Option_B_Commercial_Proposal.pptx');
  const f3c=await generate(abc,'C','03C_QA_ABC_Option_C_Custom_Device_Commercial_Proposal.pptx');
  const files=[f1,f2,f3a,f3b,f3c],names=['QA NO BATTERY SDN BHD','QA SINGLE BATTERY SDN BHD','QA ABC CUSTOM DEVICE SDN BHD'];
  const report=[];for(const file of files){const expected=file.includes('01_')?names[0]:file.includes('02_')?names[1]:names[2];report.push(await inspect(file,expected,names.filter(x=>x!==expected)))}
  await fs.writeFile(path.join(output,'qa-report.json'),JSON.stringify({generatedAt:new Date().toISOString(),templateSha256:core.templateManifest.sha256,results:report},null,2));
  if(report.some(x=>x.findings.length)){console.error(JSON.stringify(report,null,2));process.exitCode=1}else console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
