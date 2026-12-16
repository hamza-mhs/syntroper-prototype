/* =====================================================================
   Diagram · camera + the five states, the same in every diagram
   ---------------------------------------------------------------------
   States (Syntroper_Interaction_Rules.html, taken from the context
   diagram). Each element is in exactly one state; the stronger wins:

       Selected  ›  Connected  ›  Hover  ›  Dimmed  ›  Rest

   · Hover is one change: only the element under the pointer gets a
     dashed border / line. Neighbours never change on hover.
   · Connections show on click only. Selecting a node connects its edges
     and the nodes at their other ends. Selecting an edge connects the
     two nodes at its ends.
   · When something is selected, everything else dims to 14%. Cards stay
     opaque, so lines never show through them.
   · Lanes, groups, lifelines, legends and the zoom bar never change.
   · One selection at a time. Click it again, click empty canvas or press
     Esc to clear. Focus looks like hover; Enter selects.
   ===================================================================== */
(function () {
/* One pure function decides every element's state (rules above). It takes
   the World, the selection and the hover, and returns "k:id" → classes.
   The page applies it; tests and the static export call it directly. */
DK.states = function (W, sel, hov, o = {}) {
  const E = DK.byId(W.edges), rel = new Set(), vis = new Set(), out = new Map();
  if (sel) {
    if (sel.k === 'n') {
      for (const e of W.edges) if ((e.from === sel.id || e.to === sel.id) && !e.hidden) {
        rel.add('e:' + e.id); rel.add('n:' + (e.from === sel.id ? e.to : e.from)); if (e.implicit) vis.add(e.id);
      }
    } else if (E[sel.id]) { const e = E[sel.id]; rel.add('n:' + e.from); rel.add('n:' + e.to); if (e.implicit) vis.add(e.id); }
    if (W.related) for (const k of W.related(sel) || []) { rel.add(k); if (k.startsWith('e:') && E[k.slice(2)]?.implicit) vis.add(k.slice(2)); }
  }
  const all = W.nodes.map(n => ['n', n.id, n.nodim]).concat(W.edges.map(e => ['e', e.id, false]));
  for (const [k, id, nodim] of all) {
    const key = k + ':' + id, c = [];
    const isSel = !!sel && sel.k === k && sel.id === id;
    const isRel = !isSel && rel.has(key);
    if (isSel) c.push('is-sel');
    if (isRel) c.push('is-rel');
    if (hov && hov.k === k && hov.id === id && !isSel) c.push('is-hov');
    if (sel && !isSel && !isRel && !nodim) c.push('is-dim');
    if (k === 'e' && (isSel || vis.has(id) || (c.includes('is-hov') && o.showImp))) c.push('is-vis');
    out.set(key, c.join(' '));
  }
  return out;
};

DK.Diagram = class {
  constructor(host, opts) {
    this.host = host; this.o = Object.assign({ minZoom: .2, maxZoom: 3, maxFit: 1.1, pad: 40 }, opts || {});
    this.Z = { k: 1, x: 0, y: 0 }; this.sel = null; this.hov = null;
    host.classList.add('dk-host');
    host.innerHTML = `<div class="dk-cv" tabindex="-1"><svg class="dk-svg" xmlns="http://www.w3.org/2000/svg"><g class="dk-world"></g></svg></div>`
      + `<div class="dk-zoom" role="toolbar" aria-label="Zoom"><button data-z="out" aria-label="Zoom out">${svgI('<path d="M3.5 8h9"/>')}</button><span class="pct">100%</span><button data-z="in" aria-label="Zoom in">${svgI('<path d="M8 3.5v9M3.5 8h9"/>')}</button><i></i><button data-z="fit" aria-label="Fit to screen">${svgI('<path d="M2.5 6V3.5a1 1 0 0 1 1-1H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10"/>')}</button></div>`
      + `<aside class="dk-detail" hidden aria-live="polite"></aside>`;
    this.cv = host.querySelector('.dk-cv'); this.svg = host.querySelector('.dk-svg'); this.wg = host.querySelector('.dk-world');
    this.card = host.querySelector('.dk-detail');
    this._bind();
    if (opts.world) this.setWorld(opts.world);
  }

  /* ---------- content ---------- */
  setWorld(W, o = {}) {
    const animate = o.animate && this.W;
    this.W = W;
    this.E = DK.byId(W.edges);
    this.N = DK.byId(W.nodes);
    if (animate) {
      // nodes keep their element, so their CSS transform slides to the new spot; lines fade in once nodes have moved
      const old = new Map([...this.wg.querySelectorAll('.dk-n')].map(el => [el.dataset.id, el]));
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      tmp.innerHTML = DK.render(W, this.o.preset);
      const layer = this.wg.querySelector('.dk-nodes');
      for (const el of tmp.querySelectorAll('.dk-n')) {
        const prev = old.get(el.dataset.id);
        if (prev) { prev.setAttribute('class', el.getAttribute('class')); prev.innerHTML = el.innerHTML; prev.style.transform = el.style.transform; old.delete(el.dataset.id); }
        else layer.appendChild(el);
      }
      old.forEach(el => el.remove());
      for (const k of ['dk-lanes', 'dk-groups', 'dk-under', 'dk-edges', 'dk-chips', 'dk-over']) {
        const cur = this.wg.querySelector('.' + k), nw = tmp.querySelector('.' + k);
        cur.innerHTML = nw.innerHTML;
        if (k === 'dk-edges' || k === 'dk-chips') { cur.classList.remove('dk-fadein'); void cur.getBBox; requestAnimationFrame(() => cur.classList.add('dk-fadein')); }
      }
    } else {
      this.wg.innerHTML = DK.render(W, this.o.preset);
    }
    this.els = [...this.wg.querySelectorAll('[data-id]')];
    this.bounds = DK.worldBounds(W, 0);
    if (this.sel && !(this.sel.k === 'n' ? this.N[this.sel.id] : this.E[this.sel.id])) this.sel = null;
    this.paint(); this._detail();
    if (!animate) requestAnimationFrame(() => this.fit(0));
  }

  /* ---------- states ---------- */
  paint() {
    const st = DK.states(this.W, this.sel, this.hov, { showImp: this.showImp });
    for (const el of this.els) {
      const c = st.get(el.dataset.k + ':' + el.dataset.id) || '';
      for (const s of ['is-sel', 'is-rel', 'is-hov', 'is-dim', 'is-vis']) el.classList.toggle(s, c.includes(s));
    }
    // the hovered / connected / selected line is drawn on top of the others, so a shared trunk shows its state
    const layer = this.wg.querySelector('.dk-edges');
    if (layer) for (const cls of ['is-rel', 'is-hov', 'is-sel']) layer.querySelectorAll('.dk-e.' + cls).forEach(el => layer.appendChild(el));
    this.host.classList.toggle('has-sel', !!this.sel);
  }
  select(k, id, o = {}) {
    if (k && this.sel && this.sel.k === k && this.sel.id === id && !o.keep) this.sel = null;
    else this.sel = k ? { k, id } : null;
    this.paint(); this._detail();
    if (this.o.onSelect) this.o.onSelect(this.sel, this);
  }
  clear() { this.select(null); }
  _detail() {
    const html = this.sel && this.o.detail ? this.o.detail(this.sel, this.W, this) : null;
    this.card.hidden = !html; if (html) this.card.innerHTML = html;
  }

  /* ---------- camera: pan, zoom at the pointer, fit ---------- */
  apply() {
    const Z = this.Z;
    this.wg.setAttribute('transform', `translate(${Z.x.toFixed(2)} ${Z.y.toFixed(2)}) scale(${Z.k.toFixed(4)})`);
    const g = 32 * Z.k; let s = g; while (s < 16) s *= 2; while (s > 64) s /= 2;
    this.cv.style.backgroundSize = `${s}px ${s}px`;
    this.cv.style.backgroundPosition = `${(Z.x % s).toFixed(1)}px ${(Z.y % s).toFixed(1)}px`;
    this.host.querySelector('.pct').textContent = Math.round(Z.k * 100) + '%';
  }
  room() {
    const r = this.cv.getBoundingClientRect(), p = this.o.pad;
    const rightCard = !this.card.hidden ? this.card.getBoundingClientRect().width + 24 : 0;
    const top = this.o.topInset || 0, left = this.o.leftInset || 0;
    return { L: p + left, T: p + top, R: r.width - p - rightCard, B: r.height - p - 56 };
  }
  to(k, x, y, ms) {
    cancelAnimationFrame(this._a);
    if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.assign(this.Z, { k, x, y }); this.apply(); return; }
    const a = Object.assign({}, this.Z), t0 = performance.now(), ease = t => 1 - Math.pow(1 - t, 3);
    const step = n => { const t = Math.min(1, (n - t0) / ms), q = ease(t);
      this.Z.k = a.k + (k - a.k) * q; this.Z.x = a.x + (x - a.x) * q; this.Z.y = a.y + (y - a.y) * q; this.apply();
      if (t < 1) this._a = requestAnimationFrame(step); };
    this._a = requestAnimationFrame(step);
  }
  fit(ms = 260) {
    const R = this.room(), b = this.bounds; if (!b || !b.w) return;
    const k = Math.max(this.o.minZoom, Math.min(this.o.maxFit, (R.R - R.L) / b.w, (R.B - R.T) / b.h));
    this.to(k, R.L + (R.R - R.L - b.w * k) / 2 - b.x * k, R.T + (R.B - R.T - b.h * k) / 2 - b.y * k, ms);
  }
  zoomAt(f, cx, cy, ms) {
    const Z = this.Z, k = Math.max(this.o.minZoom, Math.min(this.o.maxZoom, Z.k * f));
    const wx = (cx - Z.x) / Z.k, wy = (cy - Z.y) / Z.k; this.to(k, cx - wx * k, cy - wy * k, ms);
  }
  _bind() {
    const cv = this.cv;
    const target = el => { const t = el && el.closest && el.closest('[data-id]'); return t && this.wg.contains(t) ? { k: t.dataset.k, id: t.dataset.id } : null; };
    const same = (a, b) => (!a && !b) || (a && b && a.k === b.k && a.id === b.id);
    cv.addEventListener('wheel', e => {
      e.preventDefault(); const r = cv.getBoundingClientRect();
      const wheel = e.deltaMode !== 0 || (Math.abs(e.deltaX) < .5 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50);
      if (e.ctrlKey || e.metaKey || wheel) this.zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX - r.left, e.clientY - r.top, 0);
      else { this.Z.x -= e.deltaX; this.Z.y -= e.deltaY; this.apply(); }
    }, { passive: false });
    let drag = null;
    cv.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('.dk-act')) return; drag = { x: e.clientX, y: e.clientY, zx: this.Z.x, zy: this.Z.y, t: target(e.target), moved: false, id: e.pointerId }; });
    cv.addEventListener('pointermove', e => {
      if (!drag) { const t = target(e.target); if (!same(t, this.hov)) { this.hov = t; this.paint(); } return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) { drag.moved = true; cv.classList.add('drag'); try { cv.setPointerCapture(drag.id); } catch (_) {} }
      this.Z.x = drag.zx + dx; this.Z.y = drag.zy + dy; this.apply();
    });
    cv.addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null; cv.classList.remove('drag'); if (!d.moved) { if (d.t) this.select(d.t.k, d.t.id); else this.clear(); } });
    cv.addEventListener('pointercancel', () => { drag = null; cv.classList.remove('drag'); });
    cv.addEventListener('pointerleave', () => { if (!drag && this.hov) { this.hov = null; this.paint(); } });
    cv.addEventListener('click', e => { const a = e.target.closest('.dk-act'); if (a && this.o.onAction) { e.stopPropagation(); this.o.onAction(a.dataset.act, a.dataset.arg, this); } });
    cv.addEventListener('dblclick', e => { if (target(e.target)) return; const r = cv.getBoundingClientRect(); this.zoomAt(1.6, e.clientX - r.left, e.clientY - r.top, 220); });
    cv.addEventListener('focusin', e => { const t = target(e.target); if (t) { this.hov = t; this.paint(); } });
    cv.addEventListener('focusout', () => { this.hov = null; this.paint(); });
    cv.addEventListener('keydown', e => {
      const t = target(e.target);
      if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.select(t.k, t.id); }
    });
    this.host.addEventListener('keydown', e => { if (e.key === 'Escape' && this.sel) { this.clear(); } });
    this.host.querySelector('.dk-zoom').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const R = this.room();
      if (b.dataset.z === 'fit') this.fit(); else this.zoomAt(b.dataset.z === 'in' ? 1.25 : .8, (R.L + R.R) / 2, (R.T + R.B) / 2, 180);
    });
    this.card.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a && this.o.onAction) this.o.onAction(a.dataset.act, a.dataset.arg, this); });
    new ResizeObserver(() => { if (this.W && !this._userMoved) this.fit(0); }).observe(this.host);
    cv.addEventListener('pointerdown', () => { this._userMoved = true; }, { once: false });
    cv.addEventListener('wheel', () => { this._userMoved = true; }, { passive: true });
  }
};
function svgI(p) { return `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${p}</svg>`; }
})();
