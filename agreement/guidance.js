/* UI-only reading notes for company master 03.09.2026. Never exported or saved. */
(function(){
 'use strict';
 const notes=[
 ['供货和安装范围；非标准施工及变更须核对书面约定。','Supply and installation scope; check written agreement for non-standard work and changes.'],
 ['核对 Schedule I 付款阶段。原文 2.4 写逾期利息为每月 1%，按日计算；不要把所有付款、通知及终止期限当成同一个期限，另读 2.5 和第 6 条。','Check Schedule I payment milestones. Clause 2.4 states 1% monthly late interest calculated daily. Payment, notice and termination deadlines are not interchangeable; also read 2.5 and clause 6.'],
 ['取消退款不是自动批准。3.2 的例外涉及签署后 7 个工作日内、尚未正式提交 SEDA、书面申请及公司批准；批准时退初始 5% 定金的一半，不是退总价的 50%。提交后及其他原因应分别核对 3.3–3.5。','Cancellation refunds are not automatic. The 3.2 exception involves seven working days after signing, before formal SEDA submission, written request and company approval. The approved refund is half the initial 5% deposit, not 50% of the contract price. Check 3.3–3.5 separately.'],
 ['区分设备厂家保修、安装保修与漏水保修；期限、范围及除外情况须逐项核对，不承诺全部免费。','Distinguish manufacturer, installation and roof-leak warranties. Check periods, scope and exclusions; do not promise all service is free.'],
 ['实际完工与 TNB 换表并非同一事件。5.2–5.3 涉及收到 DO/CPC 后 3 个工作日的检查、签署及技术缺陷处理；5.4 涉及轻微非功能性问题。不要简化成“顾客无条件付款”。','Practical completion and TNB meter activation are different events. Clauses 5.2–5.3 address inspection, signing and technical defects within three working days of DO/CPC receipt; 5.4 addresses minor non-functional issues. Do not describe payment as unconditional.'],
 ['终止的条件、通知与后果须按原文核对。付款章节与本章节存在不同期限表述，有疑问先交主管核实，不自行判断。','Check termination grounds, notices and consequences in the original. Payment and termination clauses use different deadlines; escalate uncertainty rather than decide yourself.'],
 ['保密与知识产权责任；分享客户或公司资料前核对用途及权限。','Confidentiality and intellectual-property duties; check purpose and permission before sharing information.'],
 ['责任限制的范围及例外以原文为准，不解释为公司没有任何责任。','Read the scope and exceptions of liability limits; do not describe them as eliminating all responsibility.'],
 ['不可抗力的定义、通知及结束安排须核对；原文明确排除财务困难、市场变化和无力付款。','Check force-majeure definitions, notices and exit arrangements. The original excludes financial hardship, market shifts and inability to pay.'],
 ['正式通知的方式、地址和生效时间须依原文核对，普通聊天不自动等于正式通知。','Check formal notice methods, addresses and effective times; an ordinary chat is not automatically formal notice.'],
 ['时间和付款期限是重要约定；核对工作日与日历日，不混用。','Time and payment deadlines matter; distinguish working days from calendar days.'],
 ['适用法律和司法管辖按公司原文阅读；工具不评估法律效力。','Read governing law and jurisdiction in the original; this tool does not assess enforceability.'],
 ['争议先按原文协商流程处理；原文提到书面通知后 14 个工作日。','Follow the original amicable-consultation process; it refers to fourteen working days after written notice.'],
 ['某条无效不自动使全部协议无效；处理方式以原文为准。','An invalid provision does not automatically invalidate the entire agreement; read the original treatment.'],
 ['完整协议与书面修改规则；15.3 指出协议与 Schedule I 不一致时 Schedule I 优先，须核对附表。','Entire-agreement and written-amendment rules. Clause 15.3 gives Schedule I priority in an inconsistency; review the schedule carefully.'],
 ['暂未行使权利或给予宽限不自动等于放弃权利。','Not exercising a right or granting time does not automatically waive it.'],
 ['按原文约定的业务用途处理个人资料；最小化分享并核对接收方。此说明不是合规认证。','Use personal data for the purposes stated in the original; minimise sharing and verify recipients. This note is not compliance certification.'],
 ['权利与救济按原文累积，不能仅凭摘要判断某项救济已失效。','Read cumulative rights and remedies in the original; a summary cannot determine that a remedy has expired.'],
 ['终止或到期后部分义务仍持续；逐项核对原文列举。','Some obligations survive termination or expiry; check the original list.'],
 ['定义影响条款理解；DO/CPC、Site、Total Price 等须与上下文一起阅读。','Definitions affect interpretation; read DO/CPC, Site and Total Price in context.']
 ];
 function section(section,changed,en){
  let n=Number((section.match(/^(\d+)\./)||[])[1]),note=notes[n-1];
  if(section==='SCHEDULE I')note=['核对客户、设备、数量、总价、安装地点、付款阶段及保修。母版付款阶段为 5%／45%／50%；自定义修改后不要继续引用原版比例。','Review customer, equipment, quantities, total, installation site, payment milestones and warranties. Master milestones are 5% / 45% / 50%; do not keep quoting them after custom changes.'];
  if(section.startsWith('Signing'))note=['核对公司授权签署人、职位、顾客及见证人资料，不以销售姓名自动代替授权。','Verify authorised company signer, title, customer and witnesses; a sales name does not establish authorisation.'];
  if(!note)note=['核对当事人名称、证件号、地址、协议日期及相关正文。','Review party names, identification, addresses, agreement date and corresponding text.'];
  return (en?'Reading aid · company master 03.09.2026. Not legal advice or approval. ':'阅读辅助 · 公司母版 03.09.2026。不是法律意见或公司批准。 ')+(changed?(en?'This section was edited: these master notes may no longer apply. Review the current text with your supervisor. ':'本章节已修改：母版说明可能不再适用，请主管核对当前正文。 '):'')+note[en?1:0];
 }
 function equipment(d,en){
  const e=window.AGCatalog?.entries.find(e=>e.field==='inverterModel'&&d.inverterModel.includes(e.code));
  let a=en?'Verify the quotation model, quantity, customer supply phase and manufacturer compatibility; a catalog selection is not compatibility approval.':'请核对报价型号、数量、客户供电相位及厂家兼容资料；选中目录型号不代表兼容性已通过。';
  if(e){const type=e.type==='micro'?(en?'Microinverter: check module connections and the separate PCS where storage is used. ':'微型逆变器：核对组件连接；储能方案另核对 PCS。 '):e.type==='string'?(en?'String inverter: storage equipment is not implied by this selection. ':'并网串式逆变器：选择该型号不代表已包含储能设备。 '):(en?'Hybrid inverter: check its supported battery and supply requirements. ':'混合逆变器：核对支持的电池及供电要求。 ');a=type+a;}
  if(e?.label){const hint=e.label.match(/\((\d+(?:\.\d+)?kW, (?:Single|Three) Phase(?: HV| LV)?)\)$/);if(hint)a+=(en?' Catalog reminder: ':' 目录提示：')+hint[1]+(en?' (not agreement text).':'（不写入协议）。');}
  if(!d.batteryModel)a+=(en?' No battery is selected.':' 当前未选电池。');
  return a;
 }
 window.AGGuidance=Object.freeze({section,equipment});
})();
