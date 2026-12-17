/* Minimal DOM for tests: HTML/SVG parser, selectors, classList, dataset, events. Not a browser. */
const VOID = new Set(['input', 'br', 'img', 'meta', 'link', 'hr']);

class ClassList { constructor(el) { this.el = el; }
  get set() { return new Set((this.el.attrs.class || '').split(/\s+/).filter(Boolean)); }
  w(s) { this.el.attrs.class = [...s].join(' '); }
  add(...c) { const s = this.set; c.forEach(x => s.add(x)); this.w(s); } remove(...c) { const s = this.set; c.forEach(x => s.delete(x)); this.w(s); }
  toggle(c, f) { const s = this.set; const on = f === undefined ? !s.has(c) : !!f; on ? s.add(c) : s.delete(c); this.w(s); return on; }
  contains(c) { return this.set.has(c); } }
export class El {
  constructor(tag) { this.tagName = (tag || '').toUpperCase(); this.attrs = {}; this.children = []; this.parentNode = null; this.text = ''; this.L = {}; this.style = { setProperty() {} }; this.classList = new ClassList(this); }
  get dataset() { const el = this; return new Proxy({}, { get: (_, k) => el.attrs['data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())] }); }
  get id() { return this.attrs.id || ''; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get hidden() { return 'hidden' in this.attrs; } set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
  getAttribute(k) { return this.attrs[k] ?? null; } setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; }
  removeEventListener(t, f) { this.L[t] = (this.L[t] || []).filter(x => x !== f); }
  appendChild(c) { if (c.parentNode) c.remove(); c.parentNode = this; this.children.push(c); return c; }
  remove() { if (this.parentNode) { const p = this.parentNode; p.children = p.children.filter(x => x !== this); this.parentNode = null; } }
  contains(x) { for (; x; x = x.parentNode) if (x === this) return true; return false; }
  set innerHTML(s) { this.children.forEach(c => c.parentNode = null); this.children = []; parse(String(s), this); }
  get innerHTML() { return this.children.map(ser).join(''); }
  set textContent(s) { this.children = []; const t = new El('#text'); t.text = String(s); this.appendChild(t); }
  get textContent() { return this.tagName === '#TEXT' ? this.text : this.children.map(c => c.textContent).join(''); }
  insertAdjacentHTML(pos, s) { const tmp = new El('div'); tmp.innerHTML = s; const kids = tmp.children.slice();
    if (pos === 'beforeend') kids.forEach(k => this.appendChild(k)); else if (pos === 'afterend' && this.parentNode) { const p = this.parentNode, i = p.children.indexOf(this); kids.forEach((k, j) => { k.parentNode = p; p.children.splice(i + 1 + j, 0, k); }); } }
  querySelectorAll(sel) { const out = []; const sels = sel.split(',').map(s => s.trim()); const walk = n => { for (const c of n.children) { if (c.tagName !== '#TEXT' && sels.some(s => matchSel(c, s))) out.push(c); walk(c); } }; walk(this); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { const ss = sel.split(',').map(t => t.trim()); for (let x = this; x && x.tagName; x = x.parentNode) if (x.tagName !== '#TEXT' && ss.some(t => matchSel(x, t))) return x; return null; }
  addEventListener(t, f) { (this.L[t] = this.L[t] || []).push(f); }
  dispatch(t, ev = {}) { ev.target = ev.target || this; ev.preventDefault = () => {}; ev.stopPropagation = () => { ev._stop = true; };
    for (let x = ev.target; x; x = x.parentNode) { (x.L[t] || []).forEach(f => f(ev)); if (ev._stop) break; } }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 800, right: 1280, bottom: 800, x: 0, y: 0 }; }
  getClientRects() { return [1]; }
  getContext() { return { font: '', measureText: s => ({ width: String(s).length * 6.6 }) }; }
  setPointerCapture() {} focus() {}
}
function ser(n) { if (n.tagName === '#TEXT') return n.text; const t = n.tagName.toLowerCase(); const a = Object.entries(n.attrs).map(([k, v]) => ` ${k}="${v}"`).join(''); return `<${t}${a}>${n.children.map(ser).join('')}</${t}>`; }
export function parse(s, root) {
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:@.-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/g;
  let cur = root, m;
  while ((m = re.exec(s))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined) { const t = new El('#text'); t.text = m[5]; cur.appendChild(t); continue; }
    if (m[1]) { const t = m[2].toUpperCase(); let x = cur; while (x && x !== root && x.tagName !== t) x = x.parentNode; if (x && x !== root) cur = x.parentNode; continue; }
    const el = new El(m[2]);
    m[3].replace(/([\w:@.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g, (_, k, v1, v2) => { el.attrs[k] = (v1 ?? v2 ?? '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); });
    cur.appendChild(el);
    if (!m[4] && !VOID.has(m[2].toLowerCase())) cur = el;
  }
}
function matchCompound(el, c) {
  const m = c.match(/^([a-zA-Z][a-zA-Z0-9]*|\*)?/); const tag = m[1] || '';
  if (tag && tag !== '*' && el.tagName !== tag.toUpperCase()) return false;
  for (const k of c.match(/\.[\w-]+/g) || []) if (!el.classList.contains(k.slice(1))) return false;
  for (const k of c.match(/#[\w-]+/g) || []) if (el.id !== k.slice(1)) return false;
  for (const k of c.match(/\[[^\]]+\]/g) || []) { const [a, v] = k.slice(1, -1).split('='); if (!(a in el.attrs)) return false; if (v && el.attrs[a] !== v.replace(/"/g, '')) return false; }
  return true;
}
function matchSel(el, sel) {
  const parts = sel.trim().split(/\s+/);
  if (!matchCompound(el, parts[parts.length - 1])) return false;
  let x = el.parentNode;
  for (let i = parts.length - 2; i >= 0; i--) { while (x && x.tagName && !matchCompound(x, parts[i])) x = x.parentNode; if (!x || !x.tagName) return false; x = x.parentNode; }
  return true;
}



export function installGlobals() {
  const raf = [];
  globalThis.requestAnimationFrame = f => { raf.push(f); return raf.length; };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.performance = globalThis.performance || { now: () => Date.now() };
  return { flush: () => { for (let k = 0; k < 50 && raf.length; k++) raf.splice(0).forEach(f => f(performance.now() + 1e6)); } };
}
