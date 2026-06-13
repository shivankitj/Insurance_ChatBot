import { useRef, useEffect, useState, useCallback } from 'react';

export default function FormPreview({ fields, filledFields, onUpdateField, onExplain, activeSection, onSectionChange }) {
  const contentRef = useRef(null);
  const [justFilled, setJustFilled] = useState(new Set());
  const prevFilledRef = useRef({});


  useEffect(() => {
    const newKeys = new Set();
    for (const key of Object.keys(filledFields)) {
      if (!prevFilledRef.current[key] && filledFields[key]) {
        newKeys.add(key);
      }
    }
    if (newKeys.size > 0) {
      setJustFilled(newKeys);
      setTimeout(() => setJustFilled(new Set()), 500);
    }
    prevFilledRef.current = { ...filledFields };
  }, [filledFields]);


  useEffect(() => {
    if (activeSection && contentRef.current) {
      const el = contentRef.current.querySelector(`#section-${activeSection}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeSection]);

  const handleChange = useCallback((fieldId, value) => {
    onUpdateField(fieldId, value);
  }, [onUpdateField]);

  if (!fields) return <div className="form-panel"><div className="panel-header"><h2 className="panel-title">Loading...</h2></div></div>;

  const getSectionProgress = (section) => {
    let filled = 0;
    section.fields.forEach(f => {
      if (filledFields[f.id] && filledFields[f.id].trim()) filled++;
    });
    return { filled, total: section.fields.length, pct: Math.round((filled / section.fields.length) * 100) };
  };

  return (
    <div className="form-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-title-icon">📋</span>
          Live Form Preview
        </h2>
        <div className="section-tabs">
          {fields.sections.map(s => {
            const prog = getSectionProgress(s);
            const dotClass = prog.pct === 100 ? 'complete' : prog.pct > 0 ? 'partial' : 'empty';
            return (
              <button
                key={s.id}
                className={`section-tab ${activeSection === s.id ? 'active' : ''}`}
                onClick={() => onSectionChange(s.id)}
              >
                <span className={`tab-dot ${dotClass}`} />
                {s.icon}
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-content" ref={contentRef}>
        {fields.sections.map(section => {
          const prog = getSectionProgress(section);
          return (
            <div key={section.id} className="form-section" id={`section-${section.id}`}>
              <div className="form-section-hdr">
                <div className="section-icon">{section.icon}</div>
                <div className="section-info">
                  <h3 className="section-title">{section.title}</h3>
                  <div className="section-meta">{prog.filled} / {prog.total} filled</div>
                  <div className="section-bar">
                    <div className="section-bar-fill" style={{ width: `${prog.pct}%` }} />
                  </div>
                </div>
              </div>
              <div className="fields-grid">
                {section.fields.map(field => {
                  const value = filledFields[field.id] || '';
                  const isFilled = value.trim() !== '';
                  const isJust = justFilled.has(field.id);

                  return (
                    <div
                      key={field.id}
                      className={`form-field ${isFilled ? 'filled' : ''} ${isJust ? 'just-filled' : ''}`}
                    >
                      <div className="field-top">
                        <label className="field-label" htmlFor={`f-${field.id}`}>
                          <span className="field-dot" />
                          {field.required && <span className="field-req">*</span>}
                          {field.label}
                        </label>
                        <button className="btn-why" onClick={() => onExplain(field.id)} title="Why is this needed?">
                          ?
                        </button>
                      </div>
                      <FieldInput field={field} value={value} onChange={handleChange} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FieldInput({ field, value, onChange }) {
  if (field.type === 'select' && field.options) {
    return (
      <select
        className="field-input"
        id={`f-${field.id}`}
        value={value}
        onChange={(e) => onChange(field.id, e.target.value)}
      >
        <option value="">{field.placeholder || 'Select...'}</option>
        {field.options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        className="field-input"
        id={`f-${field.id}`}
        value={value}
        placeholder={field.placeholder || ''}
        onChange={(e) => onChange(field.id, e.target.value)}
      />
    );
  }

  return (
    <input
      className="field-input"
      type={field.type === 'number' ? 'text' : field.type === 'date' ? 'text' : field.type}
      id={`f-${field.id}`}
      value={value}
      placeholder={field.placeholder || ''}
      onChange={(e) => onChange(field.id, e.target.value)}
    />
  );
}
