import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { store } from './store.js';

// A small, unobtrusive control for reviewers: start the story again from the beginning.
export default function DemoBar() {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  if (pathname === '/2028') return null;
  return (
    <div className="demo-bar" data-open={open}>
      {open ? (
        <div className="demo-pop" role="dialog" aria-label="Prototype controls">
          <strong>Prototype</strong>
          <span>Your choices are saved in this browser. Start again to replay Lina's hire from the beginning.</span>
          <div className="demo-links">
            <span>Hires in Portugal before Ana</span>
            <div role="radiogroup" aria-label="Hires in Portugal before Ana" className="demo-seg">
              {[['first', 'None'], ['second', '1'], ['many', '14']].map(([k, l]) => (
                <button key={k} role="radio" aria-checked={(store.get().experience || 'first') === k} onClick={() => { const sc = { ...store.get().screens }; delete sc.terms; delete sc.review; store.set({ experience: k, screens: sc, expert: 'none', playbook: k === 'first' ? null : store.get().playbook }); setOpen(false); nav('/new'); }}>{l}</button>
              ))}
            </div>
          </div>
          <div className="demo-links">
            <span>Other situations in the design</span>
            <a href="/new/candidates">Several candidates in Personio</a>
            <a href="/new?tool=none">No hiring tool connected</a>
            <a href="/hire/ana/terms/legal">Legal minimums panel</a>
            <a href="/hire/ana/what-ana-sees">What Ana sees</a>
            <a href="/2028">Wild card: hiring in 2028, from team chat</a>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="demo-primary" onClick={() => { store.reset(); setOpen(false); nav('/new'); }}>Start again</button>
            <button className="demo-ghost" onClick={() => { setOpen(false); nav('/hires'); }}>Hires list</button>
          </div>
        </div>
      ) : null}
      <button className="demo-fab" aria-expanded={open} aria-label="Prototype controls" onClick={() => setOpen(!open)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
      </button>
    </div>
  );
}
