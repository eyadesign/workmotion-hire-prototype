import React, { useState } from 'react';
import { store, terms } from './store.js';
import ContractPanel from './ContractPanel.jsx';

// Ana's side: add her own details, then read and sign. Everything is saved in the shared hire record.
const ITEMS = [
  { k: 'personal', t: 'Personal details', d: 'Name and email, shared by Northwind', fields: [['name', 'Full legal name', 'Ana Silva'], ['email', 'Email', 'ana.silva@example.com']], pre: true },
  { k: 'address', t: 'Home address', d: 'Where you live in Portugal', fields: [['street', 'Street and number', 'Rua da Prata 120, 3º'], ['city', 'Postcode and city', '1100-420 Lisboa']], pre: true },
  { k: 'nif', t: 'Tax number (NIF)', d: 'Needed for your payslip', fields: [['nif', 'Your NIF', '', '9 digits', /^\d{9}$/, 'A NIF has 9 digits.']], none: "I don't have one yet", noneMsg: 'We\'ll help you get one at the Finanças office before your first payslip.' },
  { k: 'niss', t: 'Social security number', d: 'We help if you don\'t have one', fields: [['niss', 'Your NISS', '', '11 digits', /^\d{11}$/, 'A NISS has 11 digits.']], none: "I don't have one yet", noneMsg: 'WorkMotion registers you with Segurança Social. Nothing to do.' },
  { k: 'iban', t: 'Bank account (IBAN)', d: 'Where your salary goes', fields: [['iban', 'IBAN', '', 'PT50 0000 0000 0000 0000 0000 0', /^PT\d{2}\s?(\d{4}\s?){5}\d$/i, 'A Portuguese IBAN starts with PT and has 25 characters.']] },
  { k: 'id', t: 'ID document', d: 'Photo of your ID card or passport', file: true },
  { k: 'emergency', t: 'Emergency contact', d: 'Someone we can call', fields: [['ename', 'Name', ''], ['ephone', 'Phone', '', '+351 …', /^\+?[\d\s]{8,}$/, 'Add a phone number with at least 8 digits.']] },
];

const Check = ({ s = 14, c = '#fff' }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>);

export default function AnaView() {
  const saved = store.get().ana || {};
  const init = () => {
    const v = { ...(saved.values || {}) }, done = { ...(saved.done || {}) };
    ITEMS.forEach((it) => { if (it.pre && done[it.k] === undefined) { done[it.k] = 'ok'; it.fields.forEach(([f, , def]) => { if (v[f] === undefined) v[f] = def; }); } });
    return { v, done };
  };
  const [{ v, done }, setData] = useState(init);
  const [open, setOpen] = useState(() => ITEMS.find((it) => !init().done[it.k])?.k || null);
  const [err, setErr] = useState({});
  const [reading, setReading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const signed = store.get().anaSigned;
  const [, force] = useState(0);
  const t = terms();
  const persist = (nv, nd) => store.set({ ana: { values: nv, done: nd } });
  const count = ITEMS.filter((it) => done[it.k]).length;
  const all = count === ITEMS.length;

  const save = (it, how) => {
    const e = {};
    if (how !== 'none') {
      (it.fields || []).forEach(([f, , , , re, msg]) => { const val = (v[f] || '').trim(); if (!val) e[f] = 'Required'; else if (re && !re.test(val)) e[f] = msg; });
      if (it.file && !v.idFile) e.idFile = 'Add a photo or scan of your ID.';
    }
    setErr(e);
    if (Object.keys(e).length) return;
    const nd = { ...done, [it.k]: how === 'none' ? 'help' : 'ok' };
    setData({ v, done: nd }); persist(v, nd);
    const nextOpen = ITEMS.find((x) => !nd[x.k]);
    setOpen(nextOpen ? nextOpen.k : null);
  };
  const setVal = (f, val) => { const nv = { ...v, [f]: val }; setData({ v: nv, done }); };

  return (
    <div className="ana">
      <header className="ana-h">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src="/workmotion-logo.png" alt="WorkMotion" style={{ height: 34 }} /><span className="ana-chip">For Ana</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="muted" style={{ fontSize: 14 }}>English · Português</span><div className="ana-av">AS</div></div>
      </header>
      <main className="ana-main">
        <div className="muted" style={{ fontSize: 14 }}>Northwind Labs · via WorkMotion</div>
        <h1>{signed ? "You're signed. Welcome to Northwind, Ana." : 'Welcome, Ana. Two steps to your contract.'}</h1>
        <p className="muted" style={{ margin: 0 }}>{signed ? 'Here is what happens next. We email you before each step.' : 'About 5 minutes. Saved as you go, so you can stop and come back.'}</p>
        <div className="ana-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {signed ? (
              <div className="ana-card">
                <div className="ana-step"><span className="ana-n ok"><Check /></span><strong>Signed on {new Date(store.get().anaSignedAt || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</strong></div>
                <ol className="ana-next">
                  {[['Northwind countersigns', 'Lina signs on her side. Usually the same day.', true], ['WorkMotion registers you', 'Social security, payroll and your Plus health plan.', false], ['Welcome pack', 'A week before you start: laptop, accounts and your first-day plan.', false], ['First day', `1 March 2027, ${t.probLabel === 'No probation' ? 'no probation' : t.probLabel + ' probation'}.`, false]].map(([h, s, on], i) => (
                    <li key={i} data-on={on}><span className="ana-dot" /><div><div style={{ fontWeight: 600 }}>{h}</div><div className="muted" style={{ fontSize: 13.5 }}>{s}</div></div></li>
                  ))}
                </ol>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="ana-ghost" onClick={() => setReading(true)}>Read your signed contract</button>
                  <button className="ana-ghost" onClick={() => { setPrinting(true); setReading(true); }}>Download a copy</button>
                </div>
              </div>
            ) : (
              <div className="ana-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="ana-step"><span className="ana-n">1</span><strong>Your details</strong></div>
                  <span className="muted" style={{ fontSize: 13.5 }}>{count} of {ITEMS.length} done</span>
                </div>
                <div className="ana-bar"><div style={{ width: (count / ITEMS.length) * 100 + '%' }} /></div>
                <ul className="ana-list">
                  {ITEMS.map((it) => {
                    const d = done[it.k], isOpen = open === it.k;
                    return (
                      <li key={it.k} data-open={isOpen}>
                        <button className="ana-row" aria-expanded={isOpen} onClick={() => { setErr({}); setOpen(isOpen ? null : it.k); }}>
                          <span className={'ana-tick' + (d ? ' ok' : '')}>{d ? <Check s={12} /> : null}</span>
                          <span style={{ flex: 1, textAlign: 'left' }}>
                            <span style={{ display: 'block', fontWeight: 500, fontSize: 15 }}>{it.t}</span>
                            <span className="muted" style={{ fontSize: 13 }}>{d === 'help' ? it.noneMsg : d && it.k === 'address' ? v.city : d && it.k === 'id' ? v.idFile : it.d}</span>
                          </span>
                          {d ? <span className="ana-done">{d === 'help' ? 'We\'ll help' : 'Done'}</span> : <span className="muted" style={{ fontSize: 13 }}>~1 min</span>}
                        </button>
                        {isOpen ? (
                          <div className="ana-form">
                            {(it.fields || []).map(([f, label, , ph]) => (
                              <label key={f} className="ana-field">
                                <span>{label}</span>
                                <input value={v[f] || ''} placeholder={ph || ''} onChange={(e) => setVal(f, e.target.value)} aria-invalid={!!err[f]} />
                                {err[f] ? <em>{err[f]}</em> : null}
                              </label>
                            ))}
                            {it.file ? (
                              <label className="ana-drop">
                                <input type="file" accept="image/*,.pdf" onChange={(e) => setVal('idFile', e.target.files[0] ? e.target.files[0].name : '')} />
                                <span>{v.idFile ? <>Added: <strong>{v.idFile}</strong> · change</> : <>Drop a photo or PDF here, or <u>choose a file</u></>}</span>
                                {err.idFile ? <em>{err.idFile}</em> : null}
                              </label>
                            ) : null}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                              {it.none ? <button className="ana-link" onClick={() => save(it, 'none')}>{it.none}</button> : <span />}
                              <button className="ana-primary" onClick={() => save(it)}>Save</button>
                            </div>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="ana-offer">
              <span style={{ fontSize: 14, opacity: .85 }}>Your offer</span>
              <div style={{ fontSize: 22, fontWeight: 600, margin: '4px 0 8px' }}>Senior Backend Engineer</div>
              {[['Salary', '€70,000 a year'], ['Paid in', '14 payments'], ['Start date', '1 March 2027'], ['Annual leave', t.leaveLabel], ['Health insurance', t.planLabel], ...(t.bonus === 'add' ? [['Signing bonus', t.bonusLabel]] : [])].map(([a, b]) => (
                <div key={a} className="ana-kv"><span>{a}</span><strong>{b}</strong></div>
              ))}
            </div>
            {!signed ? (
              <div className="ana-card">
                <div className="ana-step"><span className="ana-n" data-off={!all}>2</span><strong>Read and sign</strong></div>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>Your contract in English and Portuguese, with a plain summary of each section. You sign the Portuguese version, online.</p>
                <button className="ana-primary" disabled={!all} onClick={() => setReading(true)} style={{ width: '100%' }}>{all ? 'Read and sign' : 'Sign after your details'}</button>
                {!all ? <button className="ana-link" onClick={() => setReading(true)} style={{ alignSelf: 'center' }}>Read the contract now</button> : null}
              </div>
            ) : null}
            <div className="ana-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <div className="ana-q"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D5BD8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /></svg></div>
              <div><div style={{ fontWeight: 600 }}>Questions?</div><div className="muted" style={{ fontSize: 13.5 }}>Chat with WorkMotion in English or Portuguese</div></div>
            </div>
          </aside>
        </div>
      </main>
      {reading ? (
        <ContractPanel
          mode={signed ? 'signed' : all ? 'sign' : 'read'}
          signer={v.name || 'Ana Silva'}
          onSign={() => { store.set({ anaSigned: true, anaSignedAt: Date.now() }); force((n) => n + 1); }}
          autoPrint={printing}
          onClose={() => { setReading(false); setPrinting(false); }}
        />
      ) : null}
    </div>
  );
}
