// ChatCoach.jsx
import { useState, useRef } from 'react';

export default function ChatCoach({ patientId }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi — I am HANNA. Ask me about symptoms, vitals, lifestyle tips, or say "analyze my vitals".' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/coach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: patientId, message: text, context: [] })
      });
      const j = await res.json();
      const reply = j.reply || 'Sorry, no reply.';
      setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error contacting service.' }]);
    } finally {
      setLoading(false);
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ minHeight: 240, border: '1px solid rgba(255,255,255,0.08)', padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.45)' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 10, textAlign: m.role === 'user' ? 'right' : 'left' }}>
            <div style={{
              display: 'inline-block',
              padding: '8px 12px',
              borderRadius: 12,
              background: m.role === 'user' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.06)',
              color: m.role === 'user' ? '#111' : '#fff',
              maxWidth: '85%'
            }}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder="Ask your coach…"
          style={{ flex: 1, padding: 10, minHeight: 56, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)', color: '#fff' }}
        />
        <button onClick={send} disabled={loading} style={{ padding: '10px 14px', borderRadius: 8 }}>
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}