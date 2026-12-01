import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, children, onClose, wide = false }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className={`modal ${wide ? 'modal-wide' : ''}`} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose?.(); }}>
    <div className="modal-heading"><h2 id={titleId}>{title}</h2>
      {onClose && <button type="button" className="icon-button" aria-label="Đóng hộp thoại" onClick={onClose}><X size={20} /></button>}
    </div>
    {children}
  </dialog>;
}
