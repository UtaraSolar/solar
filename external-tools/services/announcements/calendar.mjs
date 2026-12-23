// BKPP official annual schedules, downloaded and checked 2026-10-29.
// Subject-to-change dates remain disabled until an administrator confirms them.
export const calendarSources = [
  { year: 2026, sha256: '415023261014e30880b0fbb7a40c47a9655605183ef976204489d760fed769a3', url: 'https://www.kabinet.gov.my/storage/2025/08/HKA-2026.pdf' },
  { year: 2027, sha256: '4b13d6b956ebba64e8ca80209f838439b2956a193fa37957e6446531752f96f9', url: 'https://www.kabinet.gov.my/storage/2026/08/HKA_2027.pdf' }];
const names = {
  cny: ['农历新年', 'Chinese New Year', 'Tahun Baru Cina'], raya: ['开斋节', 'Hari Raya Aidilfitri', 'Hari Raya Aidilfitri'], labour: ['劳动节', 'Labour Day', 'Hari Pekerja'],
  haji: ['哈芝节', 'Hari Raya Aidiladha', 'Hari Raya Aidiladha'], wesak: ['卫塞节', 'Wesak Day', 'Hari Wesak'], king: ['国家元首诞辰', 'Birthday of the Yang di-Pertuan Agong', 'Hari Keputeraan Yang di-Pertuan Agong'],
  muharam: ['回历元旦', 'Awal Muharam', 'Awal Muharam'], maulid: ['先知穆罕默德诞辰', 'Maulidur Rasul', 'Maulidur Rasul'], national: ['国庆日', 'National Day', 'Hari Kebangsaan'],
  malaysia: ['马来西亚日', 'Malaysia Day', 'Hari Malaysia'], deepavali: ['屠妖节', 'Deepavali', 'Deepavali'], christmas: ['圣诞节', 'Christmas', 'Krismas'] };
const rows = {
  2026: [['cny', '02-17'], ['raya', '03-21', true], ['labour', '05-01'], ['haji', '05-27', true], ['wesak', '05-31'], ['king', '06-01'], ['muharam', '06-17'], ['maulid', '08-25'], ['national', '08-31'], ['malaysia', '09-16'], ['deepavali', '11-08', true], ['christmas', '12-25']],
  2027: [['cny', '02-06'], ['raya', '03-10', true], ['labour', '05-01'], ['haji', '05-17', true], ['wesak', '05-20'], ['muharam', '06-06'], ['king', '06-07'], ['maulid', '08-15'], ['national', '08-31'], ['malaysia', '09-16'], ['deepavali', '10-28', true], ['christmas', '12-25']],
  2028: [['cny', '01-26', true], ['raya', '02-27', true], ['wesak', '04-24', true], ['labour', '05-01', true], ['haji', '05-05', true], ['muharam', '05-25', true], ['king', '06-03', true], ['maulid', '08-03', true], ['national', '08-31', true], ['malaysia', '09-16', true], ['deepavali', '10-17', true], ['christmas', '12-25', true]] };
export const calendar = Object.entries(rows).flatMap(([year, events]) => events.map(([key, day, tentative = false]) => ({
  id: `holiday-${year}-${key}`, date: year + '-' + day, title: { zh: names[key][0], en: names[key][1], ms: names[key][2] }, tentative, provisional: year === '2028',
  source: year === '2028' ? 'https://www.hw.ac.uk/document-library/malaysia/study/Malaysia-Campus-Holidays-2026-2031.pdf' : calendarSources.find(x => String(x.year) === year).url,
  scope: key === 'deepavali' ? 'festival' : 'national', verifiedAt: '2026-10-29' })));
const DAY = 864e5;
export const holidayOn = (h, c) => !h.provisional && !c.disabledHolidays.includes(h.id) && (!h.tentative || c.confirmedHolidays.includes(h.id));
export function holidayNotices(c, now) {
  if (!c.holidayEnabled) return [];
  const date = new Date(now + 288e5).toISOString().slice(0, 10);
  return calendar.filter(h => h.date === date && holidayOn(h, c)).map(h => {
    const start = Date.parse(h.date + 'T00:00:00+08:00');
    return { id: h.id, revision: 1, kind: 'festival', level: 'normal', priority: c.holidayPriority ?? 80, title: h.title,
      body: { zh: '祝大家' + h.title.zh + '愉快。公司营业与休假安排请以公司公告为准。', en: 'Wishing everyone a happy ' + h.title.en + '. Check company announcements for operating hours and leave arrangements.', ms: 'Selamat menyambut ' + h.title.ms + '. Sila rujuk pengumuman syarikat untuk waktu operasi dan cuti.' },
      startAt: new Date(start).toISOString(), endAt: new Date(start + DAY).toISOString(), source: h.source, automatic: true };
  });
}
