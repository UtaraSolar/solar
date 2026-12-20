/* Main-site equipment suggestions; QA enforces parity with its existing datalists.
 * Suggestions fill text only. They never set prices, quantities or capacities. */
(function(root){
 'use strict';
 const catalog={
  panelModel:[
   'LONGi LR8-66HYD-655M (655W)',
   'LONGi LR8-66HGD-620M (620W)',
   'Trina TSM-NEG21C.20 (740W)',
   'Trina TSM-NEG21C.20 (720W)'
  ],
  inverterModel:[
   'Sungrow MG5RL (5kW, Single Phase)',
   'Sungrow MG8RL (8kW, Single Phase)',
   'Sungrow MG10RL (10kW, Single Phase)',
   'DEYE SUN-8K-SG05LP3-EU-SM2 (8kW, Three Phase)',
   'DEYE SUN-12K-SG05LP3-EU-SM2 (12kW, Three Phase)',
   'DEYE SUN-15K-SG05LP3-EU-SM2 (15kW, Three Phase)',
   'DEYE SUN-20K-SG05LP3-EU-SM2 (20kW, Three Phase)',
   'DEYE SUN-20K-SG01HP3-EU-AM2 (20kW, Three Phase HV)',
   'DEYE SUN-25K-SG01HP3-EU-AM2 (25kW, Three Phase HV)',
   'DEYE SUN-30K-SG02HP3-EU-AM3 (30kW, Three Phase HV)',
   'DEYE SUN-30K-SG01HP3-EU-BM3 (30kW, Three Phase HV)',
   'DEYE SUN-40K-SG01HP3-EU-BM4 (40kW, Three Phase HV)',
   'DEYE SUN-50K-SG01HP3-EU-BM4 (50kW, Three Phase HV)',
   'DEYE SUN-60K-SG02HP3-EU-EM6 (60kW, Three Phase HV)',
   'DEYE SUN-70K-SG02HP3-EU-EM6 (70kW, Three Phase HV)',
   'DEYE SUN-80K-SG02HP3-EU-EM6 (80kW, Three Phase HV)',
   'DEYE SUN-100K-SG02HP3-EU-GM10 (100kW, Three Phase HV)',
   'DEYE SUN-125K-SG02HP3-EU-GM10 (125kW, Three Phase HV)'
  ],
  batteryModel:['Dyness 16.076 kWh PowerBrick Plus']
 };
 Object.values(catalog).forEach(Object.freeze);
 root.AGEquipment=Object.freeze(catalog);
 if(typeof module!=='undefined')module.exports=root.AGEquipment;
})(typeof window==='undefined'?globalThis:window);
