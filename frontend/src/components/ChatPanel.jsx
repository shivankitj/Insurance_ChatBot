import { useState, useRef, useEffect, useCallback } from 'react';

export default function ChatPanel({ messages, isProcessing, onSend, onUpload, fields }) {
  const [input, setInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const messagesRef = useRef(null);
  const textareaRef = useRef(null);
  const fileRef = useRef(null);


  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);


  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const handleSend = useCallback(() => {
    if (!input.trim() || isProcessing) return;
    onSend(input);
    setInput('');
  }, [input, isProcessing, onSend]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleFile = useCallback((file) => {
    if (!file) return;
    setUploading(true);
    onUpload(file);
    setTimeout(() => setUploading(false), 2000);
  }, [onUpload]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);


  const getFieldLabel = (id) => {
    if (!fields) return id;
    for (const s of fields.sections) {
      const f = s.fields.find(f => f.id === id);
      if (f) return f.label;
    }
    return id;
  };

  const formatText = (text) => {
    if (!text) return '';
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>')
      .replace(/• /g, '&bull; ');
    return `<p>${html}</p>`;
  };

  return (
    <div className="chat-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-title-icon">💬</span>
          AI Interview
        </h2>
        <span className="panel-badge">{messages.length} messages</span>
      </div>

      <div className="chat-messages" ref={messagesRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`chat-msg ${msg.role}`}>
            {msg.role !== 'system' && (
              <div className="msg-avatar">
                {msg.role === 'assistant' ? '🤖' : '👤'}
              </div>
            )}
            <div className="msg-bubble">
              <div dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
              {msg.extractedFields && Object.keys(msg.extractedFields).length > 0 && (
                <div className="msg-extracted">
                  ✅ Extracted:
                  {Object.keys(msg.extractedFields).map(id => (
                    <span key={id} className="field-chip">
                      {getFieldLabel(id)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="chat-msg assistant">
            <div className="msg-avatar">🤖</div>
            <div className="msg-bubble">
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
      </div>


      <div className="upload-zone">
        <div
          className={`upload-drop ${dragActive ? 'drag-active' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          <span>Drop PDF/Image or <label>browse</label></span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.bmp"
          hidden
          onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); e.target.value = ''; }}
        />
        {uploading && (
          <div className="upload-bar">
            <div className="upload-bar-fill" style={{ width: '100%' }} />
            Analyzing document...
          </div>
        )}
      </div>


      <div className="chat-input-area">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message... (Enter to send)"
          rows={1}
        />
        <button className="btn-send" onClick={handleSend} disabled={isProcessing || !input.trim()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
