import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Check, CheckCircle2, ClipboardList, CloudCheck, Download, FileJson, LoaderCircle, Pencil, RotateCcw, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { ITEMS, RESEARCH_TEAM, SECTIONS, SUBTITLE, TITLE, TOTAL_ITEMS, countCompleted, isComplete } from './data/survey.js';
import { STORAGE_KEYS, createSubmission, loadDraft, mergeRecords, newDraft, readRecords, writeRecords } from './lib/records.js';
import { exportJson, exportRecordsCsv } from './lib/exports.js';
import { collectionEnabled, sendSubmission } from './lib/collection.js';
import Admin, { AdminLogin } from './components/Admin.jsx';
import ExpertModal from './components/ExpertModal.jsx';
import Modal from './components/Modal.jsx';
import SurveySection from './components/SurveySection.jsx';

export default function App() {
  const [initial] = useState(loadDraft);
  const [draft, setDraft] = useState(initial.draft);
  const [expertOpen, setExpertOpen] = useState(!initial.draft.expert.name);
  const [adminLogin, setAdminLogin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [savedAt, setSavedAt] = useState(initial.draft.updatedAt);
  const [saveStatus, setSaveStatus] = useState(initial.error ? 'error' : 'saving');
  const [notice, setNotice] = useState(initial.error);
  const [review, setReview] = useState(false);
  const [pending, setPending] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [success, setSuccess] = useState(false);
  const [quickFillConfirm, setQuickFillConfirm] = useState(false);
  const [newConfirm, setNewConfirm] = useState(false);
  const recoverySaved = useRef(false);
  const sectionTop = useRef(null);
  const completed = countCompleted(draft.answers);
  const percent = Math.round(completed / TOTAL_ITEMS * 100);
  const section = SECTIONS[draft.activeSection];
  const answersLocked = Boolean(draft.submittedAt || draft.submissionAttempt);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (initial.error && !recoverySaved.current) {
          const original = localStorage.getItem(STORAGE_KEYS.draft);
          if (original) localStorage.setItem(`${STORAGE_KEYS.draft}:recovery`, original);
          recoverySaved.current = true;
        }
        const updatedAt = new Date().toISOString();
        localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify({ ...draft, updatedAt }));
        setSavedAt(updatedAt);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
        setNotice('Trình duyệt không lưu được bản nháp. Vui lòng cho phép lưu trữ hoặc tải bản sao sau khi hoàn thành.');
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, initial.error]);

  function updateDraft(updater) {
    setSaveStatus('saving');
    setDraft(previous => typeof updater === 'function' ? updater(previous) : { ...previous, ...updater });
  }

  function navigate(index) {
    updateDraft({ activeSection: index });
    setNotice('');
    requestAnimationFrame(() => sectionTop.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }

  function fillQuickly() {
    updateDraft(previous => ({ ...previous, isDemo: true, answers: Object.fromEntries(ITEMS.map(item => [item.code, {
      ...previous.answers[item.code], content: 4 + Math.floor(Math.random() * 2), wording: 4 + Math.floor(Math.random() * 2),
    }])) }));
    setQuickFillConfirm(false);
    setNotice('Đã điền ngẫu nhiên điểm 4–5 cho 35 phát biểu. Phiếu này được đánh dấu là dữ liệu thử.');
  }

  function beginReview() {
    setSendError('');
    if (!draft.expert.name.trim()) { setExpertOpen(true); return; }
    if (completed < TOTAL_ITEMS) {
      const firstMissing = SECTIONS.findIndex(group => group.items.some(item => !isComplete(draft.answers[item.code])));
      updateDraft({ activeSection: firstMissing });
      setNotice(`Phiếu còn thiếu ${TOTAL_ITEMS - completed} câu. Vui lòng chọn đủ cả Nội dung và Diễn đạt cho mỗi câu trước khi gửi.`);
      requestAnimationFrame(() => sectionTop.current?.scrollIntoView({ block: 'start' }));
      return;
    }
    setPending(draft.submissionAttempt || createSubmission(draft));
    if (draft.submittedAt) setSuccess(true);
    else setReview(true);
  }

  async function submitRecord() {
    if (sending || !pending) return;
    setSending(true);
    setSendError('');
    try {
      // Read and validate local data before contacting the collection service.
      const merged = mergeRecords(readRecords(), [pending]);
      const attemptedDraft = { ...draft, submissionAttempt: pending };
      localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(attemptedDraft));
      updateDraft(attemptedDraft);
      await sendSubmission(pending);
      let backupWarning = '';
      try { writeRecords(merged.records); } catch { backupWarning = 'Phiếu đã được tiếp nhận, nhưng không lưu được bản sao trên máy. Hãy tải JSON bên dưới.'; }
      updateDraft(previous => ({ ...previous, submittedAt: pending.submittedAt, submissionAttempt: null, cloudReceived: true }));
      setNotice(backupWarning);
      setReview(false);
      setSuccess(true);
    } catch (error) {
      setSendError(error.name === 'TimeoutError' || error.name === 'AbortError'
        ? 'Chưa nhận được xác nhận do kết nối chậm. Bạn có thể thử gửi lại cùng phiếu; hệ thống sẽ không lưu trùng.'
        : `Chưa gửi được phiếu. ${error.message} Bản nháp của bạn vẫn được giữ lại.`);
    } finally { setSending(false); }
  }

  function startNew() {
    updateDraft(newDraft());
    setNewConfirm(false);
    setSuccess(false);
    setPending(null);
    setNotice('');
    setExpertOpen(true);
    window.scrollTo({ top: 0 });
  }

  if (adminOpen) return <Admin onClose={() => setAdminOpen(false)} />;

  return <>
    <header className="site-header"><div className="app-container header-inner">
      <div className="brand"><span className="brand-symbol"><ClipboardList size={27} strokeWidth={1.7} /></span><div>
        <h1>{TITLE}</h1><p>{SUBTITLE}<span className="team-divider"> · </span><span className="research-team">{RESEARCH_TEAM}</span></p>
      </div></div>
      <div className="header-actions"><button className="button" disabled={answersLocked} onClick={() => countCompleted(draft.answers) ? setQuickFillConfirm(true) : fillQuickly()}><Sparkles size={17} />Điền mẫu nhanh</button>
        <button className="button button-primary" onClick={() => setAdminLogin(true)}><ShieldCheck size={17} />Khu vực Quản trị</button></div>
    </div></header>
    <div className="status-bar"><div className="app-container status-inner">
      <div className="expert-summary"><span className="avatar"><UserRound size={18} /></span><div><small>CHUYÊN GIA ĐÁNH GIÁ</small><strong>{draft.expert.name || 'Chưa nhập thông tin'}</strong></div>
        <button className="text-button" disabled={answersLocked} onClick={() => setExpertOpen(true)}><Pencil size={13} />Sửa</button></div>
      <div className="font-control"><span>Cỡ chữ:</span><div className="font-stepper"><button aria-label="Giảm cỡ chữ" disabled={draft.fontSize <= 13} onClick={() => updateDraft({ fontSize: draft.fontSize - 1 })}>A−</button><output aria-label="Cỡ chữ hiện tại">{draft.fontSize}</output><button aria-label="Tăng cỡ chữ" disabled={draft.fontSize >= 20} onClick={() => updateDraft({ fontSize: draft.fontSize + 1 })}>A+</button></div></div>
      <div className={`save-status ${saveStatus === 'error' ? 'save-error' : ''}`} role="status">{saveStatus === 'saving' ? <LoaderCircle size={15} className="spin" /> : saveStatus === 'error' ? <AlertCircle size={15} /> : <CloudCheck size={15} />}
        {saveStatus === 'saving' ? 'Đang lưu bản nháp…' : saveStatus === 'error' ? 'Bản nháp chưa được lưu' : `Đã lưu bản nháp (${new Date(savedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })})`}</div>
      <div className="progress-block"><div><span>Tiến độ đánh giá</span><strong data-testid="progress">{completed}/35 <span>({percent}%)</span></strong></div><div className="progress-track" role="progressbar" aria-label="Tiến độ đánh giá" aria-valuemin={0} aria-valuemax={35} aria-valuenow={completed}><span style={{ width: `${percent}%` }} /></div></div>
    </div></div>
    <main className="app-container survey-main">
      <nav className="section-tabs" role="tablist" aria-label="Các phần đánh giá">{SECTIONS.map((group, index) => {
        const done = countCompleted(draft.answers, group.items);
        return <button id={`tab-${group.id}`} role="tab" aria-selected={draft.activeSection === index} aria-controls={`panel-${group.id}`} key={group.id}
          title={group.title} className={`section-tab ${draft.activeSection === index ? 'active' : ''} ${done === group.items.length ? 'finished' : ''}`} onClick={() => navigate(index)}>
          {done === group.items.length && <Check size={14} />}Phần {group.number}<span>({done}/{group.items.length})</span></button>;
      })}</nav>
      {notice && <div className="notice" role="alert"><AlertCircle size={18} /><span>{notice}</span><button className="text-button" onClick={() => setNotice('')}>Đóng</button></div>}
      {draft.isDemo && <div className="demo-banner"><Sparkles size={17} /><span><b>Phiếu thử.</b> Điểm được điền tự động và mặc định không tính vào thống kê nghiên cứu.</span><button className="text-button" onClick={() => setNewConfirm(true)}>Bắt đầu phiếu thật</button></div>}
      {draft.submittedAt && <div className="success-banner"><CheckCircle2 size={19} /><span>Phiếu đã gửi và được khóa để giữ nguyên nội dung.</span><button className="text-button" onClick={beginReview}>Tải bản sao</button><button className="text-button" onClick={() => setNewConfirm(true)}>Phiếu mới</button></div>}
      {draft.submissionAttempt && !draft.submittedAt && <div className="notice"><AlertCircle size={18} /><span>Phiếu đang chờ xác nhận tiếp nhận. Nội dung được giữ nguyên để gửi lại an toàn, kể cả sau khi tải lại trang.</span><button className="text-button" onClick={beginReview}>Tiếp tục gửi</button></div>}
      <div ref={sectionTop} className="section-anchor" />
      <SurveySection section={section} answers={draft.answers} comment={draft.sectionComments[section.id]} fontSize={draft.fontSize} submitted={Boolean(draft.submittedAt)} locked={answersLocked}
        onAnswer={(code, key, value) => updateDraft(previous => ({ ...previous, answers: { ...previous.answers, [code]: { ...previous.answers[code], [key]: value } } }))}
        onComment={value => updateDraft(previous => ({ ...previous, sectionComments: { ...previous.sectionComments, [section.id]: value } }))}
        onNavigate={navigate} onSubmit={beginReview} />
    </main>
    <footer className="site-footer"><div className="app-container"><span>{RESEARCH_TEAM}</span><span>8 nhóm thang đo · 35 phát biểu · 2 tiêu chí đánh giá</span></div></footer>
    {expertOpen && <ExpertModal expert={draft.expert} onClose={draft.expert.name ? () => setExpertOpen(false) : undefined} onSave={expert => { updateDraft({ expert }); setExpertOpen(false); }} />}
    {adminLogin && <AdminLogin onClose={() => setAdminLogin(false)} onLogin={() => { setAdminLogin(false); setAdminOpen(true); }} />}
    {quickFillConfirm && <Modal title="Điền mẫu thử" onClose={() => setQuickFillConfirm(false)}><p className="modal-description">Thao tác này thay các điểm đã chọn bằng điểm ngẫu nhiên 4–5 và đánh dấu toàn bộ phiếu là dữ liệu thử. Các góp ý bằng chữ được giữ lại.</p><div className="modal-actions"><button className="button" onClick={() => setQuickFillConfirm(false)}>Giữ phiếu hiện tại</button><button className="button button-primary" onClick={fillQuickly}><Sparkles size={17} />Điền mẫu thử</button></div></Modal>}
    {newConfirm && <Modal title="Bắt đầu phiếu mới?" onClose={() => setNewConfirm(false)}><p className="modal-description">Bản nháp hiện tại sẽ được thay bằng một phiếu trống. Các phiếu đã gửi vẫn được giữ trong danh sách quản trị và Google Sheets.</p><div className="modal-actions"><button className="button" onClick={() => setNewConfirm(false)}>Hủy</button><button className="button button-primary" onClick={startNew}><RotateCcw size={17} />Tạo phiếu mới</button></div></Modal>}
    {review && pending && <Modal title="Kiểm tra trước khi gửi" onClose={sending ? undefined : () => setReview(false)}>
      <div className="review-summary"><CheckCircle2 size={30} /><div><h3>Đã hoàn thành 35/35 phát biểu</h3><p>{pending.expert.name} · {pending.expert.organization || 'Chưa cung cấp đơn vị'}</p></div></div>
      <p className="modal-description">Phiếu gồm 70 điểm đánh giá, thông tin chuyên gia và các góp ý. Khi gửi thành công, nhóm nghiên cứu sẽ nhận phiếu qua Google Sheets.</p>
      {pending.isDemo && <div className="notice">Đây là phiếu thử, không tính vào thống kê nghiên cứu mặc định.</div>}
      {!collectionEnabled && <div className="notice" role="alert">Nơi nhận trực tuyến đang được cấu hình. Bạn có thể tải bản JSON/CSV để giữ lại phiếu hoàn chỉnh.</div>}
      {sendError && <div className="notice notice-error" role="alert">{sendError}</div>}
      <div className="backup-actions"><span>Tải bản sao:</span><button className="text-button" onClick={() => exportJson([pending])}><FileJson size={16} />JSON</button><button className="text-button" onClick={() => exportRecordsCsv([pending])}><Download size={16} />CSV</button></div>
      <div className="modal-actions"><button className="button" disabled={sending} onClick={() => setReview(false)}>Xem lại</button><button className="button button-emerald" disabled={sending || !collectionEnabled} onClick={submitRecord}>{sending ? <LoaderCircle size={17} className="spin" /> : <Send size={17} />}{sending ? 'Đang gửi phiếu…' : 'Xác nhận gửi phiếu'}</button></div>
    </Modal>}
    {success && pending && <Modal title="Cảm ơn Quý Chuyên gia" onClose={() => setSuccess(false)}>
      <div className="submission-success"><span><CheckCircle2 size={40} /></span><h3>Phiếu đã được tiếp nhận</h3><p>Nhóm nghiên cứu trân trọng cảm ơn những đánh giá và góp ý của Quý Chuyên gia.</p><small>Mã phiếu: {pending.id}</small></div>
      <div className="download-buttons"><button className="button" onClick={() => exportJson([pending])}><FileJson size={17} />Tải bản sao JSON</button><button className="button" onClick={() => exportRecordsCsv([pending])}><Download size={17} />Tải bản sao CSV</button></div>
      <div className="modal-actions"><button className="button button-primary" onClick={() => setSuccess(false)}>Xem lại phiếu<ArrowRight size={17} /></button></div>
    </Modal>}
  </>;
}
