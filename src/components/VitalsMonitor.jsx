// VitalsMonitor.jsx
import { useEffect, useState } from 'react';

export default function VitalsMonitor({ patientId }) {
  const [vitals, setVitals] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // demo: fetch latest vitals (if you have endpoint)
    // demo: fetch latest vitals (if you have endpoint)
    fetch(`${import.meta.env.VITE_API_BASE_URL}/patients/${patientId}/vitals`).then(r => {
      if (r.ok) return r.json();
      return null;
    }).then(data => {
      if (data) setVitals(data);
    }).catch(() => { /* ignore */ });

    // subscribe WS alerts
    const apiBase = import.meta.env.VITE_API_BASE_URL;
    const wsUrl = apiBase.replace(/^http/, 'ws') + '/alerts';
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (ev) => {
      try {
        const d = JSON.parse(ev.data);
        if (!d.patientId || d.patientId === patientId) setAlerts(prev => [d.issue, ...prev].slice(0, 8));
      } catch (e) { /* ignore */ }
    };
    return () => ws.close();
  }, [patientId]);

  return (
    <div style={{ width: 320, background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 10 }}>
      <h4 style={{ margin: '6px 0 10px 0', color: '#fff' }}>Vitals</h4>
      {vitals ? (
        <div style={{ display: 'grid', gap: 6 }}>
          <div>Heart rate: <strong>{vitals.heart_rate ?? '—'}</strong></div>
          <div>SpO₂: <strong>{vitals.spo2 ?? '—'}</strong></div>
          <div>Resp Rate: <strong>{vitals.resp_rate ?? '—'}</strong></div>
        </div>
      ) : (
        <div style={{ color: '#bbb' }}>No vitals available</div>
      )}

      <hr style={{ margin: '12px 0', borderColor: 'rgba(255,255,255,0.06)' }} />
      <h5 style={{ color: '#fff' }}>Alerts</h5>
      {alerts.length === 0 && <div style={{ color: '#bbb' }}>No alerts</div>}
      <ul style={{ marginTop: 8 }}>
        {alerts.map((a, i) => (
          <li key={i} style={{ color: a.level === 'high' ? '#ff6b6b' : '#ffd66b' }}>{a.text}</li>
        ))}
      </ul>
    </div>
  );
}
