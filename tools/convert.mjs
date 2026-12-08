// Converts the Claude Design screen files (x-dc templates + logic class) into React components.
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';
import postcss from 'postcss';
import prefixer from 'postcss-prefix-selector';

const SRC = process.argv[2];
const OUT = process.argv[3];
const ROUTES = JSON.parse(process.argv[4]); // { 'H2-Review.dc.html': '/hire/ana/terms', ... }
const names = process.argv.slice(5);

const SVG_ATTR = { 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'stroke-dasharray': 'strokeDasharray', 'stroke-dashoffset': 'strokeDashoffset', 'stroke-opacity': 'strokeOpacity', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'fill-opacity': 'fillOpacity', 'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity', 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'text-anchor': 'textAnchor', 'dominant-baseline': 'dominantBaseline', 'xlink:href': 'xlinkHref', 'clip-path': 'clipPath', 'viewbox': 'viewBox', 'xml:space': 'xmlSpace' };
const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', colspan: 'colSpan', rowspan: 'rowSpan', inputmode: 'inputMode', spellcheck: 'spellCheck', enterkeyhint: 'enterKeyHint', crossorigin: 'crossOrigin', srcset: 'srcSet', datetime: 'dateTime', novalidate: 'noValidate' };
const BOOL = new Set(['disabled', 'checked', 'readonly', 'required', 'selected', 'hidden', 'autofocus', 'multiple', 'open']);
const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source', 'area', 'col', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'stop', 'use']);

function expr(e, loopVars) {
  e = e.trim();
  // bare identifier path like foo or r.name or a.b
  const m = e.match(/^([A-Za-z_$][\w$]*)(.*)$/s);
  if (!m) return `(${e})`;
  if (loopVars.includes(m[1])) return e;
  if (['true', 'false', 'null', 'undefined'].includes(m[1])) return e;
  return `v.${e}`;
}
const BIND = /\{\{\s*([\s\S]*?)\s*\}\}/g;
function interp(s, lv) { // mixed text → JS expression
  const parts = []; let last = 0; let m; BIND.lastIndex = 0;
  while ((m = BIND.exec(s))) { if (m.index > last) parts.push(JSON.stringify(s.slice(last, m.index))); parts.push(`(${expr(m[1], lv)})`); last = m.index + m[0].length; }
  if (last < s.length) parts.push(JSON.stringify(s.slice(last)));
  if (parts.length === 1 && !parts[0].startsWith('"')) return parts[0];
  return parts.length ? parts.join('+') : '""';
}
function onlyBind(s) { const m = s.trim().match(/^\{\{\s*([\s\S]*?)\s*\}\}$/); return m ? m[1] : null; }
function styleObj(s, lv) {
  const out = new Map();
  // split on ; not inside parentheses
  let depth = 0, cur = '', decls = [];
  for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ';' && depth === 0) { decls.push(cur); cur = ''; } else cur += ch; }
  decls.push(cur);
  for (const d of decls) {
    const i = d.indexOf(':'); if (i < 0) continue;
    let k = d.slice(0, i).trim(); const val = d.slice(i + 1).trim(); if (!k) continue;
    if (!k.startsWith('--')) k = k.replace(/^-(webkit|moz|ms)-/, (a, p) => p[0].toUpperCase() + p.slice(1) + '-').replace(/-([a-z])/g, (a, c) => c.toUpperCase());
    const important = /!important$/.test(val);
    out.delete(k); out.set(k, `${JSON.stringify(k)}:${interp(val.replace(/\s*!important$/, ''), lv)}`);
  }
  return `{{${[...out.values()].join(',')}}}`;
}
function mapHref(h) {
  const m = h.match(/^([\w-]+\.dc\.html)(.*)$/);
  if (m && ROUTES[m[1]]) return ROUTES[m[1]] + m[2];
  return h;
}
function attrs(node, lv) {
  const out = [];
  for (const [rawK, rawV] of Object.entries(node.attribs || {})) {
    let k = rawK; const val = rawV ?? '';
    if (k.startsWith('hint-')) continue;
    if (k === 'style') { out.push(`style=${styleObj(val, lv)}`); continue; }
    const b = onlyBind(val);
    let jk = ATTR[k.toLowerCase()] || SVG_ATTR[k] || SVG_ATTR[k.toLowerCase()] || k;
    if (jk === 'value' && (node.name === 'input' || node.name === 'textarea' || node.name === 'select') && b) { out.push(`value={${expr(b, lv)} ?? ''}`); continue; }
    if (jk === 'value' && node.name === 'input' && !b) { out.push(`defaultValue={${JSON.stringify(val)}}`); continue; }
    if (jk === 'checked' && !b) { out.push('defaultChecked'); continue; }
    if (BOOL.has(k.toLowerCase()) && !b) { out.push(jk); continue; }
    if (k === 'href' && !b) { out.push(`href=${JSON.stringify(mapHref(val))}`); continue; }
    if (b) out.push(`${jk}={${expr(b, lv)}}`);
    else if (BIND.test(val)) { BIND.lastIndex = 0; out.push(`${jk}={${interp(val, lv)}}`); }
    else out.push(`${jk}=${JSON.stringify(val)}`);
    BIND.lastIndex = 0;
  }
  return out.length ? ' ' + out.join(' ') : '';
}
function text(t, lv) {
  if (!t.trim()) return t.includes('\n') ? '' : (t ? '{" "}' : '');
  const lead = /^\s/.test(t) ? ' ' : '', trail = /\s$/.test(t) ? ' ' : '';
  const s = lead + t.trim().replace(/\s+/g, ' ') + trail;
  return `{${interp(s, lv)}}`;
}
function decode(s) { return s; }
function gen(node, lv) {
  if (node.type === 'text') return text(node.data, lv);
  if (node.type === 'comment' || node.type === 'directive') return '';
  if (node.type === 'script' || node.type === 'style') return '';
  const name = node.name;
  const kids = () => (node.children || []).map((c) => gen(c, lv)).join('');
  if (name === 'helmet') return '';
  if (name === 'sc-if') { const b = onlyBind(node.attribs.value); return `{(${expr(b, lv)}) ? (<>${kids()}</>) : null}`; }
  if (name === 'sc-for') { const b = onlyBind(node.attribs.list); const as = node.attribs.as || 'item'; const nl = [...lv, as];
    return `{(${expr(b, lv)} || []).map((${as}, __i) => (<React.Fragment key={__i}>${(node.children || []).map((c) => gen(c, nl)).join('')}</React.Fragment>))}`; }
  if (name === 'x-dc') return kids();
  if (name === 'dc-import') { const comp = node.attribs.name.replace(/[^\w]/g, ''); IMPORTS.add(comp);
    const ps = Object.entries(node.attribs).filter(([k]) => k !== 'name' && !k.startsWith('hint-')).map(([k, v]) => `${k.replace(/-([a-z])/g, (a, c) => c.toUpperCase())}=${JSON.stringify(v)}`).join(' ');
    return `<${comp} ${ps} />`; }
  const a = attrs(node, lv);
  const ch = kids();
  if (!ch && (VOID.has(name) || !node.children || node.children.length === 0)) return `<${name}${a} />`;
  if (name === 'textarea') return `<textarea${a} />`;
  return `<${name}${a}>${ch}</${name}>`;
}

const cssAll = [];
let IMPORTS = new Set();
const index = [];
for (const n of names) {
  const html = fs.readFileSync(path.join(SRC, n + '.dc.html'), 'utf8');
  const xdc = html.slice(html.indexOf('<x-dc>'), html.indexOf('</x-dc>') + 7);
  const doc = parseDocument(xdc, { lowerCaseAttributeNames: false, lowerCaseTags: false, recognizeSelfClosing: true, decodeEntities: true });
  // css
  IMPORTS = new Set();
  const cls = 's-' + n.replace(/[^\w]/g, '');
  const styles = [];
  (function walk(nd) { if (nd.name === 'style') styles.push((nd.children || []).map((c) => c.data).join('')); (nd.children || []).forEach(walk); })(doc);
  for (const css of styles) {
    const r = await postcss([prefixer({ prefix: '.' + cls, transform: (p, sel) => (sel === 'body' || sel === 'html' ? p : sel.startsWith(':root') ? sel : p + ' ' + sel) })]).process(css, { from: undefined });
    cssAll.push(r.css);
  }
  const root = doc.children.find((c) => c.name === 'x-dc');
  const body = root.children.filter((c) => c.name !== 'helmet');
  const jsx = body.map((c) => gen(c, [])).join('').replaceAll('/_blob/cf24d774401582c2c4da5be10797880c', '/workmotion-logo.png');
  const script = html.slice(html.indexOf('data-dc-script'));
  const code = script.slice(script.indexOf('>') + 1, script.indexOf('</script>')).trim().replace(/^class Component extends DCLogic/, 'class Logic extends DCLogic');
  const comp = n.replace(/[^\w]/g, '');
  fs.writeFileSync(path.join(OUT, comp + '.jsx'), `/* Generated from ${n}.dc.html by tools/convert.mjs. */\nimport React from 'react';\nimport { DCLogic } from '../runtime.jsx';\n${[...IMPORTS].map((c) => `import ${c} from './${c}.jsx';`).join('\\n')}\n\n${code}\n\nexport default class ${comp} extends Logic {\n  render() {\n    const v = this.renderVals() || {};\n    return (<div className="${cls}">${jsx}</div>);\n  }\n}\n`);
  index.push(comp);
}
fs.writeFileSync(path.join(OUT, 'screens.css'), cssAll.join('\n'));
console.log('converted', index.join(', '));
