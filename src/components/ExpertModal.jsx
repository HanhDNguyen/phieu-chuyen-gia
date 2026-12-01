import { useState } from 'react';
import { UserRound, ArrowRight } from 'lucide-react';
import Modal from './Modal.jsx';

export default function ExpertModal({ expert, onSave, onClose }) {
  const [form, setForm] = useState(expert);
  const fields = [
    ['name', 'Họ và tên', 'Nhập họ và tên chuyên gia', 200, true],
    ['qualification', 'Học hàm / Học vị', 'Ví dụ: PGS.TS., TS., ThS.…', 200, false],
    ['organization', 'Đơn vị công tác', 'Tên cơ quan, trường hoặc tổ chức', 400, false],
    ['contact', 'Email / SĐT', 'Thông tin liên hệ (không bắt buộc)', 200, false],
  ];
  return <Modal title="Thông tin chuyên gia" onClose={onClose}>
    <div className="modal-intro"><span className="modal-symbol"><UserRound size={26} /></span>
      <p>Kính mời Quý Chuyên gia cung cấp thông tin trước khi đánh giá. Thông tin đi cùng phiếu để nhóm nghiên cứu tổng hợp ý kiến.</p></div>
    <form onSubmit={event => { event.preventDefault(); if (form.name.trim()) onSave(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]))); }}>
      <div className="form-fields">{fields.map(([key, label, placeholder, maxLength, required]) =>
        <label className="field" key={key} htmlFor={`expert-${key}`}><span>{label}{required && <span className="required"> *</span>}</span>
          <input id={`expert-${key}`} value={form[key]} maxLength={maxLength} required={required}
            autoComplete={key === 'name' ? 'name' : key === 'organization' ? 'organization' : 'off'}
            placeholder={placeholder} onChange={event => setForm({ ...form, [key]: event.target.value })} />
        </label>)}</div>
      <div className="modal-actions">{onClose && <button className="button" type="button" onClick={onClose}>Hủy</button>}
        <button className="button button-primary" type="submit">{expert.name ? 'Lưu thông tin' : 'Bắt đầu đánh giá'}<ArrowRight size={17} /></button>
      </div>
    </form>
  </Modal>;
}
