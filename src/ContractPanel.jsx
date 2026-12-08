import React, { useEffect, useRef, useState } from 'react';
import { terms } from './store.js';

const Ic = ({ d, s = 17 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
);
const M = ({ children }) => <mark style={{ background: '#FFF1C2', color: '#00234B', borderRadius: 4, padding: '0 3px' }}>{children}</mark>;

// The contract Lina can read before sending: plain summary on every section, her agreed values highlighted.
// Print only the contract, in a clean document of its own.
export function printContract(root, signedBy) {
  if (!root) return;
  const head = root.querySelector('.cp-head h2')?.textContent || 'Employment contract';
  const src = root.querySelector('.cp-body'); const clone = src ? src.cloneNode(true) : null;
  if (clone && signedBy) clone.querySelectorAll('.cp-endnote').forEach((n) => n.remove());
  const body = clone ? clone.innerHTML : '';
  const css = `body{font-family:Geist,system-ui,sans-serif;color:#00234B;margin:40px 48px}h1{font-size:24px;margin:0 0 4px}p.sub{color:#5A6487;margin:0 0 20px;font-size:13px}
  .cp-sec{display:flex;gap:14px;padding:16px 0;border-top:1px solid #E3E8EE;break-inside:avoid}.cp-sec:first-child{border-top:0}
  .cp-n{width:26px;height:26px;border-radius:50%;background:#F2F6F5;flex:none;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600}
  .cp-plain{background:#E6F3F1;color:#00523F;border-radius:10px;padding:8px 12px;font-size:13px;margin:6px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cp-legal{margin:0;font-size:13px;line-height:1.6;color:#3D4A66}mark{background:#FFF1C2;color:#00234B;border-radius:3px;padding:0 2px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .muted{color:#5A6487;font-size:12px}`;
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const d = f.contentDocument;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${head}</title><link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet"><style>${css}</style></head><body><h1>${head}</h1><p class="sub">Northwind Labs · via WorkMotion · Portuguese law · English version</p>${body}${signedBy ? `<div style="margin-top:28px;padding-top:16px;border-top:2px solid #00234B;font-size:13px"><div style="font:italic 22px Georgia,serif">${signedBy}</div>Signed electronically by ${signedBy} on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. Countersigned by Northwind Labs and WorkMotion.</div>` : ''}</body></html>`);
  d.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 1000); }, 500);
}

export default function ContractPanel({ onClose, mode = 'review', signer = 'Ana Silva', onSign, autoPrint }) {
  const t = terms();
  const [lang, setLang] = useState('en');
  const [closing, setClosing] = useState(false);
  const [agree, setAgree] = useState(false);
  const [typed, setTyped] = useState('');
  const [justSigned, setJustSigned] = useState(false);
  const canSign = agree && typed.trim().toLowerCase() === signer.trim().toLowerCase();
  const ref = useRef(null);
  const close = () => { setClosing(true); setTimeout(onClose, 260); };
  useEffect(() => {
    ref.current && ref.current.focus();
    if (autoPrint) setTimeout(() => printContract(ref.current, mode === 'signed' ? signer : ''), 300);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const k = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('keydown', k); document.documentElement.style.overflow = prev; };
  }, []);
  const pt = lang === 'pt';
  const sections = [
    ['Who employs Ana', "WorkMotion employs Ana in Portugal on Northwind's behalf. She works for Northwind day to day.",
      pt ? <>A WorkMotion, enquanto empregador de registo, contrata a Trabalhadora para prestar trabalho para e sob a direção da <M>Northwind Labs</M>, o Cliente.</>
        : <>WorkMotion, as employer of record, hires the Employee to perform work for and under the direction of <M>Northwind Labs</M>, the Client.</>],
    ['Role and start', 'Senior Backend Engineer, from 1 March 2027, based in Lisbon.',
      pt ? <>A Trabalhadora é contratada como <M>Senior Backend Engineer</M>, com efeitos a partir de <M>1 de março de 2027</M>, por tempo indeterminado. Local de trabalho habitual: <M>Lisboa</M>, com teletrabalho permitido.</>
        : <>The Employee is hired as <M>Senior Backend Engineer</M>, with effect from <M>1 March 2027</M>, for an indefinite term. Usual place of work: <M>Lisbon</M>, with remote work allowed.</>],
    ['Pay', '€70,000 a year before tax, paid in 14 payments.' + (t.bonus === 'add' ? ` Plus a ${t.bonusLabel} signing bonus with the first salary.` : ''),
      pt ? <>Retribuição base anual ilíquida de <M>€70.000</M>, paga em <M>14 prestações</M>, incluindo os subsídios de férias e de Natal.</>
        : <>Gross annual base salary of <M>€70,000</M>, paid in <M>14 instalments</M>, including the holiday and Christmas allowances.{t.bonus === 'add' ? <> A one-off signing bonus of <M>{t.bonusLabel}</M> is paid with the first salary.</> : null}</>],
    ['Probation', t.prob === 0 ? 'No probation period.' : `${t.prob} days${t.prob === 180 ? ', the most Portuguese law allows for a technical role' : ''}.`,
      t.prob === 0 ? <>The contract has <M>no probationary period</M>.</> : <>The first <M>{t.prob} days</M> of the contract are a probationary period, under article 112 of the Labour Code.</>],
    ['Time and leave', `40 hours a week, ${t.leave} days of annual leave plus public holidays.`,
      <>Normal working time is <M>40 hours</M> a week. The Employee is entitled to <M>{t.leave} working days</M> of paid annual leave each year.</>],
    ['Health insurance', t.plan === 'None' ? 'No private health insurance. Ana uses the public health service.' : `Ana is covered by the ${t.plan} plan from her first day.`,
      t.plan === 'None' ? <>No private health insurance is provided.</> : <>The Employee is covered by private health insurance, <M>{t.plan} plan</M>, from the start date.</>],
    ['Non-compete', t.nc === 'manual' ? `For ${t.ncMonths} months after leaving, at ${t.ncPay}% of her pay.` : t.nc === 'approved' ? 'For 6 months after leaving, at 50% of her pay. Agreed with a WorkMotion expert.' : t.nc === 'no' ? 'No non-compete clause.' : 'Waiting for your decision. This section is added once it is agreed.',
      t.nc === 'manual' ? <>For <M>{t.ncMonths} months</M> after the contract ends, the Employee will not work for a direct competitor. In return she receives <M>{t.ncPay}%</M> of her monthly base salary for that period.</> : t.nc === 'approved' ? <>For <M>6 months</M> after the contract ends, the Employee will not work for a direct competitor. In return she receives <M>50%</M> of her monthly base salary for that period.</>
        : <>{t.nc === 'no' ? 'This contract has no non-compete clause.' : 'To be confirmed.'}</>],
    ['Notice', t.notice === 'law' ? 'Set by length of service, as the Labour Code requires.' : `${t.months} months, longer than the legal minimum.`,
      t.notice === 'law' ? <>Either party may end the contract with the notice the Labour Code sets for the Employee's <M>length of service</M>.</> : <>Either party may end the contract with <M>{t.months} months</M> of notice.</>],
  ];
  return (
    <div className="cp-wrap" data-closing={closing} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <aside className="cp" role="dialog" aria-modal="true" aria-label="Ana's contract" tabIndex={-1} ref={ref}>
        <div className="cp-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="chip" style={{ background: '#F2F4F7', color: '#3D4A66', display: 'inline-flex', alignItems: 'center', gap: 6 }}><Ic s={12} d='<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>' />{mode === 'review' ? 'Draft · not sent yet' : mode === 'signed' || justSigned ? 'Signed' : 'Ready to sign'}</span>
            <span style={{ flex: 1 }} />
            <div role="radiogroup" aria-label="Language" className="cp-seg">
              <button role="radio" aria-checked={!pt} onClick={() => setLang('en')}>English</button>
              <button role="radio" aria-checked={pt} onClick={() => setLang('pt')}>Português</button>
            </div>
            <button className="cp-x" aria-label="Close panel" onClick={close}><Ic d='<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' /></button>
          </div>
          <h2>{mode === 'review' ? "Ana's employment contract" : 'Your employment contract'}</h2>
          <div className="muted" style={{ fontSize: 13.5 }}>Portuguese law · 8 sections · each with a plain summary. {mode === 'review' ? 'Highlighted values are the ones you agreed.' : 'Highlighted values are the terms agreed for you.'}</div>
        </div>
        <div className="cp-body">
          {sections.map(([title, plain, legal], i) => (
            <section key={i} className="cp-sec">
              <div className="cp-n">{i + 1}</div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 15.5, fontWeight: 600 }}>{title}</div>
                <div className="cp-plain">{plain}</div>
                <p className="cp-legal">{legal}</p>
              </div>
            </section>
          ))}
          <div className="muted cp-endnote" style={{ borderTop: '1px solid #EEF1F5', padding: '16px 0 8px', fontSize: 13 }}>{mode === 'signed' || justSigned ? <>Signed electronically by {signer}. Countersigned by Northwind Labs and WorkMotion.</> : 'Ana sees the same text in English and Portuguese, and signs the Portuguese version.'}</div>
        </div>
        {mode === 'sign' && !justSigned ? (
          <div className="cp-sign">
            <label className="cp-check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>I've read the contract and agree to its terms</span></label>
            <label className="cp-name"><span>Type your full name to sign</span><input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={signer} /></label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="muted" style={{ fontSize: 12.5, flex: 1 }}>Your typed name is a qualified electronic signature, valid in Portugal. You get a signed copy by email.</span>
              <button className="cp-primary" disabled={!canSign} onClick={() => { setJustSigned(true); onSign && onSign(); }}>Sign contract</button>
            </div>
          </div>
        ) : justSigned ? (
          <div className="cp-sign" style={{ background: '#ECFDF3' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#067647', fontWeight: 600 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>Signed. A copy is on its way to your email.</div>
            <button className="cp-primary" onClick={close} style={{ alignSelf: 'flex-end' }}>See what happens next</button>
          </div>
        ) : (
        <div className="cp-foot">
          <button className="cp-ghost" onClick={() => printContract(ref.current, mode === 'signed' || justSigned ? signer : '')}><Ic s={15} d='<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>' />Download PDF</button>
          <span style={{ flex: 1 }} />
          <button className="cp-primary" onClick={close}>{mode === 'review' ? 'Back to review' : 'Close'}</button>
        </div>
        )}
      </aside>
    </div>
  );
}
