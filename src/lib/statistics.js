import { ITEMS } from '../data/survey.js';

export function calculateStatistics(records, includeDemo = false) {
  const selected = records.filter(record => includeDemo || !record.isDemo);
  return ITEMS.map(item => {
    const n = selected.length;
    const content = selected.map(record => record.answers[item.code].content);
    const wording = selected.map(record => record.answers[item.code].wording);
    return { ...item, n,
      contentMean: n ? content.reduce((sum, value) => sum + value, 0) / n : null,
      wordingMean: n ? wording.reduce((sum, value) => sum + value, 0) / n : null,
      contentCvi: n ? 100 * content.filter(value => value >= 4).length / n : null,
      wordingCvi: n ? 100 * wording.filter(value => value >= 4).length / n : null,
      suggestions: selected.filter(record => record.answers[item.code].comment.trim()).map(record => ({
        name: record.expert.name, text: record.answers[item.code].comment,
      })),
    };
  });
}
export const formatScore = value => value == null ? '—' : value.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatPercent = value => value == null ? '—' : `${value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
