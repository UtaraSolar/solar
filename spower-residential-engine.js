(function(root){
  'use strict';
  const release='residential-v242-20261002-6';
  const defaults={version:release,afa:.038,afaMonth:'2026-10',tariff:{low:.2703,high:.3703,capacity:.0455,network:.1285,kwtbb:.016,st:.08,stThreshold:600,tierThreshold:1500},panels:{'620':1030,'655':1100},batteryPrice:7500,batteryUsable:14.4,micro4:1500,micro2:750,pcs5:3000,small9:2000,small10:1000,
    devices:{mg5:{label:'Sungrow MG5RL · 1 phase',power:5,phase:1,price:5000},mg8:{label:'Sungrow MG8RL · 1 phase',power:8,phase:1,price:6000},mg10:{label:'Sungrow MG10RL · 1 phase',power:10,phase:1,price:7000},deye8:{label:'DEYE SUN-8K-SG05LP3-EU-SM2 · 3 phase',power:8,phase:3,price:7700},deye12:{label:'DEYE SUN-12K-SG05LP3-EU-SM2 · 3 phase',power:12,phase:3,price:8000},deye15:{label:'DEYE SUN-15K-SG05LP3-EU-SM2 · 3 phase',power:15,phase:3,price:9000},deye20:{label:'DEYE SUN-20K-SG05LP3-EU-SM2 · 3 phase',power:20,phase:3,price:12100},mg10tl:{label:'Sungrow MG10TL · 3 phase',power:10,phase:3,price:10000},mg15tl:{label:'Sungrow MG15TL · 3 phase',power:15,phase:3,price:11000}},
    curves:{'3':[3,11,24,49,72,51,32,25,15,12,5,1],'3.2':[3,13,26,51,75,53,34,27,17,14,6,1],'3.3':[4,14,27,52,75,55,35,29,18,13,7,1],'3.5':[5,16,29,54,77,57,37,31,20,15,8,1],'3.7':[6,18,31,57,77,60,40,33,22,16,9,1]}};
  defaults.genixgreen={one:7000,twoToTen:6800,elevenPlus:6500,nominal:16.08,usable:14.472};
  function validate(c){
    if(!Number.isFinite(c.afa)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.afaMonth))throw Error('需要有效AFA与生效月份');
    for(const k of ['low','high','capacity','network','kwtbb','st','stThreshold','tierThreshold'])if(!Number.isFinite(c.tariff?.[k])||c.tariff[k]<0)throw Error('无效电价参数：'+k);
    if(c.tariff.tierThreshold<=0||c.tariff.stThreshold<=0)throw Error('电价门槛必须大于0');
    for(const k of ['batteryPrice','batteryUsable','micro4','micro2','pcs5','small9','small10'])if(!Number.isFinite(c[k])||c[k]<0)throw Error('Invalid configuration: '+k);
    if(c.batteryUsable<=0)throw Error('Battery usable capacity must be positive');
    for(const k of ['620','655'])if(!Number.isFinite(c.panels?.[k])||c.panels[k]<=0)throw Error('Missing panel price');
    for(const k of Object.keys(defaults.devices)){const d=c.devices?.[k];if(!d||!Number.isFinite(d.price)||d.price<=0||![1,3].includes(d.phase)||typeof d.label!=='string'||!Number.isFinite(d.power)||d.power<=0)throw Error('Invalid device '+k)}
    for(const k of ['one','twoToTen','elevenPlus','nominal','usable'])if(!Number.isFinite(c.genixgreen?.[k])||c.genixgreen[k]<=0)throw Error('Invalid GENIXGREEN '+k);
    if(c.genixgreen.usable>c.genixgreen.nominal)throw Error('Usable capacity exceeds nominal capacity');
    for(const [sun,curve] of Object.entries(c.curves||{}))if(!Array.isArray(curve)||curve.length!==12||curve.some(x=>!Number.isFinite(x)||x<0)||Math.abs(curve.reduce((a,b)=>a+b,0)/100-Number(sun))>1e-8)throw Error('Invalid solar curve');
    if(!c.curves?.['3.5'])throw Error('Missing solar curve');return c;
  }
  // Exact transcription of Time!Z11:AB30, including its rejected middle band.
  function excelBill(bill,afa=.038,tariff=defaults.tariff){
    if(!Number.isFinite(bill)||bill<=0||!Number.isFinite(afa))throw Error('账单与AFA必须为有效数值');
    const candidates=[tariff.low,tariff.high].map(energy=>{
      const base=(energy+tariff.capacity+tariff.network)*(1+tariff.kwtbb)+afa;
      if(base<=0)throw Error('AFA使基础单价非正，无法计算');
      const guess=bill/base,total=tariff.stThreshold*base+(guess-tariff.stThreshold)*base*(1+tariff.st),rate=total/guess;
      if(rate<=0)throw Error('Excel反推单价非正，无法计算');return {kwh:bill/rate,rate};
    });
    const low=candidates[0].kwh<=tariff.tierThreshold?candidates[0]:null,high=candidates[1].kwh>=tariff.tierThreshold?candidates[1]:null;
    if(!low&&!high)throw Error('Excel1500kWh两档存在空白区：请提供实际账单kWh，不能伪造反推结果。');
    return {...(low||high),tier:low?'low':'high',afa,source:'Excel Time formula transcription'};
  }
  function calculate(p,c=defaults){
    validate(c);
    if(!['hybrid','ap'].includes(p.type)||![1,3].includes(p.phase)||!['620','655'].includes(p.panel))throw Error('Invalid scheme');
    if(!Number.isInteger(p.count)||p.count<1||!Number.isInteger(p.batteries)||p.batteries<0)throw Error('Panel/battery counts must be whole numbers');
    if(p.type==='ap'&&(p.panel!=='620'||p.count<12||p.count%2))throw Error('AP须使用620Wp面板、最少12片且必须为偶数；13、15片不可报价。');
    const device=p.type==='ap'?(p.batteries?(p.phase===3?(p.device||'deye12'):null):null):(p.device|| (p.phase===3?'deye12':'mg5'));
    if(device&&c.devices[device]?.phase!==p.phase)throw Error('Device phase mismatch');
    const micro4=p.type==='ap'?Math.floor(p.count/4):0,micro2=p.type==='ap'?(p.count%4)/2:0;
    const batteryModel=p.batteryModel||'dyness';
    if(!['dyness','genixgreen'].includes(batteryModel))throw Error('Unknown battery model');
    const batteryUnitPrice=batteryModel==='dyness'?c.batteryPrice:(p.batteries>=11?c.genixgreen.elevenPlus:p.batteries>=2?c.genixgreen.twoToTen:c.genixgreen.one);
    const batteryUsable=batteryModel==='dyness'?c.batteryUsable:c.genixgreen.usable;
    const batteryLabel=batteryModel==='dyness'?'Dyness PowerBrick Plus':'GENIXGREEN ES-BOX12 MAX+';
    const parts={panel:p.count*c.panels[p.panel],micro:micro4*c.micro4+micro2*c.micro2,storageController:p.type==='ap'&&p.batteries&&p.phase===1?c.pcs5:0,inverter:device?c.devices[device].price:0,battery:p.batteries*batteryUnitPrice,surcharge:p.count<=9?c.small9:p.count===10?c.small10:0,extra:0};
    const overridden=[];
    for(const [k,v] of Object.entries(p.overrides||{})){if(!(k in parts)||!Number.isFinite(v)||v<0)throw Error('Invalid manual amount');if(!p.reason?.trim())throw Error('Manual adjustment requires a reason');parts[k]=v;overridden.push(k)}
    const systemFloor=Object.entries(parts).filter(([k])=>k!=='extra').reduce((a,[,b])=>a+b,0);
    const siteExtra=parts.extra,floor=systemFloor+siteExtra,kwp=p.count*Number(p.panel)/1000;
    const result={floor,systemFloor,siteExtra,parts,kwp,micro4,micro2,device,batteryModel,batteryLabel,batteryUnitPrice,batteryUsable,batteryNominal:batteryModel==='dyness'?16.076:c.genixgreen.nominal,overridden,configVersion:c.version,algorithmVersion:'res-hourly-ideal-1',warnings:['典型日估算，尚未计算逆变器削峰及效率损耗；设备适配须人工复核。']};
    if(p.kwh===undefined&&p.bill===undefined)return result;
    if(p.kwh===undefined){const billResult=excelBill(p.bill,p.afa??c.afa,c.tariff);p={...p,kwh:billResult.kwh,exportRate:p.exportRate??(billResult.tier==='low'?c.tariff.low:c.tariff.high)};result.billCalculation=billResult;}
    if(!Number.isFinite(p.kwh)||p.kwh<=0||!Number.isFinite(p.bill)||p.bill<=0||!Number.isFinite(p.dayShare)||p.dayShare<0||p.dayShare>1||!Number.isFinite(p.exportRate)||p.exportRate<0)throw Error('Enter valid actual bill/kWh, daytime share and export assumption');
    const curve=c.curves[String(p.sun)];if(!curve)throw Error('Unsupported solar hours');
    const capacity=p.batteries*batteryUsable,gen=curve.map(x=>x/100*kwp).concat(Array(12).fill(0)),load=Array(12).fill(p.kwh*p.dayShare/360).concat(Array(12).fill(p.kwh*(1-p.dayShare)/360));
    const hourly=gen.map((generation,h)=>({hour:(h+8)%24,generation,load:load[h],extra:generation-load[h],balances:[]}));
    const clampExcel=value=>value>capacity?capacity:value<.01?0:value;
    let previousClose=0;
    for(let d=0;d<3;d++){
      let excelBalance=previousClose;
      hourly.forEach((row,h)=>{excelBalance=d===0&&h===0?0:clampExcel(excelBalance+row.extra);row.balances.push(excelBalance);});
      previousClose=excelBalance;
    }
    result.hourly=hourly;
    let balance=0,day;
    for(let d=0;d<30;d++){
      day={generation:0,direct:0,charge:0,discharge:0,export:0,grid:0,opening:balance};
      gen.forEach((g,h)=>{const l=load[h],direct=Math.min(g,l);day.generation+=g;day.direct+=direct;
        if(g>=l){const charge=Math.min(g-l,capacity-balance);balance+=charge;day.charge+=charge;day.export+=g-l-charge}
        else{const discharge=Math.min(l-g,balance);balance-=discharge;day.discharge+=discharge;day.grid+=l-g-discharge}});
      day.closing=balance;
    }
    const self=(day.direct+day.discharge)*30*(p.bill/p.kwh),exportValue=day.export*30*p.exportRate,saving=self+exportValue;
    const excelExtra=gen.reduce((s,g,h)=>s+Math.max(g-load[h],0),0);
    const excelDeficit=gen.reduce((s,g,h)=>s+Math.max(load[h]-g,0),0);
    const excelAtapAvailable=!(capacity>excelExtra||excelExtra>excelDeficit);
    const excelSelfAvailable=!(capacity<excelExtra||excelExtra>excelDeficit);
    result.excelParity={available:excelAtapAvailable||excelSelfAvailable,atapAvailable:excelAtapAvailable,selfAvailable:excelSelfAvailable,daytimeExtra:excelExtra,bessOffset:excelDeficit,batteryCapacity:capacity};
    result.energy={...day,kwh:p.kwh,effectiveRate:p.bill/p.kwh,exportRate:p.exportRate,monthlyGeneration:day.generation*30,selfSaving:self,exportValue,saving,annual:saving*12,payback:saving>0?floor/(saving*12):null};
    result.warnings.push(result.billCalculation?'用电量按Excel Time公式与当月AFA反推，不代表已核实完整账单政策。出口使用输入值或Excel用电档位。':'用实际账单/kWh的平均价估算，不代表精确账单结算。出口使用人工确认单价。');
    result.warnings.push('未扣SuRIA；月收益为重复典型日估算，不是实际结算保证。');
    if(saving>p.bill)result.warnings.push('Estimated credit exceeds the bill; settlement/credit limits require confirmation.');
    return result;
  }
  const api={release,defaults,validate,calculate,excelBill};if(typeof module!=='undefined')module.exports=api;else root.SpResidential=api;
})(typeof window==='undefined'?globalThis:window);
