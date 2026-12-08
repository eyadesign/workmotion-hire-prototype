import React from 'react';
import { store } from './store.js';

// Keeps a screen's state in the shared hire record, so refresh and back/forward keep your choices.
export default function Persist({ id, omit = [], children }) {
  const attach = (inst) => {
    if (!inst || inst.__persisted) return;
    inst.__persisted = true;
    const saved = store.screen(id);
    const keep = () => {
      const out = {};
      for (const [k, v] of Object.entries(inst.state || {})) if (!omit.includes(k) && typeof v !== 'function') out[k] = v;
      store.saveScreen(id, out);
    };
    const orig = inst.setState.bind(inst);
    inst.setState = (u, cb) => orig(u, () => { keep(); if (cb) cb(); });
    if (saved) orig(saved);
  };
  return React.cloneElement(React.Children.only(children), { ref: attach });
}
