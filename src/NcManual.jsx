import React, { useState } from 'react';

// Lina sets the non-compete herself, inside the legal limits, instead of asking an expert.
export default function NcManual({ months: m0 = 6, pay: p0 = 50, onSave, onCancel }) {
  const [months, setMonths] = useState(m0);
  const [pay, setPay] = useState(p0);
  const tooLong = months > 24;
  const low = pay < 50;
  const cost = Math.round((70000 / 12) * (pay / 100) * months);
  const btn = (on) => ({ border: 0, borderRadius: 99, padding: '7px 13px', font: '500 13px Geist,sans-serif', cursor: 'pointer', background: on ? '#00234B' : 'transparent', color: on ? '#fff' : '#00234B' });
  return (
    <div className="ncm">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><strong style={{ fontSize: 14.5 }}>Set the non-compete yourself</strong><span className="chip law">Portuguese law</span></div>
      <div className="ncm-row">
        <span className="ncm-l">Length after she leaves</span>
        <div className="ncm-step">
          <button aria-label="One month less" onClick={() => setMonths(Math.max(1, months - 1))}>−</button>
          <input aria-label="Months" value={months} inputMode="numeric" onChange={(e) => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); setMonths(isNaN(n) ? 1 : n); }} />
          <span className="muted">months</span>
          <button aria-label="One month more" onClick={() => setMonths(months + 1)}>+</button>
        </div>
      </div>
      <div className="ncm-row">
        <span className="ncm-l">Pay during that time</span>
        <div role="radiogroup" aria-label="Pay during the non-compete" style={{ display: 'flex', background: '#fff', border: '1px solid #DDE2EA', borderRadius: 99, padding: 3 }}>
          {[25, 50, 75, 100].map((n) => <button key={n} role="radio" aria-checked={pay === n} style={btn(pay === n)} onClick={() => setPay(n)}>{n}%</button>)}
        </div>
      </div>
      {tooLong ? (
        <div className="ncm-msg bad" role="alert"><strong>{months} months isn't allowed.</strong> In Portugal a non-compete can last up to 2 years, or 3 for roles of special trust. <button className="ncm-fix" onClick={() => setMonths(24)}>Use 24 months</button></div>
      ) : low ? (
        <div className="ncm-msg warn">Allowed, but low. Most contracts pay 50% or more, and lower amounts are more often challenged. Ask an expert if you're unsure.</div>
      ) : (
        <div className="ncm-msg ok">Within the law. It costs about €{cost.toLocaleString('en-US')} in total, only after Ana leaves.</div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button className="ncm-ghost" onClick={onCancel}>Cancel</button>
        <button className="ncm-save" disabled={tooLong} onClick={() => onSave(months, pay)}>Save</button>
      </div>
    </div>
  );
}
