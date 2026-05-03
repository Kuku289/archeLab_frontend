// ====================================================================
// ProjectChat — Floating AI Chat Bubble for Results Page
// ====================================================================
import { useState, useRef, useEffect } from 'react';
import { getToken } from '../services/authService';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const C = {
  teal:     '#1a5f7a',
  tealDark: '#134e5e',
  tealBg:   '#f0f7fa',
  gold:     '#d4a574',
  goldBg:   '#fdf6ee',
  border:   '#e2e8f0',
  ink:      '#1a2332',
  muted:    '#64748b',
};

const SUGGESTIONS = [
  'Why is my risk score high?',
  'What business model should I use?',
  'How do I register my business in Ghana?',
  'What marketing strategy works best?',
  'How do I apply for the grants?',
  'Write me a pitch deck outline',
  'What pricing strategy should I use?',
  'Who are my biggest competitors?',
  'How do I find my first customers?',
  'Give me a 90-day action plan',
];

const css = `
  @keyframes chatFadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes bubblePop {
    0%   { transform: scale(0.8); opacity: 0; }
    70%  { transform: scale(1.05); }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes typing {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30%           { transform: translateY(-4px); opacity: 1; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  .chat-panel   { animation: chatFadeUp 0.25s ease both; }
  .chat-bubble  { animation: bubblePop 0.3s ease both; }
  .msg-user     { animation: chatFadeUp 0.2s ease both; }
  .msg-ai       { animation: chatFadeUp 0.2s ease both; }
  .dot-1 { animation: typing 1.2s ease infinite 0.0s; }
  .dot-2 { animation: typing 1.2s ease infinite 0.2s; }
  .dot-3 { animation: typing 1.2s ease infinite 0.4s; }
  .chat-input:focus { outline: none; border-color: ${C.teal}; box-shadow: 0 0 0 3px ${C.tealBg}; }
  .suggestion-btn:hover { background: ${C.teal}; color: #fff; border-color: ${C.teal}; }
  .send-btn:hover:not(:disabled) { opacity: 0.85; }
  .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const renderAnswer = (text) => {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    const rendered = parts.map((p, j) =>
      j % 2 === 1
        ? <strong key={j} style={{ color: C.ink }}>{p}</strong>
        : p
    );
    if (/^\d+\./.test(line.trim())) {
      return (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
          <span style={{ color: C.gold, fontWeight: 700, flexShrink: 0 }}>{line.match(/^\d+/)[0]}.</span>
          <span>{rendered.map(r => typeof r === 'string' ? r.replace(/^\d+\.\s*/, '') : r)}</span>
        </div>
      );
    }
    if (/^[-•]/.test(line.trim())) {
      return (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
          <span style={{ color: C.gold, flexShrink: 0 }}>•</span>
          <span>{rendered.map(r => typeof r === 'string' ? r.replace(/^[-•]\s*/, '') : r)}</span>
        </div>
      );
    }
    if (line.trim() === '') return <div key={i} style={{ height: 8 }} />;
    return <p key={i} style={{ margin: '0 0 6px' }}>{rendered}</p>;
  });
};

const ProjectChat = ({ projectId }) => {
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [unread, setUnread]     = useState(0);
  const bottomRef               = useRef(null);
  const inputRef                = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 150);
      setUnread(0);
    }
  }, [open]);

  const sendMessage = async (question) => {
    const q = (question || input).trim();
    if (!q || loading) return;

    setInput('');
    setError('');

    const userMsg = { role: 'user', content: q, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/research/${projectId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: q,
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();

      if (data.success) {
        const aiMsg = { role: 'ai', content: data.data.answer, id: Date.now() + 1 };
        setMessages(prev => [...prev, aiMsg]);
        if (!open) setUnread(u => u + 1);
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Connection error. Please check your internet and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError('');
  };

  const isEmpty = messages.length === 0;

  return (
    <>
      <style>{css}</style>

      <button
        className="chat-bubble"
        onClick={() => setOpen(o => !o)}
        title="Ask AI about this project"
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 100,
          width: 58, height: 58, borderRadius: '50%',
          background: `linear-gradient(135deg, ${C.teal}, #2a7a94)`,
          border: 'none', cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(26,95,122,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem', transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(26,95,122,0.5)'; }}
        onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(26,95,122,0.4)'; }}
      >
        {open ? '✕' : '🤖'}
        {!open && unread > 0 && (
          <span style={{
            position: 'absolute', top: 0, right: 0,
            width: 18, height: 18, borderRadius: '50%',
            background: C.gold, color: C.tealDark,
            fontSize: '0.65rem', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #fff',
          }}>{unread}</span>
        )}
      </button>

      {open && (
        <div
          className="chat-panel"
          style={{
            position: 'fixed', bottom: 96, right: 28, zIndex: 99,
            width: 'min(420px, calc(100vw - 40px))',
            height: 'min(580px, calc(100vh - 130px))',
            background: '#fff', borderRadius: 20,
            boxShadow: '0 16px 60px rgba(0,0,0,0.15)',
            border: `1px solid ${C.border}`,
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '16px 20px',
            background: `linear-gradient(135deg, ${C.tealDark}, ${C.teal})`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                🤖
              </div>
              <div>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', margin: 0 }}>ArcheLab AI</p>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.72rem', margin: 0 }}>Research analyst + business advisor</p>
              </div>
            </div>
            {messages.length > 0 && (
              <button onClick={clearChat}
                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'rgba(255,255,255,0.8)', borderRadius: 8, padding: '4px 10px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}>
                Clear
              </button>
            )}
          </div>

          {/* Messages area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {isEmpty && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>💬</div>
                  <p style={{ fontWeight: 700, color: C.ink, fontSize: '0.95rem', margin: '0 0 4px' }}>
                    Your AI Business Advisor
                  </p>
                  <p style={{ color: C.muted, fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
                    Ask anything — your market data, business model, pricing, marketing, how to register in Ghana, pitch decks, funding applications, and more.
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} className="suggestion-btn" onClick={() => sendMessage(s)}
                      style={{
                        padding: '6px 12px', borderRadius: 20,
                        border: `1.5px solid ${C.border}`,
                        background: '#fff', color: C.teal,
                        fontSize: '0.75rem', fontWeight: 600,
                        cursor: 'pointer', transition: 'all 0.15s',
                        fontFamily: 'inherit',
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className={msg.role === 'user' ? 'msg-user' : 'msg-ai'}
                style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-start' }}>
                {msg.role === 'ai' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.tealBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0, marginTop: 2 }}>
                    🤖
                  </div>
                )}
                <div style={{
                  maxWidth: '82%',
                  padding: msg.role === 'user' ? '10px 14px' : '12px 14px',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                  background: msg.role === 'user' ? `linear-gradient(135deg, ${C.teal}, #2a7a94)` : C.tealBg,
                  color: msg.role === 'user' ? '#fff' : C.ink,
                  fontSize: '0.85rem', lineHeight: 1.55,
                }}>
                  {msg.role === 'user'
                    ? msg.content
                    : <div style={{ fontSize: '0.83rem' }}>{renderAnswer(msg.content)}</div>
                  }
                </div>
                {msg.role === 'user' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.goldBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0, marginTop: 2 }}>
                    👤
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.tealBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0 }}>
                  🤖
                </div>
                <div style={{ padding: '10px 14px', background: C.tealBg, borderRadius: '4px 18px 18px 18px', display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0,1,2].map(i => (
                    <div key={i} className={`dot-${i+1}`} style={{ width: 6, height: 6, borderRadius: '50%', background: C.teal }} />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div style={{ padding: '10px 14px', background: '#fff1f2', borderRadius: 10, border: '1px solid #fecdd3', color: '#be123c', fontSize: '0.8rem' }}>
                ⚠️ {error}
                <button onClick={() => setError('')} style={{ marginLeft: 8, background: 'none', border: 'none', color: '#be123c', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem' }}>✕</button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick suggestions after first message */}
          {!isEmpty && !loading && (
            <div style={{ padding: '0 12px 8px', display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0 }}>
              {SUGGESTIONS.slice(0, 3).map(s => (
                <button key={s} className="suggestion-btn" onClick={() => sendMessage(s)}
                  style={{
                    whiteSpace: 'nowrap', padding: '4px 10px',
                    borderRadius: 20, border: `1px solid ${C.border}`,
                    background: '#fff', color: C.teal,
                    fontSize: '0.7rem', fontWeight: 600,
                    cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
                    fontFamily: 'inherit',
                  }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input area */}
          <div style={{ padding: '10px 14px 14px', borderTop: `1px solid ${C.border}`, flexShrink: 0, background: '#fafbfc' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about your market, business model, pricing, marketing…"
                rows={1}
                maxLength={1000}
                disabled={loading}
                style={{
                  flex: 1, padding: '10px 14px',
                  borderRadius: 12, border: `1.5px solid ${C.border}`,
                  fontSize: '0.85rem', fontFamily: 'inherit',
                  resize: 'none', lineHeight: 1.5, maxHeight: 100,
                  overflowY: 'auto', background: '#fff',
                  color: C.ink, transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onInput={e => {
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
                }}
              />
              <button
                className="send-btn"
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                style={{
                  width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                  background: `linear-gradient(135deg, ${C.teal}, #2a7a94)`,
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', transition: 'opacity 0.15s',
                  boxShadow: '0 2px 8px rgba(26,95,122,0.3)',
                }}>
                {loading
                  ? <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : '↑'
                }
              </button>
            </div>
            <p style={{ fontSize: '0.68rem', color: C.muted, margin: '6px 0 0', textAlign: 'center' }}>
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectChat;