/** Bound Apps Script for the newly created private response spreadsheet. */
var INSTRUMENT_ID = 'nhom-163-shopee-expert-v1';
var CODES = ['TT1','TT2','TT3','TT4','KN1','KN2','KN3','KN4','QT1','QT2','QT3','QT4','QT5','HH1','HH2','HH3','HH4','HD1','HD2','HD3','HD4','HD5','ND1','ND2','ND3','ND4','ND5','QB1','QB2','QB3','QB4','GQ1','GQ2','GQ3','GQ4'];
var GROUPS = ['TT','KN','QT','HH','HD','ND','QB','GQ'];
var RESPONSE_SHEET = 'Phieu tra loi';
var CAPACITY = 10000;

function responseHeaders_() {
  var headers = ['Ma phieu','Thoi gian gui (ISO)','Du lieu thu','Ho ten','Hoc ham - Hoc vi','Don vi cong tac','Email - SDT'];
  CODES.forEach(function(code) { headers.push(code + ' - Noi dung', code + ' - Dien dat', code + ' - De xuat'); });
  GROUPS.forEach(function(_, i) { headers.push('Phan ' + (i + 1) + ' - Y kien chung'); });
  headers.push('Kiem tra toan ven');
  return headers;
}

function setupSurvey() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Mở Apps Script từ Tiện ích mở rộng của bảng nhận phiếu trước khi chạy thiết lập.');
  var sheet = book.getSheetByName(RESPONSE_SHEET);
  if (!sheet) throw new Error('Không tìm thấy trang Phieu tra loi trong bảng nhận phiếu.');
  var expected = responseHeaders_();
  var actual = sheet.getRange(1, 1, 1, expected.length).getValues()[0];
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Cột dữ liệu không đúng cấu trúc. Không thay đổi dữ liệu đã có.');
  if (sheet.getMaxRows() < CAPACITY + 1) sheet.insertRowsAfter(sheet.getMaxRows(), CAPACITY + 1 - sheet.getMaxRows());
  PropertiesService.getScriptProperties().setProperty('SURVEY_SHEET_ID', book.getId());
  onOpen();
  return 'Đã kết nối bảng nhận phiếu. Tiếp theo: Triển khai > Lần triển khai mới > Ứng dụng web.';
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Phiếu chuyên gia').addItem('Xuất toàn bộ phiếu JSON', 'exportAllJson').addToUi();
}

function getBook_() {
  var id = PropertiesService.getScriptProperties().getProperty('SURVEY_SHEET_ID');
  if (!id) throw new Error('Chủ sở hữu chưa chạy setupSurvey.');
  return SpreadsheetApp.openById(id);
}

function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({ ok: true, service: INSTRUMENT_ID, configured: Boolean(PropertiesService.getScriptProperties().getProperty('SURVEY_SHEET_ID')) }); }

function plainText_(value, max) {
  if (typeof value !== 'string' || value.length > max) throw new Error('Dữ liệu văn bản không hợp lệ.');
  return value;
}

function validate_(value) {
  if (!value || value.schemaVersion !== 1 || value.instrumentId !== INSTRUMENT_ID) throw new Error('Bộ phiếu không hợp lệ.');
  if (typeof value.id !== 'string' || !/^[a-zA-Z0-9_-]{10,100}$/.test(value.id)) throw new Error('Mã phiếu không hợp lệ.');
  if (typeof value.submittedAt !== 'string' || !isFinite(Date.parse(value.submittedAt))) throw new Error('Thời gian gửi không hợp lệ.');
  if (!value.expert) throw new Error('Thiếu thông tin chuyên gia.');
  var expert = {
    name: plainText_(value.expert.name, 200).trim(),
    qualification: plainText_(value.expert.qualification || '', 200).trim(),
    organization: plainText_(value.expert.organization || '', 400).trim(),
    contact: plainText_(value.expert.contact || '', 200).trim(),
  };
  if (!expert.name) throw new Error('Thiếu họ tên chuyên gia.');
  var answers = {};
  CODES.forEach(function(code) {
    var answer = value.answers && value.answers[code];
    if (!answer || !Number.isInteger(answer.content) || answer.content < 1 || answer.content > 5 || !Number.isInteger(answer.wording) || answer.wording < 1 || answer.wording > 5) throw new Error(code + ': cần đủ 2 điểm từ 1 đến 5.');
    answers[code] = { content: answer.content, wording: answer.wording, comment: plainText_(answer.comment || '', 5000) };
  });
  var sectionComments = {};
  GROUPS.forEach(function(group) { sectionComments[group] = plainText_((value.sectionComments && value.sectionComments[group]) || '', 5000); });
  return { schemaVersion: 1, instrumentId: INSTRUMENT_ID, id: value.id, submittedAt: value.submittedAt, expert: expert, answers: answers, sectionComments: sectionComments, isDemo: value.isDemo === true };
}

function safeCell_(value) {
  if (typeof value === 'string' && /^[\s\uFEFF]*[=+@-]/.test(value)) return "'" + value;
  return value;
}

function recordRow_(record, hash) {
  var e = record.expert;
  var row = [record.id, record.submittedAt, record.isDemo ? 1 : 0, e.name, e.qualification, e.organization, e.contact];
  CODES.forEach(function(code) { var a = record.answers[code]; row.push(a.content, a.wording, a.comment); });
  GROUPS.forEach(function(group) { row.push(record.sectionComments[group]); });
  row.push(hash);
  return row.map(safeCell_);
}

function doPost(event) {
  var lock = LockService.getScriptLock();
  try {
    if (!event || !event.postData || event.postData.contents.length > 300000) throw new Error('Yêu cầu gửi phiếu không hợp lệ.');
    var record = validate_(JSON.parse(event.postData.contents));
    var hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(record), Utilities.Charset.UTF_8).map(function(byte) { return ('0' + (byte & 255).toString(16)).slice(-2); }).join('');
    lock.waitLock(10000);
    var sheet = getBook_().getSheetByName(RESPONSE_SHEET);
    if (!sheet) throw new Error('Không tìm thấy bảng nhận phiếu.');
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var existing = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(record.id).matchEntireCell(true).useRegularExpression(false).findNext();
      if (existing) {
        if (sheet.getRange(existing.getRow(), responseHeaders_().length).getValue() !== hash) throw new Error('Mã phiếu đã tồn tại với nội dung khác. Vui lòng liên hệ nhóm nghiên cứu.');
        return json_({ ok: true, id: record.id, duplicate: true });
      }
    }
    if (lastRow >= CAPACITY + 1) throw new Error('Bảng nhận phiếu đã đạt giới hạn. Vui lòng liên hệ nhóm nghiên cứu.');
    var row = recordRow_(record, hash);
    sheet.getRange(lastRow + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    return json_({ ok: true, id: record.id, duplicate: false });
  } catch (error) {
    console.error(error.message);
    return json_({ ok: false, error: error.message || 'Không lưu được phiếu. Vui lòng thử lại.' });
  } finally { if (lock.hasLock()) lock.releaseLock(); }
}

function rowRecord_(row) {
  var answers = {}, sectionComments = {};
  CODES.forEach(function(code, i) { var at = 7 + i * 3; answers[code] = { content: Number(row[at]), wording: Number(row[at + 1]), comment: String(row[at + 2] || '') }; });
  GROUPS.forEach(function(group, i) { sectionComments[group] = String(row[112 + i] || ''); });
  return validate_({ schemaVersion:1, instrumentId:INSTRUMENT_ID, id:String(row[0]), submittedAt:row[1] instanceof Date ? row[1].toISOString() : String(row[1]), isDemo:Number(row[2]) === 1,
    expert:{name:String(row[3]),qualification:String(row[4] || ''),organization:String(row[5] || ''),contact:String(row[6] || '')}, answers:answers, sectionComments:sectionComments });
}

function exportAllJson() {
  // This function is only available to the authenticated spreadsheet owner/editor.
  // Neither the public GET endpoint nor POST returns response records.
  var sheet = getBook_().getSheetByName(RESPONSE_SHEET);
  var records = sheet.getLastRow() > 1 ? sheet.getRange(2,1,sheet.getLastRow()-1,responseHeaders_().length).getValues().filter(function(row) { return row[0]; }).map(rowRecord_) : [];
  var json = JSON.stringify({schemaVersion:1,instrumentId:INSTRUMENT_ID,exportedAt:new Date().toISOString(),submissions:records});
  var encoded = Utilities.base64Encode(json, Utilities.Charset.UTF_8);
  var html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body style="font:14px Arial;padding:20px;line-height:1.7"><h3>Xuất phiếu chuyên gia</h3><p>Có ' + records.length + ' phiếu trong bảng.</p><button id="download" style="padding:12px 20px;cursor:pointer">Tải JSON</button><p>Nhập tệp này vào Khu vực Quản trị để tổng hợp tất cả phiếu.</p><script>document.getElementById("download").onclick=function(){var bytes=Uint8Array.from(atob("' + encoded + '"),function(c){return c.charCodeAt(0)});var u=URL.createObjectURL(new Blob([bytes],{type:"application/json"}));var a=document.createElement("a");a.href=u;a.download="tat-ca-phieu-chuyen-gia.json";a.click();setTimeout(function(){URL.revokeObjectURL(u)},10000)};<\/script></body></html>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(460).setHeight(280),'Tải dữ liệu JSON');
}
