// Fictional tour cases. Figures were read from the quotation tool (V24.4, Kedah, single phase,
// 30% day / 70% night) on 2026-12-22, so the tour never shows a number the real tool would not.
export const CASES=Object.freeze([
 {bill:450,panels:12,size:'7.86',plans:[{price:18200,annual:3494,month:291,left:159,roi:'5.2'},{price:25700,annual:4690,month:391,left:59,roi:'5.5'}]},
 {bill:650,panels:17,size:'11.135',plans:[{price:25700,annual:4985,month:415,left:235,roi:'5.2'},{price:33200,annual:6221,month:518,left:132,roi:'5.3'}]},
 {bill:1000,panels:22,size:'14.41',plans:[{price:31200,annual:8400,month:700,left:300,roi:'3.7'},{price:38700,annual:9691,month:808,left:192,roi:'4.0'}]}
]);
export const STEPS=3;
