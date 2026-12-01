import { INSTRUMENT_ID, ITEMS, SECTIONS, countCompleted, isComplete, isScore } from '../data/survey.js';

export const STORAGE_KEYS = { draft: `${INSTRUMENT_ID}:draft`, records: `${INSTRUMENT_ID}:submissions` };
export const emptyExpert = () => ({ name: '', qualification: '', organization: '', contact: '' });
export const newDraft = () => ({
  schemaVersion: 1, instrumentId: INSTRUMENT_ID, id: crypto.randomUUID(),
  expert: emptyExpert(), answers: {}, sectionComments: {}, activeSection: 0,
  fontSize: 15, isDemo: false, submittedAt: null,
});

function text(value, max = 5000) {
  if (typeof value !== 'string' || value.length > max) throw new Error('Dữ liệu văn bản không hợp lệ hoặc quá dài.');
  return value;
}

export function normalizeRecord(value) {
  if (!value || value.schemaVersion !== 1 || value.instrumentId !== INSTRUMENT_ID) {
    throw new Error('Tệp không thuộc bộ phiếu 35 phát biểu của Nhóm nghiên cứu số 163.');
  }
  if (typeof value.id !== 'string' || !/^[a-zA-Z0-9_-]{10,100}$/.test(value.id)) throw new Error('Mã phiếu không hợp lệ.');
  if (!value.submittedAt || !Number.isFinite(Date.parse(value.submittedAt))) throw new Error('Thời gian gửi phiếu không hợp lệ.');
  const expert = {
    name: text(value.expert?.name, 200).trim(),
    qualification: text(value.expert?.qualification ?? '', 200).trim(),
    organization: text(value.expert?.organization ?? '', 400).trim(),
    contact: text(value.expert?.contact ?? '', 200).trim(),
  };
  if (!expert.name) throw new Error('Phiếu thiếu họ tên chuyên gia.');
  const answers = {};
  for (const item of ITEMS) {
    const answer = value.answers?.[item.code];
    if (!isComplete(answer)) throw new Error(`Phiếu ${expert.name}: ${item.code} chưa đủ 2 điểm hợp lệ (1–5).`);
    answers[item.code] = { content: answer.content, wording: answer.wording, comment: text(answer.comment ?? '') };
  }
  const sectionComments = Object.fromEntries(SECTIONS.map(section => [section.id, text(value.sectionComments?.[section.id] ?? '')]));
  return { schemaVersion: 1, instrumentId: INSTRUMENT_ID, id: value.id, submittedAt: value.submittedAt,
    expert, answers, sectionComments, isDemo: value.isDemo === true };
}

export function parseImport(payload) {
  const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
  const list = Array.isArray(parsed) ? parsed : parsed?.submissions ?? [parsed];
  if (!Array.isArray(list) || list.length > 10000 || list.length === 0) throw new Error('Tệp cần chứa từ 1 đến 10.000 phiếu.');
  return list.map(normalizeRecord);
}

export function mergeRecords(existing, incoming) {
  const map = new Map(existing.map(record => [record.id, record]));
  let added = 0;
  let duplicates = 0;
  for (const value of incoming) {
    const record = normalizeRecord(value);
    const previous = map.get(record.id);
    if (previous) {
      if (JSON.stringify(normalizeRecord(previous)) !== JSON.stringify(record)) {
        throw new Error(`Trùng mã phiếu nhưng khác nội dung: ${record.expert.name}. Dữ liệu cũ được giữ nguyên.`);
      }
      duplicates++;
    } else { map.set(record.id, record); added++; }
  }
  return { records: [...map.values()].sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)), added, duplicates };
}

export function readRecords() {
  const raw = localStorage.getItem(STORAGE_KEYS.records);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Danh sách phiếu trong trình duyệt bị lỗi. Hãy khôi phục bản sao.');
  return parsed.map(normalizeRecord);
}
export function writeRecords(records) { localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records)); }

export function loadDraft() {
  const base = newDraft();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.draft);
    if (!raw) return { draft: base, error: '' };
    const saved = JSON.parse(raw);
    if (saved.instrumentId !== INSTRUMENT_ID || saved.schemaVersion !== 1) throw new Error('Bản nháp không tương thích.');
    const answers = {};
    for (const item of ITEMS) {
      const answer = saved.answers?.[item.code];
      if (answer) answers[item.code] = {
        content: isScore(answer.content) ? answer.content : null,
        wording: isScore(answer.wording) ? answer.wording : null,
        comment: typeof answer.comment === 'string' ? answer.comment.slice(0, 5000) : '',
      };
    }
    const expert = Object.fromEntries(Object.keys(emptyExpert()).map(key => [key, typeof saved.expert?.[key] === 'string' ? saved.expert[key] : '']));
    const sectionComments = Object.fromEntries(SECTIONS.map(section => [section.id,
      typeof saved.sectionComments?.[section.id] === 'string' ? saved.sectionComments[section.id].slice(0, 5000) : '']));
    return { draft: { ...base, id: /^[a-zA-Z0-9_-]{10,100}$/.test(saved.id) ? saved.id : base.id,
      expert, answers, sectionComments,
      activeSection: Math.min(7, Math.max(0, Number.isInteger(saved.activeSection) ? saved.activeSection : 0)),
      fontSize: Math.min(20, Math.max(13, Number.isInteger(saved.fontSize) ? saved.fontSize : 15)),
      isDemo: saved.isDemo === true,
      submissionAttempt: saved.submissionAttempt ? normalizeRecord(saved.submissionAttempt) : null,
      cloudReceived: saved.cloudReceived === true,
      submittedAt: countCompleted(answers) === ITEMS.length && Number.isFinite(Date.parse(saved.submittedAt)) ? saved.submittedAt : null,
      updatedAt: saved.updatedAt ?? null,
    }, error: '' };
  } catch {
    return { draft: base, error: 'Không đọc được bản nháp đã lưu. Bản gốc chưa bị thay đổi; hãy kiểm tra quyền lưu trữ của trình duyệt.' };
  }
}
export function createSubmission(draft) {
  return normalizeRecord({ ...draft, submittedAt: draft.submittedAt || new Date().toISOString() });
}
