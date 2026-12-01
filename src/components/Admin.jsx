import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, FileJson, FileSpreadsheet, Eye, ShieldCheck, Upload, Users, BarChart3, MessageSquareText } from 'lucide-react';
import { SECTIONS } from '../data/survey.js';
import { mergeRecords, parseImport, readRecords, writeRecords } from '../lib/records.js';
import { calculateStatistics, formatPercent, formatScore } from '../lib/statistics.js';
import { exportJson, exportRecordsCsv, exportReport } from '../lib/exports.js';
import { SHEET_URL } from '../lib/collection.js';
import Modal from './Modal.jsx';

export function AdminLogin({ onLogin, onClose }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  return <Modal title="Khu vực Quản trị" onClose={onClose}>
    <p className="muted modal-description">Nhập mật khẩu để xem và tổng hợp các phiếu lưu trên trình duyệt này.</p>
    <form onSubmit={event => { event.preventDefault(); if (password === 'admin123') onLogin(); else setError('Mật khẩu chưa đúng. Vui lòng thử lại.'); }}>
      <label className="field"><span>Mật khẩu quản trị</span><input type="password" required value={password} autoComplete="current-password" onChange={event => setPassword(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions"><button type="button" className="button" onClick={onClose}>Hủy</button><button className="button button-primary" type="submit"><ShieldCheck size={17} />Đăng nhập</button></div>
    </form>
  </Modal>;
}

function RecordDetail({ record, onClose }) {
  return <Modal title={`Phiếu của ${record.expert.name}`} onClose={onClose} wide>
    <p className="muted">{record.expert.qualification} · {record.expert.organization}<br />{record.expert.contact}</p>
    <p className="record-date">Gửi lúc {new Date(record.submittedAt).toLocaleString('vi-VN')}{record.isDemo && ' · Phiếu thử'}</p>
    <div className="detail-scroll">{SECTIONS.map(section => <section className="record-section" key={section.id}>
      <h3>Phần {section.number}: {section.title}</h3>
      {section.items.map(item => <div className="record-answer" key={item.code}>
        <p><span className="code-badge">{item.code}</span> {item.text}</p>
        <div className="answer-scores"><span>Nội dung: <b>{record.answers[item.code].content}/5</b></span><span>Diễn đạt: <b>{record.answers[item.code].wording}/5</b></span></div>
        {record.answers[item.code].comment && <p className="quoted-comment">{record.answers[item.code].comment}</p>}
      </div>)}
      {record.sectionComments[section.id] && <p className="quoted-comment"><b>Ý kiến chung:</b> {record.sectionComments[section.id]}</p>}
    </section>)}</div>
    <div className="modal-actions"><button className="button" onClick={() => exportRecordsCsv([record])}><FileSpreadsheet size={17} />CSV</button><button className="button button-primary" onClick={() => exportJson([record])}><FileJson size={17} />Tải JSON</button></div>
  </Modal>;
}

export default function Admin({ onClose }) {
  const [initial] = useState(() => { try { return { records: readRecords(), error: '' }; } catch (error) { return { records: [], error: error.message }; } });
  const [records, setRecords] = useState(initial.records);
  const [message, setMessage] = useState(initial.error);
  const [includeDemo, setIncludeDemo] = useState(false);
  const [activeTab, setActiveTab] = useState('records');
  const [detail, setDetail] = useState(null);
  const fileInput = useRef(null);
  const statistics = useMemo(() => calculateStatistics(records, includeDemo), [records, includeDemo]);
  const realCount = records.filter(record => !record.isDemo).length;
  const suggestionCount = statistics.reduce((sum, item) => sum + item.suggestions.length, 0);

  async function importFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Tệp vượt quá 10 MB. Vui lòng chia nhỏ tệp để nhập.');
      const merged = mergeRecords(readRecords(), parseImport(await file.text()));
      writeRecords(merged.records);
      setRecords(merged.records);
      setMessage(`Đã nhập ${merged.added} phiếu mới; bỏ qua ${merged.duplicates} phiếu trùng hoàn toàn.`);
    } catch (error) { setMessage(`Không nhập dữ liệu: ${error.message}`); }
  }

  return <main className="app-container admin-page">
    <div className="admin-heading"><div><span className="eyebrow">DÀNH CHO NHÓM NGHIÊN CỨU</span><h1><ShieldCheck size={27} />Khu vực Quản trị</h1><p className="muted">Quản lý phiếu chuyên gia và tổng hợp mức độ phù hợp của thang đo.</p></div>
      <button className="button" onClick={onClose}><ArrowLeft size={17} />Trở về phiếu</button></div>
    <div className="info-banner"><ShieldCheck size={20} /><div><strong>Dữ liệu trong khu vực này được lưu trên trình duyệt hiện tại.</strong>
      <p>Mật khẩu mặc định chỉ mở phần quản trị cục bộ. Bảng Google Sheets tập trung được bảo vệ bằng quyền truy cập tài khoản Google. Nhập tệp JSON để gộp phiếu từ các máy hoặc từ bảng tập trung.</p></div></div>
    <div className="admin-metrics"><div className="card metric"><Users /><span>Phiếu nghiên cứu</span><strong>{realCount}</strong></div>
      <div className="card metric"><FileJson /><span>Phiếu thử</span><strong>{records.length - realCount}</strong></div>
      <div className="card metric"><BarChart3 /><span>Phát biểu được thống kê</span><strong>35</strong></div>
      <div className="card metric"><MessageSquareText /><span>Đề xuất chỉnh sửa</span><strong>{suggestionCount}</strong></div></div>
    <div className="admin-tools">
      <input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" onChange={importFile} aria-label="Nhập tệp JSON" />
      <button className="button" onClick={() => fileInput.current.click()}><Upload size={17} />Nhập JSON</button>
      <button className="button" disabled={!records.length} onClick={() => exportJson(records, 'tat-ca-phieu-chuyen-gia.json')}><FileJson size={17} />Xuất JSON</button>
      <button className="button" disabled={!records.length} onClick={() => exportRecordsCsv(records)}><Download size={17} />Xuất dữ liệu CSV</button>
      <button className="button button-primary" disabled={!records.length} onClick={() => exportReport(records, includeDemo)}><FileSpreadsheet size={17} />Xuất báo cáo Excel (.csv)</button>
      {SHEET_URL && <a className="button button-emerald" href={SHEET_URL} target="_blank" rel="noreferrer"><ExternalLink size={17} />Mở Google Sheets</a>}
    </div>
    {message && <div className="notice" role="status">{message}</div>}
    <div className="admin-tab-bar"><div className="segmented"><button className={activeTab === 'records' ? 'active' : ''} onClick={() => setActiveTab('records')}>Danh sách phiếu ({records.length})</button>
      <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>Thống kê từng câu</button></div>
      <label className="checkbox-label"><input type="checkbox" checked={includeDemo} onChange={event => setIncludeDemo(event.target.checked)} />Tính cả phiếu thử trong thống kê</label></div>
    {activeTab === 'records' ? <section className="card">
      {!records.length ? <div className="empty-state"><FileJson size={38} /><h2>Chưa có phiếu trên trình duyệt này</h2><p>Phiếu đã gửi trên máy này sẽ xuất hiện tại đây. Dùng “Nhập JSON” để gộp thêm dữ liệu.</p></div>
        : <div className="table-scroll"><table className="admin-table"><thead><tr><th>CHUYÊN GIA</th><th>ĐƠN VỊ CÔNG TÁC</th><th>LIÊN HỆ</th><th>THỜI GIAN GỬI</th><th>LOẠI PHIẾU</th><th><span className="sr-only">Thao tác</span></th></tr></thead>
          <tbody>{records.map(record => <tr key={record.id}><td><strong>{record.expert.name}</strong><small>{record.expert.qualification || '—'}</small></td><td>{record.expert.organization || '—'}</td><td>{record.expert.contact || '—'}</td>
            <td>{new Date(record.submittedAt).toLocaleString('vi-VN')}</td><td><span className={`tag ${record.isDemo ? 'tag-amber' : 'tag-green'}`}>{record.isDemo ? 'Phiếu thử' : 'Nghiên cứu'}</span></td>
            <td><button className="button button-small" onClick={() => setDetail(record)}><Eye size={15} />Xem</button></td></tr>)}</tbody></table></div>}
    </section> : <section className="card statistics-card"><div className="card-heading"><div><h3>THỐNG KÊ 35 PHÁT BIỂU</h3><p className="muted">I-CVI = tỷ lệ chuyên gia chấm từ 4 trở lên, tính riêng cho mỗi tiêu chí. Phiếu trong mẫu: {includeDemo ? records.length : realCount}.</p></div></div>
      <div className="table-scroll"><table className="admin-table stats-table"><thead><tr><th>MÃ</th><th>PHÁT BIỂU</th><th>TB NỘI DUNG</th><th>TB DIỄN ĐẠT</th><th>I-CVI NỘI DUNG</th><th>I-CVI DIỄN ĐẠT</th><th>ĐỀ XUẤT CHỈNH SỬA</th></tr></thead>
        <tbody>{statistics.map(item => <tr key={item.code}><td><span className="code-badge">{item.code}</span></td><td>{item.text}</td><td>{formatScore(item.contentMean)}</td><td>{formatScore(item.wordingMean)}</td><td>{formatPercent(item.contentCvi)}</td><td>{formatPercent(item.wordingCvi)}</td>
          <td>{item.suggestions.length ? item.suggestions.map((suggestion, i) => <p className="stat-suggestion" key={i}><b>{suggestion.name}:</b> {suggestion.text}</p>) : '—'}</td></tr>)}</tbody></table></div>
    </section>}
    {activeTab === 'stats' && <section className="card general-feedback"><h3>Ý KIẾN CHUNG THEO NHÓM</h3>{SECTIONS.map(section => <div key={section.id} className="feedback-section"><h4>Phần {section.number}: {section.title}</h4>
      {records.filter(record => (includeDemo || !record.isDemo) && record.sectionComments[section.id]?.trim()).length
        ? records.filter(record => (includeDemo || !record.isDemo) && record.sectionComments[section.id]?.trim()).map(record => <p key={record.id}><b>{record.expert.name}:</b> {record.sectionComments[section.id]}</p>)
        : <p className="muted">Chưa có ý kiến bổ sung.</p>}</div>)}</section>}
    {detail && <RecordDetail record={detail} onClose={() => setDetail(null)} />}
  </main>;
}
