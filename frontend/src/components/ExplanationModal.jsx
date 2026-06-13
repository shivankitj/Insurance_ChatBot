export default function ExplanationModal({ field, onClose }) {
  if (!field) return null;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <div className="modal-hdr">
          <h3 className="modal-title">{field.label}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <p>{field.explanation}</p>
        </div>
        <div className="modal-footer">
          <span className={`modal-tag ${field.required ? 'req' : 'opt'}`}>
            {field.required ? 'Required Field' : 'Optional Field'}
          </span>
        </div>
      </div>
    </div>
  );
}
