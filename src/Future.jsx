import React, { useEffect, useRef, useState } from 'react';

/* 2028: hiring from the team chat. The WorkMotion agent does the work; Lina only makes the few decisions
   that are hers, and approves with a verified identity. A generic chat app, styled to suggest Slack or Teams. */

const AGENT_STEPS = [
  'Read Ana\'s accepted offer in Personio',
  'Checked 45 terms against Portuguese law',
  'Applied your Portugal playbook (14 past hires)',
  'Worked out the cost against your budget',
  'Drafted the contract in English and Portuguese',
];
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function Avatar({ who }) {
  if (who === 'wm') return <div className="f-av wm" aria-hidden="true"><img src="/workmotion-logo.png" alt="" /></div>;
  return <div className="f-av lh" aria-hidden="true">LH</div>;
}

export default function Future() {
  const [msgs, setMsgs] = useState([]);
  const [stage, setStage] = useState('idle'); // idle → working → decide → approve → sent → signed → done
  const [draft, setDraft] = useState('@WorkMotion hire Ana Silva in Lisbon from 1 March, €70k, Senior Backend Engineer');
  const [nc, setNc] = useState(null);
  const [verify, setVerify] = useState(null); // { what, onOk }
  const [details, setDetails] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current && end.current.parentElement.scrollTo({ top: end.current.parentElement.scrollHeight, behavior: 'smooth' }); }, [msgs, stage]);

  const push = (m) => setMsgs((x) => [...x, { t: now(), ...m }]);
  const agent = (body, extra = {}) => push({ who: 'wm', body, ...extra });

  const send = (text) => {
    const tx = (text ?? draft).trim();
    if (!tx) return;
    push({ who: 'lh', body: tx });
    setDraft('');
    const low = tx.toLowerCase();
    if (stage === 'idle' && low.includes('hire')) {
      setStage('working');
      setTimeout(() => { setStage('decide'); agent('ready'); }, AGENT_STEPS.length * 700 + 500);
      return;
    }
    // Guardrails: the agent refuses anything outside the law, and says why.
    if (/probation/.test(low) && /(\d+)/.test(low) && parseInt(low.match(/(\d+)/)[1], 10) > 180) {
      setTimeout(() => agent('guard-probation'), 700);
      return;
    }
    if (/why/.test(low)) { setTimeout(() => agent('why'), 600); return; }
    if (/send|approve/.test(low) && stage === 'decide' && !nc) {
      setTimeout(() => agent('guard-decision'), 600);
      return;
    }
    if (/salary|€|eur/.test(low) && stage !== 'idle') {
      setTimeout(() => agent('guard-salary'), 700);
      return;
    }
    setTimeout(() => agent('fallback'), 600);
  };

  const pickNc = (v) => { setNc(v); push({ who: 'lh', body: v === 'keep' ? 'Keep 6 months at 50% pay' : 'No non-compete' }); setTimeout(() => { setStage('approve'); agent('approve'); }, 600); };
  const approve = () => setVerify({
    what: 'Send Ana Silva\'s contract', lines: [['To', 'ana.silva@example.com · matches Personio'], ['Cost', '€7,720 a month · within budget'], ['Deposit', '€7,500 refundable · due before 1 March'], ['Non-compete', nc === 'keep' ? '6 months at 50% pay' : 'None']],
    onOk: () => { setStage('sent'); push({ who: 'lh', body: 'Approved ✓', sys: true }); setTimeout(() => agent('sent'), 500); },
  });
  const skip = () => { setStage('signed'); agent('signed', { later: '3 days later' }); };
  const pay = () => setVerify({
    what: 'Pay the refundable deposit', lines: [['Amount', '€7,500'], ['From', 'Northwind Labs · DE•• •••• 4417'], ['To', 'WorkMotion escrow · refundable'], ['Why', 'Required before Ana starts on 1 March']],
    onOk: () => { setStage('done'); push({ who: 'lh', body: 'Paid ✓', sys: true }); setTimeout(() => agent('done'), 500); },
  });
  const restart = () => { setMsgs([]); setStage('idle'); setNc(null); setDraft('@WorkMotion hire Ana Silva in Lisbon from 1 March, €70k, Senior Backend Engineer'); };

  const render = (m, i) => {
    const head = (<div className="f-meta"><strong>{m.who === 'wm' ? 'WorkMotion' : 'Lina Hoffmann'}</strong>{m.who === 'wm' ? <span className="f-app">App</span> : null}<span className="f-time">{m.t}</span></div>);
    let body = m.body;
    if (m.who === 'wm') {
      if (m.body === 'ready') body = (
        <>
          <p>Ana's contract is ready, <strong>checked against Portuguese law</strong>. Everything comes from her offer, the law, or your Portugal playbook.</p>
          <div className="f-card">
            <div className="f-card-h"><span className="f-flag" aria-hidden="true" />Ana Silva · Senior Backend Engineer · Lisbon · from 1 March 2027</div>
            <div className="f-kv"><span>Cost to Northwind</span><strong>€7,720 / month</strong><em>within your €95,000 budget</em></div>
            <div className="f-kv"><span>Probation</span><strong>180 days</strong><em>Portuguese law</em></div>
            <div className="f-kv"><span>Leave · health</span><strong>25 days · Plus plan</strong><em>your playbook</em></div>
            <div className="f-kv"><span>Ana's own details</span><strong>She adds them</strong><em>tax number, bank, ID</em></div>
            <button className="f-link" onClick={() => setDetails(true)}>Open the full contract</button>
          </div>
          <div className="f-decide">
            <div><strong>1 decision for you · Non-compete.</strong> Your playbook uses 6 months at 50% pay. Keep it for Ana?</div>
            <div className="f-btns">
              <button className="f-btn primary" disabled={!!nc} onClick={() => pickNc('keep')}>Keep 6 months · 50%</button>
              <button className="f-btn" disabled={!!nc} onClick={() => pickNc('none')}>No non-compete</button>
            </div>
          </div>
        </>
      );
      if (m.body === 'approve') body = (
        <>
          <p>All set. Nothing goes to Ana until you approve.</p>
          <div className="f-btns">
            <button className="f-btn primary" disabled={stage !== 'approve'} onClick={approve}><Lock /> Approve and send to Ana</button>
            <button className="f-btn" onClick={() => setDetails(true)}>Review details</button>
          </div>
          <div className="f-note">Only you can approve hires for Northwind. This request expires in 15 minutes.</div>
        </>
      );
      if (m.body === 'sent') body = (
        <>
          <p>Sent ✓ Ana got one email with a secure link. I'll only message you when something needs you.</p>
          <div className="f-timeline">{['Sent', 'Ana signs · by 25 Jan', 'Deposit · before 1 Mar', 'Onboarding · by 15 Feb', 'First day · 1 Mar'].map((s, k) => <span key={k} data-on={k === 0}>{s}</span>)}</div>
          {stage === 'sent' ? <button className="f-skip" onClick={skip}>Skip ahead 3 days →</button> : null}
        </>
      );
      if (m.body === 'signed') body = (
        <>
          <p><strong>Ana signed her contract ✓</strong> One thing needs you: the €7,500 refundable deposit, before 1 March.</p>
          <div className="f-btns"><button className="f-btn primary" disabled={stage !== 'signed'} onClick={pay}><Lock /> Pay deposit</button><button className="f-btn">Remind me Friday</button></div>
        </>
      );
      if (m.body === 'done') body = (
        <>
          <p>Deposit paid ✓ Ana is on track for <strong>1 March</strong>. I'll handle social security, payroll and her health plan, and send you one summary a week.</p>
          <div className="f-stats"><span><strong>4 min</strong> of your time</span><span><strong>2</strong> decisions</span><span><strong>0</strong> emails</span></div>
          <button className="f-skip" onClick={restart}>Replay the 2028 flow</button>
        </>
      );
      if (m.body === 'guard-probation') body = (<div className="f-guard"><strong>I can't set that.</strong> In Portugal, probation for a technical role is at most 180 days; longer is only for senior management. Ana's contract keeps 180 days. <button className="f-link" onClick={() => setDetails(true)}>See the rule</button></div>);
      if (m.body === 'guard-decision') body = (<div className="f-guard"><strong>One thing first.</strong> The non-compete needs your decision before I can send anything.</div>);
      if (m.body === 'guard-salary') body = (<div className="f-guard"><strong>Salary changes need Ana's offer to change too.</strong> Update it in Personio and I'll redraft in seconds, so the contract and the offer never disagree.</div>);
      if (m.body === 'why') body = (<p>Software engineers count as technical roles in Portugal, so probation can be up to <strong>180 days</strong> (Labour Code, art. 112). Most roles get 90 days; 240 is only for senior management. Source reviewed by WorkMotion legal, Nov 2026.</p>);
      if (m.body === 'fallback') body = (<p>I can change terms within the law, explain any term, or show the contract. Try "make probation 240 days" to see a check.</p>);
    }
    return (
      <div key={i} className={'f-msg' + (m.sys ? ' sys' : '')}>
        {m.later ? <div className="f-later"><span>{m.later}</span></div> : null}
        <div className="f-row"><Avatar who={m.who} /><div className="f-body">{head}<div className="f-text">{body}</div></div></div>
      </div>
    );
  };

  return (
    <div className="f">
      <div className="f-intro">
        <a href="/new" className="f-back">← Today's flow</a>
        <div><strong>Wild card · 2028</strong> — hiring from your team chat. The agent does the work; you make two decisions and approve with your verified identity.</div>
        <span className="f-tag">Concept, not a design for today</span>
      </div>
      <div className="f-app-shell">
        <aside className="f-side">
          <div className="f-ws">Northwind Labs</div>
          <div className="f-sec">Channels</div>
          {['general', 'people-team', 'hiring', 'engineering'].map((c) => <div key={c} className="f-ch"># {c}</div>)}
          <div className="f-sec">Apps</div>
          <div className="f-ch on"><img src="/workmotion-logo.png" alt="" className="f-mini" /> WorkMotion</div>
          <div className="f-sec">Direct messages</div>
          {['Tobias Weber', 'Mia Schulz'].map((c) => <div key={c} className="f-ch">● {c}</div>)}
          <div className="f-chatnote">Works in the chat app your company already uses.</div>
        </aside>
        <section className="f-main">
          <header className="f-head"><img src="/workmotion-logo.png" alt="" className="f-mini" /><strong>WorkMotion</strong><span className="f-verified">Verified app · EU data</span></header>
          <div className="f-stream" aria-live="polite">
            {msgs.length === 0 ? (
              <div className="f-empty">
                <img src="/workmotion-logo.png" alt="" style={{ height: 34 }} />
                <h2>Hire anyone, anywhere, from here.</h2>
                <p>Tell WorkMotion who you're hiring. It drafts the contract, checks it against local law, and asks you only for what is yours to decide.</p>
              </div>
            ) : null}
            {msgs.map(render)}
            {stage === 'working' ? (
              <div className="f-msg"><div className="f-row"><Avatar who="wm" /><div className="f-body"><div className="f-meta"><strong>WorkMotion</strong><span className="f-app">App</span></div>
                <ul className="f-steps">{AGENT_STEPS.map((s, k) => <li key={k} style={{ animationDelay: k * 0.7 + 's' }}><span className="f-spin" style={{ animationDelay: k * 0.7 + 's' }} />{s}</li>)}</ul>
              </div></div></div>
            ) : null}
            <div ref={end} />
          </div>
          <div className="f-compose">
            {stage !== 'idle' && stage !== 'working' ? (
              <div className="f-chips">{['Make probation 240 days', 'Why 180 days?', 'Raise salary to €75k'].map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}</div>
            ) : null}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="f-input">
              <input aria-label="Message WorkMotion" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message WorkMotion" disabled={stage === 'working'} />
              <button type="submit" aria-label="Send" disabled={stage === 'working' || !draft.trim()}>➤</button>
            </form>
          </div>
        </section>
        <aside className="f-trust">
          <h3>Why it's safe</h3>
          <ul>
            <li><strong>Nothing leaves without you.</strong> Sending and paying need your approval.</li>
            <li><strong>Verified identity.</strong> Approvals use your passkey, not just a click in chat.</li>
            <li><strong>Only allowed values.</strong> The agent can't set a term outside the law, and tells you why.</li>
            <li><strong>One source of truth.</strong> Offer, contract and payroll can't disagree.</li>
            <li><strong>Full audit log.</strong> Every change, who made it and when.</li>
          </ul>
          <div className="f-log"><div className="f-sec">Audit log</div>{msgs.filter((m) => m.who === 'lh').map((m, k) => <div key={k}><span>{m.t}</span> {m.sys ? m.body : 'Message: ' + (m.body.length > 34 ? m.body.slice(0, 34) + '…' : m.body)}</div>)}{msgs.length === 0 ? <div className="muted">Nothing yet</div> : null}</div>
        </aside>
      </div>

      {verify ? (
        <div className="f-modal" role="dialog" aria-modal="true" aria-label="Confirm with your passkey">
          <div className="f-mcard">
            <div className="f-mhead"><Lock big /> <div><strong>{verify.what}</strong><div className="muted">Check the details, then confirm it's you.</div></div></div>
            {verify.lines.map(([a, b]) => <div key={a} className="f-mkv"><span>{a}</span><strong>{b}</strong></div>)}
            <Passkey onOk={() => { const ok = verify.onOk; setVerify(null); ok(); }} onCancel={() => setVerify(null)} />
          </div>
        </div>
      ) : null}
      {details ? (
        <div className="f-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setDetails(false); }}>
          <div className="f-mcard" style={{ width: 520 }}>
            <div className="f-mhead"><div><strong>Ana's contract · summary</strong><div className="muted">Every value shows where it came from.</div></div></div>
            {[['Role', 'Senior Backend Engineer', 'Personio'], ['Salary', '€70,000 a year, 14 payments', 'Personio · Portuguese law'], ['Start', '1 March 2027', 'Personio'], ['Probation', '180 days (max for technical roles)', 'Labour Code art. 112'], ['Annual leave', '25 days', 'Your playbook'], ['Health', 'Plus plan', 'Company profile'], ['Non-compete', nc === 'none' ? 'None' : '6 months at 50% pay', nc ? 'Your decision' : 'Your playbook · needs you'], ['Notice', 'By length of service', 'Portuguese law']].map(([a, b, c]) => (
              <div key={a} className="f-mkv"><span>{a}</span><strong>{b}</strong><em>{c}</em></div>
            ))}
            <div className="f-btns" style={{ justifyContent: 'flex-end' }}><button className="f-btn primary" onClick={() => setDetails(false)}>Close</button></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Lock({ big }) {
  const s = big ? 22 : 14;
  return (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>);
}

function Passkey({ onOk, onCancel }) {
  const [state, setState] = useState('idle');
  return (
    <div className="f-pk">
      {state === 'idle' ? (
        <div className="f-btns" style={{ justifyContent: 'flex-end' }}>
          <button className="f-btn" onClick={onCancel}>Cancel</button>
          <button className="f-btn primary" onClick={() => { setState('checking'); setTimeout(() => setState('ok'), 1100); setTimeout(onOk, 1700); }}>Confirm with passkey</button>
        </div>
      ) : (
        <div className="f-pk-s" data-ok={state === 'ok'}>
          <span className="f-pk-ring" />{state === 'ok' ? 'Verified · Lina Hoffmann' : 'Waiting for your passkey…'}
        </div>
      )}
    </div>
  );
}
