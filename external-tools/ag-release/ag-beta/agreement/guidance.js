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
  return (changed?(en?'This section was edited: these master notes may no longer apply. Review the current text with your supervisor. ':'本章节已修改：母版说明可能不再适用，请主管核对当前正文。 '):'')+note[en?1:0];
 }
 const details=[
 ['协议中的报价范围不是无限包工。设备按 Schedule I 第 2 项、安装地点按第 3 项。标准安装以原文定义的明装 PVC 线槽和管路为基础；顾客要求的额外工程，应另行确认范围和费用。','The quotation is not an unlimited scope of work. Equipment follows Schedule I section 2 and the site follows section 3. Standard work uses the surface-mounted PVC trunking and piping defined in the original; requested extras need scope and cost confirmation.','销售不要只口头答应额外工程。变更需书面确认并由双方签署；报价假设与现场条件也应核对。','Do not promise extra work verbally. Scope changes require written agreement signed by both parties; check quotation assumptions against site conditions.','顾客想把明装线槽改成隐藏走线：先确认是否属于非标准施工，再确认费用和书面变更，不能直接承诺原价全包。','A customer requests concealed wiring instead of surface trunking: check whether this is non-standard, then confirm costs and a written variation rather than promise it at the original price.'],
 ['总价、付款方式和付款阶段要一起看 Schedule I。原文 2.4 规定在所述逾期条件下可收取每月 1% 的利息，按日计算；2.5 另有通知及补救期限。','Read the total, payment method and milestones together with Schedule I. Clause 2.4 permits monthly interest of 1%, calculated daily, when its overdue conditions apply; clause 2.5 has separate notice and cure periods.','不要凭摘要决定何时收息或终止。核对实际发票、到期日、完工通知与公司书面指示；第 6 条的期限表述也需主管确认。','Do not decide interest or termination dates from a summary. Verify the invoice, due date, completion notice and company instructions; also ask a supervisor about clause 6 deadlines.','顾客尚欠尾款：先核对欠款属于哪个付款阶段、何时到期及公司通知，不能直接说“签了协议就从今天收利息”。','For an unpaid balance, first identify the milestone, due date and company notices; do not say interest starts today merely because the agreement was signed.'],
 ['母版初始定金为总价的 5%。一般不退，但 3.2 列明正式提交 SEDA 前的特殊取消申请流程：签署后 7 个工作日内书面提出、公司评估并批准后，退该笔初始定金的 50%。','The initial deposit is 5% of the total. It is generally non-refundable, but 3.2 sets out a special pre-SEDA-submission process: written request within seven working days after signing, company assessment and approval, then refund of 50% of that initial deposit.','这不是自动退款承诺。必须核对签署日期、工作日、实际提交状态和批准记录；提交后、客户过错或双方不可控原因，分别看 3.3–3.5。','This is not an automatic refund promise. Check signing date, working days, actual submission status and approval records; see 3.3–3.5 for post-submission, customer-fault or beyond-control cancellations.','总价 RM40,000，初始 5% 定金为 RM2,000。符合 3.2 原文条件且公司批准后，退定金的一半即 RM1,000，不是退总价一半；条件不满足时不能套用此例。','For RM40,000, the initial 5% deposit is RM2,000. Only when the original 3.2 conditions are met and the company approves, half of that deposit is RM1,000—not half the contract price. Do not apply this example if conditions are unmet.'],
 ['产品保修由厂家条件约束，安装施工保修和屋顶漏水保修是不同范围。原文还列明原有屋顶问题、第三方改动等除外情况；过保后的维修可能收费。','Product warranty follows manufacturer conditions. Installation workmanship and roof-leak warranties have different scopes. The original also lists exclusions such as pre-existing roof problems and third-party alterations; post-warranty service may be chargeable.','逐项核对厂家、型号、保修期限、起算点及问题原因。协助厂家保修申请不等于公司承担全部换新、运输和维修费用。','Check manufacturer, model, period, start date and cause of the issue. Assistance with a manufacturer claim does not mean the company covers all replacement, transport or repair costs.','客户说“电池坏了都免费换”：应先查实际厂家保修条件及故障原因，不直接承诺所有费用免费。','If a customer expects a free battery replacement for any fault, first check the actual manufacturer terms and cause, rather than promise every cost is covered.'],
 ['Practical Completion 指原文描述的系统实体安装和安全测试条件达到；TNB 双向电表仍可能待办理。DO/CPC 用于记录这一阶段，不应理解成电表一定已启用。','Practical Completion concerns the physical installation and safe-testing conditions described in the original; the TNB bidirectional meter may still be pending. DO/CPC records that stage, not a guarantee that the meter is already activated.','5.2–5.3 涉及收到 DO/CPC 后 3 个工作日的检查、签署及技术缺陷程序。5.4 对轻微非功能问题另有规定；真实安全或功能问题须及时交技术团队，不凭摘要否定投诉。','Clauses 5.2–5.3 address inspection, signing and the technical-defect process within three working days of DO/CPC receipt. Clause 5.4 separately addresses minor non-functional issues. Escalate genuine safety or functional concerns to Tech rather than dismiss them from this summary.','系统已安装但仍待 TNB 换表：核对是否达到原文完工条件及 DO/CPC 记录；若只是标签调整，和不能安全运行的故障不能混为一谈。','For an installed system awaiting the TNB meter, verify original completion conditions and DO/CPC records. A label adjustment is not the same as a fault preventing safe operation.']
 ];
 const examples=[
 ['顾客提出终止：先交主管核对适用事由、通知、已付款和已交付设备，不由销售直接决定退款。','For a termination request, have a supervisor review grounds, notices, payments and delivered equipment; Sales should not decide the refund.'],
 ['把客户资料发给外部合作方前，先确认工作用途和可分享范围，不随意发整份合同。','Before sharing customer information with an external partner, confirm purpose and permitted scope instead of sending the full agreement casually.'],
 ['发生损失时，不能只告诉顾客“合同写了公司不负责”；先核对具体条款和事实并上报。','For a loss, do not simply say the company has no responsibility; verify the relevant wording and facts and escalate.'],
 ['暴风雨影响安装与顾客资金不足不是同一种原因，不能都称为不可抗力。','A storm delaying installation and a customer lacking funds are different situations; do not label both force majeure.'],
 ['聊天里提到地址变更，不代表通知程序已完成；核对原文要求的书面方式和收件地址。','An address change mentioned in chat does not establish completion of formal notice; check the required written method and recipient address.'],
 ['条文写“3 个工作日”时，不把它直接当成 72 小时；核对公司工作日口径和原文定义。','Do not convert three working days directly to 72 hours; check the original definitions and company working-day basis.'],
 ['顾客要求改争议处理地点：先交公司确认，不随手改掉司法管辖章节。','If a customer requests a different dispute forum, obtain company confirmation rather than casually edit jurisdiction.'],
 ['客户提出争议后，先按原文记录书面通知及协商过程，再由公司安排后续。','After a dispute is raised, document written notice and consultation under the original, then let the company arrange next steps.'],
 ['客户质疑某一段效力，不代表销售可以把整份协议当作已取消。','A customer questioning one provision does not allow Sales to treat the whole agreement as cancelled.'],
 ['口头承诺与附表不一致：先确认书面约定并处理差异，不说口头承诺一定自动生效。','When a verbal promise differs from the schedule, verify written terms and resolve the mismatch rather than say it automatically applies.'],
 ['公司曾给某客户宽限，不能据此向其他客户承诺以后都可迟付。','A previous extension for one customer does not let Sales promise late payment is always allowed.'],
 ['把账单用于申请时只分享所需资料，不因为签了协议就把整份资料发到无关群组。','When using a bill for an application, share only necessary details rather than post it to an unrelated group because an agreement was signed.'],
 ['公司采取一种补救措施，不代表其他权利自动消失；实际处理由公司确认。','One remedy being used does not automatically remove other rights; the company confirms the actual response.'],
 ['协议终止后仍有未结款项，不可直接当作所有付款和资料义务都结束。','After termination, outstanding amounts do not automatically vanish along with every payment or data obligation.'],
 ['阅读“Total Price”时应回到协议定义和 Schedule I 的金额，不把某个设备单价当作合同总价。','Read Total Price against its definition and Schedule I, rather than treating one equipment line price as the contract total.']
 ];
 function explain(s,changed,en){
  const n=Number((s.match(/^(\d+)\./)||[])[1]),d=details[n-1];
  const attention=en?'Read the referenced original paragraphs together, confirm the actual facts and written arrangements, and ask your supervisor before making commitments.':'结合相关原文、实际资料与书面约定核对；有疑问先交主管确认，再向客户承诺。';
  let meaning=d?d[en?1:0]:section(s,false,en),check=d?d[en?3:2]:attention,example=d?d[en?5:4]:examples[n-6]?.[en?1:0];
  if(s==='SCHEDULE I'){check=en?'Cross-check copied quotation, confirmed form and generated file. Ensure equipment quantities, total, payment milestones and warranties agree.':'对照复制报价、已确认表单和生成文件，核对设备数量、总价、付款阶段及保修是否一致。';example=en?'For RM40,000 with unchanged master milestones, 5% / 45% / 50% means RM2,000 / RM18,000 / RM20,000. If milestones were edited, recalculate and verify the current terms.':'总价 RM40,000 且沿用母版 5%／45%／50% 时，分别为 RM2,000／RM18,000／RM20,000；改过付款比例就必须按当前约定重新核对。';}
  if(s.startsWith('Signing'))example=en?'A sales representative may prepare the form, but the company signature must use an actually authorised person; the witness is a separate role.':'销售可以准备资料，但公司签署必须填写真正获授权的人；见证人是另一项角色，不自动与销售相同。';
  return {meaning,attention:check,example:example||(en?'Before sending, compare names, dates, identity details and repeated fields in the cover, signing page and schedule.':'发送前，对照封面、签署页及附表的姓名、日期、证件资料和重复字段。'),warning:changed?(en?'This section has changed. These master-based explanations may no longer apply; review the current text.':'本章节已修改：以下母版说明可能不再适用，请核对当前正文。'):''};
 }
 function equipment(d,en){
  const e=window.AGCatalog?.entries.find(e=>e.field==='inverterModel'&&d.inverterModel.includes(e.code));
  let a=en?'Verify the quotation model, quantity, customer supply phase and manufacturer compatibility; a catalog selection is not compatibility approval.':'请核对报价型号、数量、客户供电相位及厂家兼容资料；选中目录型号不代表兼容性已通过。';
  if(e){const type=e.type==='micro'?(en?'Microinverter: check module connections and the separate PCS where storage is used. ':'微型逆变器：核对组件连接；储能方案另核对 PCS。 '):e.type==='string'?(en?'String inverter: storage equipment is not implied by this selection. ':'并网串式逆变器：选择该型号不代表已包含储能设备。 '):(en?'Hybrid inverter: check its supported battery and supply requirements. ':'混合逆变器：核对支持的电池及供电要求。 ');a=type+a;}
  if(e?.label){const hint=e.label.match(/\((\d+(?:\.\d+)?kW, (?:Single|Three) Phase(?: HV| LV)?)\)$/);if(hint)a+=(en?' Catalog reminder: ':' 目录提示：')+hint[1]+(en?' (not agreement text).':'（不写入协议）。');}
  if(!d.batteryModel)a+=(en?' No battery is selected.':' 当前未选电池。');
  return a;
 }
 window.AGGuidance=Object.freeze({section,equipment,explain});
})();
