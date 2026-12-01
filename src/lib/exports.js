import { INSTRUMENT_ID, ITEMS, SECTIONS } from '../data/survey.js';
import { calculateStatistics } from './statistics.js';

export function csvCell(value) {
  let cell = String(value ?? '');
  // Prevent spreadsheet formulas supplied in free-text responses from executing.
  if (/^[\s\uFEFF]*[=+@-]/.test(cell)) cell = `'${cell}`;
  return `"${cell.replaceAll('"', '""')}"`;
}
export const toCsv = rows => '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
export function downloadText(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function exportJson(records, filename = 'phieu-chuyen-gia.json') {
  downloadText(filename, JSON.stringify({ schemaVersion: 1, instrumentId: INSTRUMENT_ID,
    exportedAt: new Date().toISOString(), submissions: records }, null, 2), 'application/json;charset=utf-8');
}
export function recordsCsv(records) {
  const rows = [['Mã phiếu', 'Thời gian gửi', 'Dữ liệu thử', 'Họ tên', 'Học hàm/Học vị', 'Đơn vị công tác', 'Email/SĐT',
    ...ITEMS.flatMap(item => [`${item.code} - Nội dung`, `${item.code} - Diễn đạt`, `${item.code} - Đề xuất`]),
    ...SECTIONS.map(section => `Phần ${section.number} - Ý kiến chung`)]];
  for (const record of records) rows.push([record.id, record.submittedAt, record.isDemo ? 'Có' : 'Không',
    record.expert.name, record.expert.qualification, record.expert.organization, record.expert.contact,
    ...ITEMS.flatMap(item => [record.answers[item.code].content, record.answers[item.code].wording, record.answers[item.code].comment]),
    ...SECTIONS.map(section => record.sectionComments[section.id] ?? '')]);
  return toCsv(rows);
}
export function exportRecordsCsv(records) {
  downloadText('phieu-chuyen-gia-du-lieu.csv', recordsCsv(records), 'text/csv;charset=utf-8');
}
export function reportCsv(records, includeDemo = false) {
  const rows = [
    ['BÁO CÁO ĐÁNH GIÁ THANG ĐO - NHÓM NGHIÊN CỨU SỐ 163'],
    ['Phiếu được tính', records.filter(record => includeDemo || !record.isDemo).length],
    ['Bao gồm dữ liệu thử', includeDemo ? 'Có' : 'Không'],
    ['I-CVI (%)', 'Số chuyên gia chấm từ 4 trở lên / tổng số chuyên gia × 100, tính riêng từng tiêu chí.'],
    [],
    ['STT', 'Mã', 'Phát biểu', 'Số chuyên gia', 'TB Nội dung', 'TB Diễn đạt', 'I-CVI Nội dung (%)', 'I-CVI Diễn đạt (%)', 'Đề xuất chỉnh sửa'],
    ...calculateStatistics(records, includeDemo).map(item => [item.number, item.code, item.text, item.n,
      item.contentMean?.toFixed(4) ?? '', item.wordingMean?.toFixed(4) ?? '',
      item.contentCvi?.toFixed(2) ?? '', item.wordingCvi?.toFixed(2) ?? '',
      item.suggestions.map(suggestion => `${suggestion.name}: ${suggestion.text}`).join('\n')]),
    [], ['Ý KIẾN CHUNG THEO NHÓM'], ['Phần', 'Nhóm thang đo', 'Chuyên gia', 'Ý kiến'],
  ];
  for (const section of SECTIONS) for (const record of records.filter(value => includeDemo || !value.isDemo)) {
    if (record.sectionComments[section.id]?.trim()) rows.push([section.number, section.title, record.expert.name, record.sectionComments[section.id]]);
  }
  return toCsv(rows);
}
export function exportReport(records, includeDemo) {
  downloadText('bao-cao-chuyen-gia.csv', reportCsv(records, includeDemo), 'text/csv;charset=utf-8');
}
