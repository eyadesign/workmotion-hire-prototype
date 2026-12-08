/* Generated from H2c-Law.dc.html by tools/convert.mjs. */
import React from 'react';
import { DCLogic } from '../runtime.jsx';
import H2Review from './H2Review.jsx';
import Persist from '../Persist.jsx';

class Logic extends DCLogic {
constructor(p) {
  super(p);
  this.state = { side: 'right', dx: 0, dragging: false, w: 1440, leave: 25, hours: 40, extra: 0, pay: 14, base: { leave: 25, hours: 40, extra: 0, pay: 14 }, saved: false };
  this.root = null;
}
componentDidMount() {
  this.measure();
  if (typeof ResizeObserver !== 'undefined' && this.root) {
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(this.root);
  }
}
componentWillUnmount() { if (this.ro) this.ro.disconnect(); }
measure() {
  const w = this.root ? this.root.offsetWidth : 1440;
  if (w && w !== this.state.w) this.setState({ w: w });
}
renderVals() {
  const s = this.state, W = 440;
  const pw = Math.min(W, s.w);
  const base = s.side === 'right' ? s.w - pw : 0;
  const left = Math.max(0, Math.min(s.w - pw, base + s.dx));
  const ok = '#067647', mut = '#5A6487', warn = '#B54708';
  const L = s.leave, H = s.hours, X = s.extra;
  const ks = ['hours', 'extra', 'pay'];
  const n = ks.filter((k) => s[k] !== s.base[k]).length;
  const dirty = n > 0;
  return {
    dirty: dirty, clean: !dirty,
    statusText: dirty ? (n === 1 ? '1 unsaved change' : n + ' unsaved changes') : (s.saved ? 'Saved to Ana\'s draft' : 'No changes yet'),
    statusColor: dirty ? '#B54708' : (s.saved ? ok : mut), statusWeight: dirty ? 600 : 500,
    footBg: dirty ? '#FFFAEB' : '#fff',
    saveBg: dirty ? '#00826E' : '#C9D3DD', saveCursor: dirty ? 'pointer' : 'not-allowed',
    save: () => this.setState({ base: { leave: s.leave, hours: s.hours, extra: s.extra, pay: s.pay }, saved: true }),
    discard: () => this.setState({ leave: s.base.leave, hours: s.base.hours, extra: s.base.extra, pay: s.base.pay }),
    rootRef: (el) => { this.root = el; },
    panelW: pw, left: left,
    shadow: s.side === 'right' ? '-1px 0 0 #DDE2EA, -24px 0 48px rgba(0,35,75,.12)' : '1px 0 0 #DDE2EA, 24px 0 48px rgba(0,35,75,.12)',
    tr: s.dragging ? 'none' : 'left .28s cubic-bezier(.2,.8,.2,1)',
    grab: s.dragging ? 'grabbing' : 'grab',
    swapLabel: s.side === 'right' ? 'Move panel to the left' : 'Move panel to the right',
    swap: () => this.setState({ side: s.side === 'right' ? 'left' : 'right', dx: 0 }),
    down: (e) => { this.startX = e.clientX; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} this.setState({ dragging: true, dx: 0 }); },
    move: (e) => { if (!this.state.dragging) return; this.setState({ dx: e.clientX - this.startX }); },
    up: () => {
      if (!this.state.dragging) return;
      const st = this.state, p = Math.min(W, st.w);
      const b = st.side === 'right' ? st.w - p : 0;
      const center = b + st.dx + p / 2;
      this.setState({ dragging: false, dx: 0, side: center < st.w / 2 ? 'left' : 'right' });
    },
    leave: L, decL: () => this.setState({ leave: Math.max(22, L - 1), saved: false }), incL: () => this.setState({ leave: Math.min(40, L + 1), saved: false }),
    minL: L <= 22, maxL: L >= 40,
    leaveNote: L > 22 ? (L - 22) + ' above minimum' : 'Legal minimum', leaveTone: L > 22 ? ok : mut,
    hours: H, decH: () => this.setState({ hours: Math.max(20, H - 1), saved: false }), incH: () => this.setState({ hours: Math.min(40, H + 1), saved: false }),
    minH: H <= 20, maxH: H >= 40,
    hoursNote: H < 40 ? (40 - H) + ' below maximum' : 'Legal maximum', hoursTone: H < 40 ? ok : mut,
    extra: X, decX: () => this.setState({ extra: Math.max(0, X - 1), saved: false }), incX: () => this.setState({ extra: Math.min(10, X + 1), saved: false }),
    minX: X <= 0, maxX: X >= 10,
    extraNote: X > 0 ? (13 + X) + ' days off in total' : 'Public holidays only', extraTone: X > 0 ? ok : mut,
    is14: s.pay === 14, is12: s.pay === 12,
    set14: () => this.setState({ pay: 14, saved: false }), set12: () => this.setState({ pay: 12, saved: false }),
    bg14: s.pay === 14 ? '#00234B' : 'transparent', fg14: s.pay === 14 ? '#fff' : '#00234B',
    bg12: s.pay === 12 ? '#00234B' : 'transparent', fg12: s.pay === 12 ? '#fff' : '#00234B',
    payNote: s.pay === 12 ? 'Needs Ana to agree' : 'Standard in Portugal',
    payTone: s.pay === 12 ? warn : mut
  };
}
}

export default class H2cLaw extends Logic {
  render() {
    const v = this.renderVals() || {};
    return (<div className="s-H2cLaw"><div ref={v.rootRef} style={{"position":"relative","minHeight":"900px","overflow":"hidden"}}><Persist id="terms" omit={['_sc', 'edit', 'why']}><H2Review /></Persist><aside aria-label="Legal minimums in Portugal" style={{"position":"absolute","top":"0","bottom":"0","left":(v.left)+"px","width":(v.panelW)+"px","background":"#fff","boxShadow":(v.shadow),"transition":(v.tr),"display":"flex","flexDirection":"column","zIndex":"30","height":"900px"}}><div style={{"padding":"16px 20px 14px","display":"flex","flexDirection":"column","gap":"10px","borderBottom":"1px solid #EEF1F5"}}><div style={{"display":"flex","alignItems":"center","gap":"8px"}}><button className="ibtn" aria-label="Drag to move the panel" onPointerDown={v.down} onPointerMove={v.move} onPointerUp={v.up} onPointerCancel={v.up} style={{"cursor":(v.grab),"touchAction":"none","background":"transparent"}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A6487" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="12" r="1" /><circle cx="9" cy="5" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="19" r="1" /></svg></button><span className="chip" style={{"background":"#E6F3F1","color":"#006B5A"}}>{"Portuguese law"}</span><span style={{"flex":"1"}} /><button className="ibtn" onClick={v.swap} aria-label={v.swapLabel} title={v.swapLabel}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3 4 7l4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" /></svg></button><a className="ibtn" href="/hire/ana/terms" aria-label="Close panel"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></a></div><h2 style={{"margin":"4px 0 0","fontSize":"22px","fontWeight":"600","letterSpacing":"-.3px"}}>{"Legal minimums"}</h2><p className="muted" style={{"margin":"0","fontSize":"14px","lineHeight":"1.5"}}>{"Terms the law sets a floor for. Leave and probation are in \"Recommended for Ana\"."}</p></div><div style={{"flex":"1","overflow":"auto","padding":"0 20px 8px"}}><div className="sec">{"You can change"}</div><div style={{"padding":"16px 0","borderTop":"1px solid #EEF1F5","display":"flex","justifyContent":"space-between","alignItems":"flex-start","gap":"12px"}}><div style={{"paddingTop":"6px"}}><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Working week"}</div><div className="muted" style={{"fontSize":"13px","marginTop":"2px","maxWidth":"190px"}}>{"Legal maximum 40 hours"}</div></div><div style={{"display":"flex","flexDirection":"column","alignItems":"center","gap":"6px","flex":"none"}}><div className="step" role="group" aria-label="Working week"><button onClick={v.decH} disabled={v.minH} aria-label="Fewer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /></svg></button><span style={{"minWidth":"74px","textAlign":"center","fontSize":"15px","fontWeight":"600"}}>{(v.hours)+" hrs"}</span><button onClick={v.incH} disabled={v.maxH} aria-label="More"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg></button></div><div style={{"fontSize":"12px","fontWeight":"500","color":(v.hoursTone),"textAlign":"center","whiteSpace":"nowrap"}}>{(v.hoursNote)}</div></div></div><div style={{"padding":"16px 0","borderTop":"1px solid #EEF1F5","display":"flex","justifyContent":"space-between","alignItems":"flex-start","gap":"12px"}}><div style={{"paddingTop":"6px"}}><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Extra days off"}</div><div className="muted" style={{"fontSize":"13px","marginTop":"2px","maxWidth":"190px"}}>{"On top of 13 public holidays"}</div></div><div style={{"display":"flex","flexDirection":"column","alignItems":"center","gap":"6px","flex":"none"}}><div className="step" role="group" aria-label="Extra days off"><button onClick={v.decX} disabled={v.minX} aria-label="Fewer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /></svg></button><span style={{"minWidth":"74px","textAlign":"center","fontSize":"15px","fontWeight":"600"}}>{(v.extra)+" days"}</span><button onClick={v.incX} disabled={v.maxX} aria-label="More"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg></button></div><div style={{"fontSize":"12px","fontWeight":"500","color":(v.extraTone),"textAlign":"center","whiteSpace":"nowrap"}}>{(v.extraNote)}</div></div></div><div style={{"padding":"16px 0","borderTop":"1px solid #EEF1F5","display":"flex","justifyContent":"space-between","alignItems":"flex-start","gap":"12px"}}><div style={{"paddingTop":"6px"}}><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Salary payments a year"}</div><div className="muted" style={{"fontSize":"13px","marginTop":"2px","maxWidth":"190px"}}>{"12 months plus summer and Christmas pay"}</div></div><div style={{"display":"flex","flexDirection":"column","alignItems":"center","gap":"6px","flex":"none"}}><div role="radiogroup" aria-label="Salary payments" style={{"display":"flex","background":"#F6F8FA","border":"1px solid #DDE2EA","borderRadius":"99px","padding":"3px"}}><button role="radio" aria-checked={v.is14} onClick={v.set14} style={{"border":"0","borderRadius":"99px","padding":"7px 12px","font":"500 13px Geist,sans-serif","cursor":"pointer","background":(v.bg14),"color":(v.fg14)}}>{"14"}</button><button role="radio" aria-checked={v.is12} onClick={v.set12} style={{"border":"0","borderRadius":"99px","padding":"7px 12px","font":"500 13px Geist,sans-serif","cursor":"pointer","background":(v.bg12),"color":(v.fg12)}}>{"12"}</button></div><div style={{"fontSize":"12px","fontWeight":"500","color":(v.payTone),"textAlign":"center","whiteSpace":"nowrap"}}>{(v.payNote)}</div></div></div><div className="sec">{"Fixed by law"}</div><div style={{"padding":"14px 0","borderTop":"1px solid #EEF1F5","display":"flex","justifyContent":"space-between","alignItems":"center","gap":"12px"}}><div><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Employer social security"}</div><div className="muted" style={{"fontSize":"13px","marginTop":"2px"}}>{"Set by the state, in your cost"}</div></div><div style={{"textAlign":"right"}}><div style={{"fontSize":"15px","fontWeight":"600"}}>{"About 23.75%"}</div><span className="chip" style={{"background":"#EEF1F5","color":"#5A6487","marginTop":"4px"}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>{"Fixed"}</span></div></div><div style={{"padding":"14px 0","borderTop":"1px solid #EEF1F5","display":"flex","justifyContent":"space-between","alignItems":"center","gap":"12px"}}><div><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Work accident insurance"}</div><div className="muted" style={{"fontSize":"13px","marginTop":"2px"}}>{"Required for every employee"}</div></div><div style={{"textAlign":"right"}}><div style={{"fontSize":"15px","fontWeight":"600"}}>{"Included"}</div><span className="chip" style={{"background":"#EEF1F5","color":"#5A6487","marginTop":"4px"}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>{"Fixed"}</span></div></div></div><div style={{"padding":"14px 20px 18px","borderTop":"1px solid #EEF1F5","display":"flex","flexDirection":"column","gap":"12px","background":(v.footBg)}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","gap":"10px"}}><span role="status" style={{"fontSize":"13.5px","fontWeight":(v.statusWeight),"color":(v.statusColor)}}>{(v.statusText)}</span><div style={{"display":"flex","gap":"8px","alignItems":"center"}}>{(v.dirty) ? (<><button onClick={v.discard} style={{"border":"1px solid #DDE2EA","background":"#fff","color":"#00234B","borderRadius":"99px","padding":"9px 16px","font":"500 13.5px Geist,sans-serif","cursor":"pointer"}}>{"Discard"}</button></>) : null}<button onClick={v.save} disabled={v.clean} style={{"border":"0","borderRadius":"99px","padding":"10px 18px","font":"600 13.5px Geist,sans-serif","cursor":(v.saveCursor),"background":(v.saveBg),"color":"#fff"}}>{"Save changes"}</button></div></div><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","gap":"10px"}}><span className="muted" style={{"fontSize":"12px"}}>{"Reviewed by WorkMotion legal · Nov 2026"}</span><a href="#" style={{"fontSize":"13px","fontWeight":"600"}}>{"Something else? Ask an expert"}</a></div></div></aside></div></div>);
  }
}
