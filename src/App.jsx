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
      if (h.startsWith('/')) { e.preventDefault(); nav(h); }
    };
    document.addEventListener('click', on);
    return () => document.removeEventListener('click', on);
  }, [nav]);
}
function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0); }, [pathname]); return null; }
function Timeline() { const [q] = useSearchParams(); return <H5Timeline mode={q.get('sent') || 'now'} key={q.get('sent') || 'now'} />; }
function Start() { const [q] = useSearchParams(); return <H1Start noTool={q.get('tool') === 'none' ? 'yes' : undefined} />; }

export default function App() {
  useLinkInterceptor();
  return (<>
    <ScrollTop />
    <Routes>
      <Route path="/" element={<Navigate to="/new" replace />} />
      <Route path="/hires" element={<H0Hires />} />
      <Route path="/new" element={<Start />} />
      <Route path="/new/candidates" element={<H1bStartSeveral />} />
      <Route path="/hire/ana/terms" element={<H2Review />} />
      <Route path="/hire/ana/terms/legal" element={<H2cLaw />} />
      <Route path="/hire/ana/terms/expert" element={<H3Wrong />} />
      <Route path="/hire/ana/review" element={<H4Send />} />
      <Route path="/hire/ana/what-ana-sees" element={<H4bAna />} />
      <Route path="/hire/ana" element={<Timeline />} />
      <Route path="*" element={<Navigate to="/new" replace />} />
    </Routes>
  </>);
}
