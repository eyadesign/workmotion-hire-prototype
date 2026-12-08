// One shared record for Ana's hire, kept in the browser so a refresh or the back button keeps your progress.
const KEY = 'wm-hire-ana-v1';
const listeners = new Set();

const fresh = () => ({
  screens: {},        // saved UI state per screen (terms, review, legal, timeline...)
  expert: 'none',     // none | asked | replied | applied
  sent: null,         // { method: 'now'|'later'|'link', when, email, at }
});

let data = load();
function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode: keep in memory */ } }

export const store = {
  get: () => data,
  set(patch) { data = { ...data, ...(typeof patch === 'function' ? patch(data) : patch) }; save(); listeners.forEach((f) => f(data)); },
  screen: (id) => data.screens[id] || null,
  saveScreen(id, st) { data = { ...data, screens: { ...data.screens, [id]: st } }; save(); listeners.forEach((f) => f(data)); },
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  reset() { data = fresh(); save(); listeners.forEach((f) => f(data)); },
};

// ---- Derived values used across screens -------------------------------------------------
const SALARY = 70000;
const SS_RATE = 0.2375;   // employer social security in Portugal
const FEE = 499;          // WorkMotion fee per month
const HEALTH = { None: 0, Basic: 0, Plus: 0, Premium: 65 }; // Plus is the company default, included
export const BUDGET = 95000;

export function terms(src) {
  const t = src || data.screens.terms || (data.experience && data.experience !== 'first' ? { pb: true, nc: 'manual', ncMonths: 6, ncPay: 50, bonusSet: true, ...(data.playbook || {}) } : {});
  const pbSrc = (k, e, other) => (t.pb ? (e && !(t.pbSaved || {})[k] ? 'Just for Ana' : 'Your playbook') : (e ? 'Your choice' : other));
  const prob = t.prob ?? 180, plan = t.plan ?? 'Plus', leave = t.leave ?? 25, notice = t.notice ?? 'law', months = t.months ?? 3;
  const bonus = t.bonus ?? 'none', bonusAmt = t.bonusAmt ?? 5000;
  const nc = t.nc === 'manual' ? 'manual' : t.nc === 'playbook' ? 'approved' : data.expert === 'applied' ? 'approved' : (t.nc || 'none');
  const ncMonths = t.ncMonths || 6, ncPay = t.ncPay || 50;
  return {
    prob, plan, leave, notice, months, bonus, bonusAmt, nc, ncMonths, ncPay,
    probLabel: prob === 0 ? 'No probation' : prob + ' days',
    probSrc: t.pending ? 'Expert checking' : pbSrc('P', t.eP, 'Portuguese law'),
    planLabel: plan === 'None' ? 'None' : plan + ' plan',
    planSrc: pbSrc('H', t.eH, 'Company profile'),
    leaveLabel: leave + ' days', leaveSrc: pbSrc('L', t.eL, 'Market practice'),
    noticeLabel: notice === 'law' ? 'By length of service' : months + ' months',
    ncLabel: nc === 'manual' ? ncMonths + ' months · ' + ncPay + '% pay' : nc === 'approved' ? '6 months · 50% pay' : nc === 'no' ? 'None' : nc === 'sent' ? 'With an expert' : 'Not decided',
    ncSrc: nc === 'manual' ? (t.pb ? (t.ncChanged && !(t.pbSaved || {}).NC ? 'Just for Ana' : 'Your playbook') : 'Your choice') : t.nc === 'playbook' ? 'Your playbook' : nc === 'approved' ? 'Expert approved' : nc === 'no' ? 'Your choice' : nc === 'sent' ? 'Waiting for reply' : 'Needs you',
    bonusLabel: bonus === 'add' ? '€' + Number(bonusAmt || 0).toLocaleString('en-US') : 'None',
    decisionsLeft: (t.bonusSet ? 0 : 1) + (nc === 'none' || nc === 'ask' ? 1 : 0),
    playbook: !!t.pb,
  };
}

export function cost(src) {
  const t = terms(src);
  const salary = Math.round(SALARY / 12);
  const ss = Math.round(salary * SS_RATE);
  const health = HEALTH[t.plan] || 0;
  const monthly = salary + ss + FEE + health;
  const yearly = Math.round((monthly * 12) / 100) * 100;
  const fmt = (n) => '€' + n.toLocaleString('en-US');
  return {
    salary, ss, fee: FEE, health, monthly, yearly,
    monthlyLabel: fmt(Math.round(monthly / 10) * 10), yearlyLabel: fmt(yearly),
    salaryLabel: fmt(salary), ssLabel: fmt(ss), feeLabel: fmt(FEE), healthLabel: health ? '+' + fmt(health) : 'incl.',
    budgetPct: Math.min(100, Math.round((yearly / BUDGET) * 100)), within: yearly <= BUDGET,
    budgetLabel: fmt(BUDGET),
  };
}
