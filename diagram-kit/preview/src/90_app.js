/* =====================================================================
   Preview app · tabs, theme, toolbars, detail card
   (Only this file knows about the page. Presets and the engine don't.)
   ===================================================================== */
(function () {
const $ = s => document.querySelector(s);
const esc = DK.esc;

/* ---------- detail card: the same for every diagram ---------- */
function detail(sel, W, D) {
  if (sel.k === 'n') {
    const n = D.N[sel.id]; if (!n) return null;
    const conn = W.edges.filter(e => (e.from === n.id || e.to === n.id) && !e.hidden && (!e.implicit || true));
    const name = id => (D.N[id] && (D.N[id].title || D.N[id].id)) || id;
    return `<div class="k">${esc(n.kindLabel || n.sub || n.kind || '')}</div><h3>${esc(n.title || n.id)}</h3>`
      + (n.where ? `<div class="where">${esc(n.where)}</div>` : '')
      + (n.desc && !n.facts ? `<div class="where">${esc(n.desc)}</div>` : '')
      + (n.facts ? `<ul>${n.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '')
      + (n.src ? `<div class="src">${esc(n.src)}</div>` : '')
      + (conn.length ? `<div class="conn"><b>Connections</b>${conn.map(e => `<button data-act="sel" data-arg="e:${esc(e.id)}">${e.from === n.id ? '→' : '←'} ${esc(name(e.from === n.id ? e.to : e.from))}<em>${esc(e.label || e.kindLabel || '')}</em></button>`).join('')}</div>` : '');
  }
  const e = D.E[sel.id]; if (!e) return null;
  const nm = id => (D.N[id] && (D.N[id].title || id)) || id;
  return `<div class="k">${esc(e.kindLabel || (e.implicit ? 'Implicit connection' : 'Connection'))}</div><h3>${esc(e.label || 'Call')}</h3>`
    + `<div class="where">${esc(nm(e.from))} → ${esc(nm(e.to))}</div>`
    + (e.facts ? `<ul>${e.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '')
    + `<div class="conn"><b>Ends</b><button data-act="sel" data-arg="n:${esc(e.from)}">${esc(nm(e.from))}<em>from</em></button><button data-act="sel" data-arg="n:${esc(e.to)}">${esc(nm(e.to))}<em>to</em></button></div>`;
}

/* ---------- tabs ---------- */
const TABS = DK.TABS = [];
DK.tab = t => TABS.push(t);

let D = null, cur = null;
function show(id) {
  cur = TABS.find(t => t.id === id) || TABS[0];
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === cur.id));
  const host = $('#host');
  host.className = '';
  D = new DK.Diagram(host, { preset: DK.presets[val(cur.preset)], detail: cur.detail || detail, topInset: cur.tools ? 112 : 64, onAction, onSelect: cur.onSelect });
  D.tab = cur;
  rebuild(false);
  renderTools();
  history.replaceState(null, '', '#' + cur.id);
}
const val = v => typeof v === 'function' ? v() : v;
function rebuild(animate, refit) {
  const t0 = performance.now();
  const pr = DK.presets[val(cur.preset)];
  D.o.preset = pr;
  const W = pr.build(cur.spec());
  const ms = performance.now() - t0;
  if (animate) D.host.classList.add('dk-anim');
  D.setWorld(W, { animate });
  if (refit) { D._userMoved = false; requestAnimationFrame(() => D.fit(0)); }
  $('.head h1').textContent = val(cur.title); $('.head p').textContent = val(cur.sub) || '';
  if (animate) setTimeout(() => D.host.classList.remove('dk-anim'), 420);
  const issues = DK.qa(W), q = $('.qa');
  q.textContent = issues.length ? `${issues.length} layout issues` : `Layout checks pass · ${W.nodes.length} nodes · ${W.edges.length} lines · ${Math.round(ms)} ms`;
  q.classList.toggle('bad', !!issues.length); q.title = issues.join('\n') || 'No overlaps, no lines through nodes, no labels on nodes or on each other';
  if (issues.length) console.warn(cur.id, issues);
  window.__W = W;
}
function renderTools() {
  const el = $('.tools');
  const html = cur.tools ? cur.tools(D) : '';
  el.hidden = !html; el.innerHTML = html;
  const lg = $('.legend'), st = $('.story');
  const story = cur.story ? cur.story(D) : '';
  st.hidden = !story; st.innerHTML = story;
  lg.hidden = !!story || !cur.legend; lg.innerHTML = cur.legend ? cur.legend() : '';
}
function onAction(act, arg, d) {
  if (act === 'sel') { const [k, ...r] = arg.split(':'); d.select(k, r.join(':'), { keep: true }); return; }
  if (cur.action) cur.action(act, arg, d, { rebuild, renderTools });
  renderTools();
}
DK.app = { rebuild: (a, r) => rebuild(a, r), tools: () => renderTools(), get D() { return D; } };

document.addEventListener('DOMContentLoaded', () => {
  $('.tabs').innerHTML = TABS.map(t => `<button data-tab="${t.id}">${esc(t.label)}</button>`).join('');
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.tab); });
  $('.tools').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) onAction(b.dataset.act, b.dataset.arg, D); });
  $('.story').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) onAction(b.dataset.act, b.dataset.arg, D); });
  $('#theme').addEventListener('click', () => { document.body.classList.toggle('light'); $('#theme span').textContent = document.body.classList.contains('light') ? 'Dark' : 'Light'; });
  if (/light/.test(location.search)) { document.body.classList.add('light'); $('#theme span').textContent = 'Dark'; }
  const V = window.DK_VIEW;                                       // test hook: fixed camera / theme / state for screenshots
  if (V && V.light) document.body.classList.add('light');
  show((V && V.tab) || (location.hash || '').slice(1) || TABS[0].id);
  if (V) setTimeout(() => {
    if (V.act) V.act.forEach(a => onAction(a[0], a[1], D));
    if (V.sel) { const [k, ...r] = V.sel.split(':'); D.select(k, r.join(':'), { keep: true }); }
    if (V.hov) { const [k, ...r] = V.hov.split(':'); D.hov = { k, id: r.join(':') }; D.paint(); }
    if (V.k) { const r = D.cv.getBoundingClientRect(); D._userMoved = true; D.to(V.k, r.width / 2 - V.cx * V.k, r.height / 2 - V.cy * V.k, 0); }
  }, 250);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && D && D.sel) D.clear(); });
});
})();
