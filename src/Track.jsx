import React from 'react';
import { store } from './store.js';

// The hire's steps after sending. Click a step to move the hire to it (the prototype's way of "fast-forwarding" time).
export const STEPS = {
  now: [
    ['Contract sent', '18 Jan · You'], ['Ana opened it', '18 Jan · Ana'], ['Ana signs', 'by 25 Jan · Ana'],
    ['Onboarding done', 'by 15 Feb · Ana + WorkMotion'], ['First day', '1 Mar · Ana'],
  ],
  later: [
    ['Email scheduled', '18 Jan, 09:00 · WorkMotion'], ['Ana opens it', 'from 18 Jan · Ana'], ['Ana signs', 'by 25 Jan · Ana'],
    ['Onboarding done', 'by 15 Feb · Ana + WorkMotion'], ['First day', '1 Mar · Ana'],
  ],
  link: [
    ['Link created', '18 Jan · You'], ['Ana opens the link', 'when you share it · Ana'], ['Ana signs', 'by 25 Jan · Ana'],
    ['Onboarding done', 'by 15 Feb · Ana + WorkMotion'], ['First day', '1 Mar · Ana'],
  ],
};
const DEFAULT = { now: 2, later: 0, link: 1 };
const WAIT_CHIP = { now: ['', '', 'Waiting on Ana', 'In progress', 'Coming up'], later: ['Not sent yet', 'Waiting on Ana', 'Waiting on Ana', 'In progress', 'Coming up'], link: ['', 'Waiting for you to share', 'Waiting on Ana', 'In progress', 'Coming up'] };

export function trackState(mode) {
  const d = store.get();
  let cur = d.track && d.track.mode === mode ? d.track.cur : DEFAULT[mode] ?? 2;
  if (d.anaSigned && cur < 3) cur = 3;
  const paid = !!d.depositPaid;
  const done = cur >= 5;
  const signed = cur >= 3;
  const next = !signed
    ? { head: 'Next for you', title: 'Pay the €7,500 refundable deposit', sub: "Due before 1 March. We'll ping you once Ana signs.", action: false }
    : !paid
      ? { head: 'Next for you', title: 'Pay the €7,500 refundable deposit', sub: 'Ana signed. Pay before 1 March so she can start on time.', action: true }
      : { head: 'Next for you', title: 'Nothing right now', sub: 'Deposit paid. We take it from here and ping you if anything comes up.', action: false };
  const waits = {
    0: mode === 'later' ? ['Waiting on WorkMotion', 'Email goes out 18 Jan', 'Then Ana has a week to sign. We remind her after 3 days.'] : ['Waiting on WorkMotion', 'Sending the contract', 'Ana gets one email with a secure link.'],
    1: mode === 'link' ? ['Waiting on you', 'Share the link with Ana', 'We let you know when she opens it.'] : ['Waiting on Ana', 'Ana opens the email', "We remind her if she hasn't opened it in 2 days."],
    2: ['Waiting on Ana', 'Sign by 25 Jan', "We remind her if she hasn't signed in 3 days."],
    3: ['Waiting on WorkMotion', 'Onboarding by 15 Feb', 'We register Ana with social security and set up payroll and health insurance.'],
    4: ['Coming up', 'First day on 1 March', 'Ana gets a welcome email a week before, with everything for day one.'],
    5: ['All done', 'Ana started on 1 March', 'Her first payslip arrives at the end of March.'],
  };
  const w = waits[Math.min(cur, 5)];
  return { cur, done, signed, paid, next, wait: { head: w[0], title: w[1], sub: w[2] },
    title: done ? 'Ana started on 1 March' : 'On track for 1 March', chip: done ? 'Started' : 'On track' };
}

export default function Track({ mode, onChange }) {
  const steps = STEPS[mode] || STEPS.now;
  const { cur } = trackState(mode);
  const pct = Math.min(100, (Math.min(cur, steps.length - 1) / (steps.length - 1)) * 100);
  const go = (i) => { store.set({ track: { mode, cur: i }, ...(i < 3 ? { anaSigned: false } : {}) }); onChange && onChange(); };
  return (
    <div className="trk">
      <div className="trk-line" aria-hidden="true" />
      <div className="trk-fill" aria-hidden="true" style={{ width: `calc((100% - 34px) * ${pct / 100})` }} />
      <ol aria-label="Hire timeline">
        {steps.map(([t, sub], i) => {
          const state = i < cur ? 'done' : i === cur ? 'now' : 'next';
          const chip = state === 'now' ? WAIT_CHIP[mode]?.[i] : '';
          return (
            <li key={i} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
              <button className="trk-dot" onClick={() => go(i === cur && i === steps.length - 1 ? 5 : i)} aria-label={`Move the hire to: ${t}`} title="Click to move the hire to this step">
                {state === 'done' ? (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>) : state === 'now' ? <span /> : null}
              </button>
              <div className="trk-t">{t}</div>
              <div className="trk-s">{sub}</div>
              {chip ? <span className="trk-chip">{chip}</span> : null}
            </li>
          );
        })}
      </ol>
      <div className="trk-hint">Prototype: click a step to move the hire forward or back. <a href="/hire/ana/what-ana-sees">Open Ana's side</a> to fill in her details and sign.</div>
    </div>
  );
}
