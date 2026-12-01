export const COLLECTION_URL = import.meta.env.VITE_SUBMISSION_URL || '';
export const SHEET_URL = import.meta.env.VITE_RESPONSE_SHEET_URL || 'https://docs.google.com/spreadsheets/d/12hqm5cVf5ecPEOZhJAHwbL2rD_tOf8qWi4ZkIwyKqQI/edit';
export const collectionEnabled = Boolean(COLLECTION_URL);

export async function sendSubmission(record) {
  if (!collectionEnabled) throw new Error('Nơi nhận phiếu trực tuyến chưa được kết nối. Phiếu vẫn được giữ trên máy để tải bản sao.');
  const response = await fetch(COLLECTION_URL, {
    method: 'POST', credentials: 'omit', redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(record), signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Nơi nhận phiếu chưa phản hồi thành công. Vui lòng thử lại.');
  const result = await response.json();
  if (!result.ok || result.id !== record.id) throw new Error(result.error || 'Chưa xác nhận được việc lưu phiếu. Vui lòng thử lại.');
  return result;
}
