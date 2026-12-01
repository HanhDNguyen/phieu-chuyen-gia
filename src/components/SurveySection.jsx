import { AlertCircle, Check, ChevronLeft, ChevronRight, FileText, MessageSquareText, Send } from 'lucide-react';
import { isComplete, countCompleted } from '../data/survey.js';

function Rating({ code, criterion, value, onChange, disabled }) {
  const label = criterion === 'content' ? 'Phù hợp nội dung' : 'Phù hợp diễn đạt';
  return <fieldset className={`rating ${criterion}`} disabled={disabled}>
    <legend className="sr-only">{code} — {label}</legend>
    {[1, 2, 3, 4, 5].map(score => <label className={`rating-option ${value === score ? 'selected' : ''}`} key={score}>
      <input type="radio" name={`${code}-${criterion}`} value={score} checked={value === score}
        aria-label={`${code} ${label} ${score}`} onChange={() => onChange(score)} />
      <span>{score}</span>
    </label>)}
  </fieldset>;
}

export default function SurveySection({ section, answers, comment, fontSize, onAnswer, onComment, onNavigate, onSubmit, submitted, locked }) {
  const complete = countCompleted(answers, section.items);
  return <div id={`panel-${section.id}`} role="tabpanel" aria-labelledby={`tab-${section.id}`}>
    <div className="section-heading"><div><span className="eyebrow">PHẦN {section.number} / 8</span><h2>{section.title}</h2></div>
      <span className={`section-counter ${complete === section.items.length ? 'complete' : ''}`}>
        {complete === section.items.length && <Check size={14} />}{complete}/{section.items.length} câu hoàn thành</span>
    </div>
    <section className="card context-card" aria-label="Ngữ cảnh câu hỏi">
      <div className="context-title"><FileText size={21} /><p><strong>Câu hỏi dành cho người tham gia khảo sát:</strong> {section.prompt}</p></div>
      <div className="scale-box"><strong>Quy ước thang đo câu trả lời của người khảo sát:</strong><p>{section.scale}</p></div>
      <p className="context-note">* Quy ước thang đo nêu trên để Quý Chuyên gia đối chiếu ngữ cảnh thực tế khi đánh giá.</p>
    </section>
    <section className="card evaluation-card" aria-label="Bảng đánh giá của chuyên gia">
      <div className="card-heading"><h3>BẢNG ĐÁNH GIÁ CỦA CHUYÊN GIA</h3><div className="legend">
        <span><i className="dot navy" />Tiêu chí NỘI DUNG</span><span><i className="dot emerald" />Tiêu chí DIỄN ĐẠT</span></div></div>
      <div className="table-scroll"><table className="evaluation-table" style={{ '--table-font-size': `${fontSize}px` }}>
        <colgroup><col className="col-order" /><col className="col-code" /><col className="col-statement" /><col className="col-rating" /><col className="col-rating" /><col className="col-comment" /></colgroup>
        <thead><tr><th scope="col">STT</th><th scope="col">MÃ</th><th scope="col">NỘI DUNG PHÁT BIỂU</th>
          <th scope="col" className="content-cell">PHÙ HỢP NỘI DUNG<small>(1: rất không phù hợp<br />→ 5: rất phù hợp)</small></th>
          <th scope="col" className="wording-cell">PHÙ HỢP DIỄN ĐẠT<small>(1: rất không phù hợp<br />→ 5: rất phù hợp)</small></th>
          <th scope="col">ĐỀ XUẤT CHỈNH SỬA<small>(NẾU CÓ)</small></th></tr></thead>
        <tbody>{section.items.map(item => {
          const answer = answers[item.code] ?? {};
          return <tr key={item.code} data-testid={`item-${item.code}`}>
            <td className="order-cell">{item.number}</td>
            <td className="code-cell"><span className="code-badge">{item.code}</span></td>
            <th scope="row" className="statement-cell"><span>{item.text}</span>
              {!isComplete(answer) && <small className="incomplete"><AlertCircle size={12} />Chưa chọn đủ 2 tiêu chí</small>}</th>
            <td className="content-cell"><span className="mobile-criterion">Phù hợp nội dung</span>
              <Rating code={item.code} criterion="content" value={answer.content} disabled={locked} onChange={value => onAnswer(item.code, 'content', value)} /></td>
            <td className="wording-cell"><span className="mobile-criterion">Phù hợp diễn đạt</span>
              <Rating code={item.code} criterion="wording" value={answer.wording} disabled={locked} onChange={value => onAnswer(item.code, 'wording', value)} /></td>
            <td className="comment-cell"><textarea aria-label={`Đề xuất chỉnh sửa ${item.code}`} placeholder="Đề xuất chỉnh sửa (nếu có)..."
              rows={3} maxLength={5000} value={answer.comment ?? ''} disabled={locked} onChange={event => onAnswer(item.code, 'comment', event.target.value)} /></td>
          </tr>;
        })}</tbody>
      </table></div>
    </section>
    <section className="card group-comment"><label htmlFor={`comment-${section.id}`}><MessageSquareText size={19} /><span>Ý kiến chung của chuyên gia về câu hỏi, thang trả lời và các phát biểu trong nhóm này (nếu có)</span></label>
      <textarea id={`comment-${section.id}`} rows={3} maxLength={5000} placeholder="Quý Chuyên gia vui lòng ghi ý kiến bổ sung tại đây…" value={comment ?? ''}
        disabled={locked} onChange={event => onComment(event.target.value)} />
    </section>
    <div className="section-navigation"><button className="button" disabled={section.number === 1} onClick={() => onNavigate(section.number - 2)}><ChevronLeft size={18} />Phần trước</button>
      <span className="navigation-label">Phần {section.number} trên 8</span>
      {section.number < 8 ? <button className="button button-primary" onClick={() => onNavigate(section.number)}>Phần tiếp theo<ChevronRight size={18} /></button>
        : <button className="button button-emerald" onClick={onSubmit}>{submitted ? <Check size={18} /> : <Send size={18} />}{submitted ? 'Xem phiếu đã gửi' : 'Gửi phiếu đánh giá'}</button>}
    </div>
  </div>;
}
