import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import H0Hires from './screens/H0Hires.jsx';
import H1Start from './screens/H1Start.jsx';
import H1bStartSeveral from './screens/H1bStartSeveral.jsx';
import H2Review from './screens/H2Review.jsx';
import H2cLaw from './screens/H2cLaw.jsx';
import H3Wrong from './screens/H3Wrong.jsx';
import H4Send from './screens/H4Send.jsx';
import H4bAna from './screens/H4bAna.jsx';
import H5Timeline from './screens/H5Timeline.jsx';
import { store } from './store.js';
import Persist from './Persist.jsx';
import DemoBar from './DemoBar.jsx';
import AnaView from './AnaView.jsx';
import Future from './Future.jsx';

// Internal links in the screens are plain <a href="/...">: turn them into client-side navigation.
function useLinkInterceptor() {
  const nav = useNavigate();
  useEffect(() => {
    const on = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const h = a.getAttribute('href');
      if (!h || h === '#') { e.preventDefault(); return; }
      if (h.startsWith('/')) { e.preventDefault(); nav(h, { unstable_viewTransition: true }); }
    };
    document.addEventListener('click', on);
    return () => document.removeEventListener('click', on);
  }, [nav]);
}
function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0); }, [pathname]); return null; }
function Timeline() { const [q] = useSearchParams(); const m = q.get('sent') || (store.get().sent || {}).method || 'now'; return <Persist id="timeline" omit={['_sc', '_copied']}><H5Timeline mode={m} key={m} /></Persist>; }
function Start() { const [q] = useSearchParams(); return <H1Start noTool={q.get('tool') === 'none' ? 'yes' : undefined} />; }

function Review() { const [q] = useSearchParams(); return <Persist id="review" omit={['_sc', 'contract', 'how']}><H4Send openContract={q.get('contract') === '1'} /></Persist>; }
function DescribedNote() {
  const [d, setD] = React.useState(store.get().described);
  if (!d) return null;
  const pt = (d.country || '').startsWith('Portugal');
  return (<div className="preview-bar" role="status"><span><strong>Draft ready</strong> · {d.role}{d.country ? ' · ' + d.country : ''}. {pt ? '' : "This prototype's legal rules cover Portugal, so you're continuing with Ana's example."}</span><button onClick={() => { store.set({ described: null }); setD(null); }}>Got it</button></div>);
}
function PlaybookNote() {
  const ex = store.get().experience || 'first';
  if (ex === 'first') return null;
  return (<div className="preview-bar pb" role="status"><span><strong>{ex === 'second' ? 'Your second hire in Portugal.' : 'Your 15th hire in Portugal.'}</strong> Every term comes from your Portugal playbook and is already accepted. Change only what's different for Ana.</span></div>);
}
function PreviewBar() {
  const sent = !!store.get().sent;
  return (<div className="preview-bar"><span><strong>Ana's side</strong> · {sent ? 'what Ana sees when she opens your link. Try filling it in and signing.' : 'a preview of what Ana gets after you send.'}</span><a href={sent ? '/hire/ana' : '/hire/ana/review'}>{sent ? "Back to Ana's hire" : 'Back to review'}</a></div>);
}
const TITLES = { '/2028': 'Hiring in 2028', '/hires': 'Hires', '/new': 'Start the hire', '/new/candidates': 'Choose who to hire', '/hire/ana/terms': "Ana's terms", '/hire/ana/terms/legal': 'Legal minimums', '/hire/ana/terms/expert': 'Ask an expert', '/hire/ana/review': 'Review and send', '/hire/ana/what-ana-sees': 'What Ana sees', '/hire/ana': "Ana's hire" };
function Title() { const { pathname } = useLocation(); useEffect(() => { document.title = (TITLES[pathname] || 'WorkMotion') + ' · WorkMotion'; }, [pathname]); return null; }

export default function App() {
  useLinkInterceptor();
  return (<>
    <ScrollTop />
    <Title />
    <DemoBar />
    <Routes>
      <Route path="/" element={<Navigate to="/new" replace />} />
      <Route path="/hires" element={<H0Hires />} />
      <Route path="/new" element={<Start />} />
      <Route path="/new/candidates" element={<Persist id="candidates" omit={['_sc']}><H1bStartSeveral /></Persist>} />
      <Route path="/hire/ana/terms" element={<><DescribedNote /><PlaybookNote /><Persist id="terms" omit={['_sc', 'edit', 'why', 'pbAsk']}><H2Review /></Persist></>} />
      <Route path="/hire/ana/terms/legal" element={<Persist id="legal" omit={['_sc', 'dx', 'dragging', 'w']}><H2cLaw /></Persist>} />
      <Route path="/hire/ana/terms/expert" element={<H3Wrong />} />
      <Route path="/hire/ana/review" element={<Review />} />
      <Route path="/hire/ana/what-ana-sees" element={<><PreviewBar /><AnaView /></>} />
      <Route path="/hire/ana" element={<Timeline />} />
      <Route path="/2028" element={<Future />} />
      <Route path="*" element={<Navigate to="/new" replace />} />
    </Routes>
  </>);
}
