# -*- coding: utf-8 -*-
"""Codona V2 · ready for development.
Writes:
  ../../Codona_V2_Dev.html             the review guide: tabs Codona V2 and V2 · Empty cards, each with the guide (slides in from the left,
                                       pink numbers, click to jump), newest handoff day on top
  ../../CODONA_V2_HANDOFF.md           15 Dec 2026 spec (the first 29 items + colour tables)
  ../../CODONA_V2_HANDOFF_16_DEC.md    16 Dec 2026 spec (settings pages, sandboxes, shell updates, empty state, not in this handoff)
  ../../CODONA_V2_HANDOFF_17_DEC.md    17 Dec 2026 spec (settings nav bar, workloads, Integrate AWS, repositories sidebar, scrollbars)
Run after build_v2.py:   cd source && python3 build_v2.py && python3 dev/build_dev.py
To build from the last commit instead of the working tree:  DEV_SRC=<folder with git-show copies of the two HTML files> python3 dev/build_dev.py
Items live in dev/entries.py (15 Dec) and dev/entries_16dec.py (16 Dec). Add a new day as a new entries_<day>.py and import it below.
"""
import json, pathlib, sys, datetime
here = pathlib.Path(__file__).parent
root = here.parent.parent
sys.path.insert(0, str(here))
from entries import E
import entries_16dec  # noqa: F401  (appends to E)
import entries_17dec  # noqa: F401  (appends to E)

TABS = [('v2', 'Codona V2', 'Codona_V2.html'), ('es', 'V2 · Empty cards', 'Codona_V2_Empty_Cards.html')]
DAYS = sorted({e['date'] for e in E}, key=lambda d: datetime.datetime.strptime(d, '%d %b %Y'), reverse=True)
OUTG = 'Not in this handoff'

def ordered(tab):
    """display order: newest day first, groups in source order, 'Not in this handoff' last; numbers only for in-scope items"""
    rows = []
    for d in DAYS:
        for e in E:
            if e['tab'] == tab and e['date'] == d and e['scope'] == 'in':
                rows.append(e)
    rows += [e for e in E if e['tab'] == tab and e['scope'] == 'out']
    n = 0
    out = []
    for e in rows:
        x = dict(e)
        if e['scope'] == 'in':
            n += 1; x['n'] = n
        else:
            x['n'] = None
        out.append(x)
    return out

LISTS = {t[0]: ordered(t[0]) for t in TABS}
NUM = {t: {x['id']: x['n'] for x in L} for t, L in LISTS.items()}
KEYS = ('id', 'n', 'date', 'group', 'title', 'where', 'before', 'now', 'specs', 'tech', 'go', 'target', 'anchor', 'status', 'replaces', 'scope')

inner = (here / 'dev_inner.html').read_text(encoding='utf-8')
import os
SRC = pathlib.Path(os.environ['DEV_SRC']) if os.environ.get('DEV_SRC') else root   # DEV_SRC = folder with committed copies, so half-done work in the tree is not shipped
def frame_doc(fname):
    doc = (SRC / fname).read_text(encoding='utf-8')
    assert 'id="dgInner"' not in doc
    doc = doc.replace('<head>', '<head><script>try{localStorage.setItem("wnGuide2","off")}catch(e){}</script>', 1)
    i = doc.rfind('</body>'); assert i > 0
    return doc[:i] + inner + doc[i:]

SHELL = r'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Codona V2 · ready for development</title>
<style>
:root{--w:400px;--bar:44px;--bg:#131417;--card:#1A1B1F;--line:#2B2D33;--tx:#F5F5F5;--tx2:#B4B6BC;--tx3:#92959D;--pink:#FF4FC4;--raised:#202226;--ease:cubic-bezier(.25,.8,.25,1)}
html.lt{--bg:#FFFFFF;--card:#F7F7F7;--line:#E3E3E3;--tx:#141414;--tx2:#52525B;--tx3:#71717A;--raised:#F4F4F4}
*{box-sizing:border-box}html,body{height:100%;margin:0;background:#000;overflow:hidden;font:400 13px/20px Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.bar{position:fixed;inset:0 0 auto 0;height:var(--bar);display:flex;align-items:stretch;gap:16px;padding:0 16px;background:#131417;border-bottom:1px solid #2B2D33;z-index:7;color:#F5F5F5}
.brand{display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;white-space:nowrap}
.brand small{color:#92959D;font-weight:500;font-size:12px}
.tabs{display:flex;align-items:stretch;gap:2px}
.tab{all:unset;cursor:pointer;position:relative;display:flex;align-items:center;padding:0 12px;color:#92959D;font-weight:500;font-size:13px;white-space:nowrap}
.tab:hover{color:#F5F5F5}.tab[aria-selected=true]{color:#F5F5F5}
.tab[aria-selected=true]::after{content:"";position:absolute;left:8px;right:8px;bottom:-1px;height:2px;border-radius:2px;background:#F5F5F5}
.tab:focus-visible{outline:2px solid var(--pink);outline-offset:-6px;border-radius:6px}
.tab .c{margin-left:6px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#24262A;color:#B4B6BC;font-size:11px;line-height:18px;text-align:center}
.bar .sp{flex:1}
.gb{all:unset;cursor:pointer;align-self:center;display:flex;align-items:center;gap:8px;height:28px;padding:0 12px 0 4px;border-radius:999px;background:#202226;font-size:12px;font-weight:600}
.gb:hover{background:#2B2D33}
.gb .n{height:20px;min-width:20px;line-height:20px}
.frames{position:fixed;top:var(--bar);left:0;right:0;bottom:0;transition:left .34s var(--ease)}
html.open .frames{left:var(--w)}
.frames iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.frames iframe[hidden]{display:none}
#dg{position:fixed;top:var(--bar);left:0;bottom:0;width:var(--w);display:flex;flex-direction:column;background:var(--bg);color:var(--tx);border-right:1px solid var(--line);transform:translateX(-100%);transition:transform .34s var(--ease);z-index:5}
html.open #dg{transform:none}
@media (prefers-reduced-motion:reduce){.frames,#dg{transition:none}}
.hd{flex:none;padding:14px 16px 12px;border-bottom:1px solid var(--line)}
.hd .t{display:flex;align-items:center;gap:8px}
.hd h1{flex:1;margin:0;font-size:15px;line-height:22px;font-weight:600}
.hd .sub{margin:4px 0 0;color:var(--tx2);font-size:12px;line-height:18px}
.x{all:unset;cursor:pointer;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:var(--tx2)}.x:hover{background:var(--raised);color:var(--tx)}
.ctl{display:flex;gap:8px;margin-top:12px}
.seg{display:flex;padding:2px;gap:2px;border-radius:999px;background:var(--raised)}
.seg button{all:unset;cursor:pointer;padding:4px 12px;border-radius:999px;color:var(--tx2);font-weight:500}
.seg button.on{background:var(--tx);color:var(--bg);font-weight:600}
.q{flex:1;display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:999px;background:var(--raised);color:var(--tx3)}
.q input{all:unset;flex:1;min-width:0;color:var(--tx);font-size:13px}
.ls{flex:1;min-height:0;overflow:auto;padding:4px 8px 24px;scrollbar-width:thin}
.dh{position:sticky;top:-4px;z-index:1;display:flex;align-items:center;gap:8px;margin:8px -8px 0;padding:12px 16px 8px;background:var(--bg);font-weight:600;font-size:14px;line-height:20px}
.dh .tg{padding:0 8px;height:20px;border-radius:10px;background:var(--pink);color:#fff;font-size:11px;line-height:20px;font-weight:700}
.dh .ct{color:var(--tx3);font-weight:500;font-size:12px}
.dh.out .tg{background:var(--raised);color:var(--tx2)}
.gh{padding:12px 8px 4px;color:var(--tx3);font-size:12px;line-height:18px;font-weight:600}
.it{border-radius:12px;margin:2px 0}
.it>button{all:unset;cursor:pointer;display:flex;gap:10px;width:100%;box-sizing:border-box;padding:8px;border-radius:12px}
.it>button:hover{background:var(--raised)}
.it.on{background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}
.it.on>button:hover{background:transparent}
.n{flex:none;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--pink);color:#fff;font-size:11px;line-height:22px;font-weight:700;text-align:center}
.n.no{background:transparent;color:var(--pink);box-shadow:inset 0 0 0 1.5px var(--pink)}
.n.off{background:transparent;color:var(--tx3);box-shadow:inset 0 0 0 1.5px var(--line)}
.it.out .tt b{color:var(--tx2)}
.tt{min-width:0}.tt b{display:block;font-weight:600;font-size:13px;line-height:20px}.tt small{display:block;color:var(--tx3);font-size:12px;line-height:18px}
.st{display:inline-block;margin-top:4px;padding:0 8px;height:20px;border-radius:10px;background:rgba(255,204,77,.16);color:#FFE299;font-size:11px;line-height:20px;font-weight:600}
html.lt .st{color:#4A3500}
.st.ok{background:rgba(52,199,89,.16);color:#B3EFBD}html.lt .st.ok{color:#00400B}
.det{display:none;padding:0 12px 12px 40px}
.it.on .det{display:block}
.det h4{margin:12px 0 4px;color:var(--tx3);font-size:12px;line-height:18px;font-weight:600}
.det p{margin:0;color:var(--tx2)}
.det ul{margin:0;padding-left:16px;color:var(--tx2)}.det li{margin:2px 0}
.det code{font-size:12px;color:var(--tx)}
.det .rp{all:unset;cursor:pointer;color:var(--tx);text-decoration:underline;text-underline-offset:2px}
.det .go{all:unset;cursor:pointer;margin-top:12px;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;background:var(--tx);color:var(--bg);font-weight:600;font-size:12px}
.ft{flex:none;padding:10px 16px;border-top:1px solid var(--line);color:var(--tx3);font-size:12px;line-height:18px}
</style></head><body>
<header class="bar">
  <div class="brand">Syntroper <small>· ready for development</small></div>
  <nav class="tabs" role="tablist" aria-label="Screens">__TABS__</nav>
  <span class="sp"></span>
  <button class="gb" id="open" type="button" aria-label="Show or hide the review guide"><span class="n" id="openN">0</span>Review guide</button>
</header>
<aside id="dg" aria-label="Review guide" aria-hidden="true">
  <div class="hd">
    <div class="t"><h1 id="dgT">Review guide</h1><button class="x" id="close" aria-label="Close review guide" title="Close">✕</button></div>
    <p class="sub" id="dgSub"></p>
    <div class="ctl"><div class="seg" role="group" aria-label="Theme"><button data-th="dark" class="on">Dark</button><button data-th="light">Light</button></div>
      <label class="q"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" placeholder="Filter" aria-label="Filter the list"></label></div>
  </div>
  <div class="ls" id="ls" role="list"></div>
  <div class="ft">Built __DATE__ from the prototype as it is now. Values are the source of truth; the prototype's own code is reference only. Specs: CODONA_V2_HANDOFF_17_DEC.md (17 Dec), CODONA_V2_HANDOFF_16_DEC.md (16 Dec) and CODONA_V2_HANDOFF.md (15 Dec).</div>
</aside>
<div class="frames">__FRAMES__</div>
__DOCS__
<script>
const LISTS=__LISTS__, NAMES=__NAMES__;
const H=document.documentElement, LS=document.getElementById('ls');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
let tab=null, act=null, q='';
const F=t=>document.getElementById('f-'+(t||tab));
const L=()=>LISTS[tab];
function draw(){ const list=L(); let h='', day=null, grp=null;
  const match=x=>!q||(x.title+' '+x.where+' '+x.now+' '+x.specs.join(' ')+' '+x.tech.join(' ')+' '+(x.status||'')).toLowerCase().includes(q);
  list.forEach(x=>{ if(!match(x)) return; const out=x.scope==='out', dk=out?'out':x.date;
    if(dk!==day){ day=dk; grp=null; const c=list.filter(y=>(y.scope==='out'?'out':y.date)===dk).length;
      h+=out?`<div class="dh out"><span class="tg">Not in this handoff</span><span class="ct">${c} items · nothing to build</span></div>`
             :`<div class="dh"><span class="tg">${esc(x.date)}</span><span class="ct">${c} items${dk===list[0].date?' · latest':''}</span></div>`; }
    if(!out&&x.group!==grp){ grp=x.group; h+=`<div class="gh">${esc(grp)}</div>`; }
    const num=out?`<span class="n off" title="Not in this handoff">–</span>`:`<span class="n ${x.target?'':'no'}" title="${x.target?'Marked on the design':'Applies everywhere (no single spot)'}">${x.n}</span>`;
    const st=x.status?`<span class="st ${/final$/i.test(x.status)&&!/not final/i.test(x.status)?'ok':''}">${esc(x.status)}</span>`:'';
    const rp=x.replaces?L().find(y=>y.id===x.replaces):null;
    h+=`<div class="it ${act===x.id?'on':''} ${out?'out':''}" role="listitem" id="it-${x.id}"><button type="button" data-id="${x.id}" aria-expanded="${act===x.id}">${num}<span class="tt"><b>${esc(x.title)}</b><small>${esc(x.where)}</small>${st}</span></button>
      <div class="det">${rp?`<h4>Updates</h4><p><button type="button" class="rp" data-id="${rp.id}">${rp.n}. ${esc(rp.title)}</button> (${esc(rp.date)})</p>`:''}
      ${out||!x.before||x.before==='—'?'':`<h4>Before</h4><p>${fmt(x.before)}</p>`}<h4>${out?'Why':'Now'}</h4><p>${fmt(x.now)}</p>
      ${x.specs.length?`<h4>Design values</h4><ul>${x.specs.map(s=>`<li>${fmt(s)}</li>`).join('')}</ul>`:''}
      ${x.tech.length?`<h4>How the prototype does it</h4><ul>${x.tech.map(s=>`<li>${fmt(s)}</li>`).join('')}</ul>`:''}
      ${out?'':`<button type="button" class="go" data-go="${x.id}">Show me again</button>`}</div></div>`; });
  LS.innerHTML=h; }
const app=t=>{ try{ return F(t).contentWindow.DG||null; }catch(e){ return null; } };
window.DGP={
  toggle(){ setOpen(!H.classList.contains('open')); },
  async pick(id,fromMark){ const x=L().find(y=>y.id===id); act=(act===id&&!fromMark)?null:id; draw(); const D=app(); if(!D) return;
    if(act&&x&&x.scope!=='out'){ const r=document.getElementById('it-'+id); if(r) r.scrollIntoView({block:'nearest',behavior:'smooth'}); await D.go(id); syncTheme(); } else D.setActive(null); }
};
function head(){ const list=L(), n=list.filter(x=>x.scope!=='out').length;
  document.getElementById('dgT').textContent=NAMES[tab]+' · ready for development';
  document.getElementById('dgSub').textContent=n+' things to build, newest day on top. Pink numbers mark them on the design; click a row or a number to jump there.';
  document.getElementById('openN').textContent=n; }
function setOpen(o){ H.classList.toggle('open',o); try{ if(tab) history.replaceState(null,'','#'+tab+(o?'&guide':'')); }catch(e){} document.getElementById('dg').setAttribute('aria-hidden',String(!o)); const D=app(); if(D) D.show(o); if(o) syncTheme(); }
function syncTheme(){ const D=app(); const lt=!!(D&&D.isLight()); H.classList.toggle('lt',lt); document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',(b.dataset.th==='light')===lt)); }
function hook(t){ const f=F(t); let n=0; const k=setInterval(()=>{ const D=app(t); if(D||++n>150){ clearInterval(k); if(D){ D.setList(LISTS[t]); D.show(t===tab&&H.classList.contains('open')); if(t===tab) syncTheme();
  try{ f.contentWindow.document.addEventListener('click',()=>setTimeout(syncTheme,300),true); }catch(e){} } } },100); }
function show(t){ if(!LISTS[t]) t='v2'; const prev=tab; if(prev&&prev!==t){ const D=app(prev); if(D) D.show(false); }
  tab=t; act=null; document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===t)));
  document.querySelectorAll('.frames iframe').forEach(f=>f.hidden=f.id!=='f-'+t);
  const f=F(t); if(!f.dataset.on){ f.dataset.on='1'; f.addEventListener('load',()=>hook(t)); f.srcdoc=JSON.parse(document.getElementById('doc-'+t).textContent); }
  else { const D=app(t); if(D) D.show(H.classList.contains('open')); syncTheme(); }
  head(); draw(); try{ history.replaceState(null,'','#'+t+(H.classList.contains('open')?'&guide':'')); }catch(e){} }
document.addEventListener('click',async e=>{ const tb=e.target.closest('.tab'); if(tb){ show(tb.dataset.tab); return; }
  const rp=e.target.closest('.rp'); if(rp){ DGP.pick(rp.dataset.id,true); return; }
  const r=e.target.closest('.it>button'); if(r){ DGP.pick(r.dataset.id); return; }
  const g=e.target.closest('[data-go]'); if(g){ act=g.dataset.go; const D=app(); if(D){ await D.go(act); syncTheme(); } return; }
  const t=e.target.closest('[data-th]'); if(t){ const D=app(); if(D){ await D.theme(t.dataset.th); syncTheme(); } return; }
  if(e.target.closest('#open')) setOpen(!H.classList.contains('open')); if(e.target.closest('#close')) setOpen(false); });
document.getElementById('q').addEventListener('input',e=>{ q=e.target.value.trim().toLowerCase(); draw(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'&&H.classList.contains('open')&&document.activeElement&&document.activeElement.id==='q'){ setOpen(false); } });
const hs=location.hash.replace('#',''), wantGuide=/[?&#]guide/.test(location.href);
if(wantGuide) setOpen(true);
show(/(^|&)es(&|$)/.test(hs)?'es':'v2');
</script>
</body></html>'''

date = datetime.date.today().strftime('%d %b %Y')
tabs_html = ''.join(f'<button class="tab" role="tab" type="button" data-tab="{t}" aria-selected="false">{nm}<span class="c">{sum(1 for x in LISTS[t] if x["scope"]=="in")}</span></button>' for t, nm, _ in TABS)
frames_html = ''.join(f'<iframe id="f-{t}" title="{nm}" hidden></iframe>' for t, nm, _ in TABS)
docs_html = ''.join(f'<script id="doc-{t}" type="application/json">{json.dumps(frame_doc(fn)).replace("<", chr(92)+"u003c")}</script>' for t, _, fn in TABS)
lists_json = json.dumps({t: [{k: x.get(k) for k in KEYS} for x in L] for t, L in LISTS.items()}, ensure_ascii=False).replace('</', '<\\/')
out = (SHELL.replace('__TABS__', tabs_html).replace('__FRAMES__', frames_html).replace('__LISTS__', lists_json)
       .replace('__NAMES__', json.dumps({t: nm for t, nm, _ in TABS}, ensure_ascii=False)).replace('__DATE__', date)
       .replace('__DOCS__', docs_html))
(root / 'Codona_V2_Dev.html').write_text(out, encoding='utf-8')
print('Codona_V2_Dev.html written,', len(out.encode()) // 1024, 'KB;', {t: sum(1 for x in L if x['scope'] == 'in') for t, L in LISTS.items()}, 'items to build')

# ---------------------------------------------------------------- the specs
def item(w, x, t):
    w(f'### {NUM[t][x["id"]]}. {x["title"]}')
    w('')
    if x.get('status'): w(f'> **Status:** {x["status"]}'); w('')
    w(f'**Where:** {x["where"]}')
    w('')
    if x.get('replaces'):
        r = next(y for y in E if y['id'] == x['replaces'])
        w(f'**Updates:** {NUM[t][r["id"]]}. {r["title"]} ({r["date"]})'); w('')
    if x.get('before') and x['before'] != '—': w(f'**Before:** {x["before"]}'); w('')
    w(f'**Now:** {x["now"]}')
    w('')
    if x['specs']:
        w('**Design values**'); w('')
        for s in x['specs']: w(f'- {s}')
        w('')
    if x['tech']:
        w('**How the prototype does it**'); w('')
        for s in x['tech']: w(f'- {s}')
        w('')

def groups_of(items):
    g = []
    for x in items:
        if x['group'] not in g: g.append(x['group'])
    return g

def anchor(s):
    return ''.join(c for c in s.lower().replace(' ', '-') if c.isalnum() or c == '-')

# ---------- 15 Dec (unchanged content, numbers follow the guide)
D15 = '15 Dec 2026'
md = []; w = md.append
items15 = [x for x in E if x['date'] == D15]
G15 = groups_of(items15)
w('# Codona V2 — handoff for development · 15 Dec 2026')
w('')
w(f'_Generated {date} from the prototype (`source/dev/entries.py`). The review guide in `Codona_V2_Dev.html` (Codona V2 tab, section "15 Dec 2026") shows the same {len(items15)} items on the design. Numbers follow the guide, where newer days sit on top. The next day\'s items are in `CODONA_V2_HANDOFF_16_DEC.md`._')
w('')
w('## How to read this')
w('')
w('- **Open the design:** the `development` branch deploy (Vercel). Pick a tab at the top (Codona V2 or V2 · Empty cards), then click **Review guide** (top right, or the pencil icon in the left rail). The guide slides in from the left and pushes the design right; pink numbers mark every item; click a row or a number to jump to it. Dark / Light switch at the top of the guide.')
w('- **Scope of this day:** the Codona V2 workspace screen (layout, navigation, breadcrumbs, business system card, levels, canvas, chat, colours, controls).')
w('- **Values are the source of truth.** The "How the prototype does it" notes explain the behaviour and name the prototype\'s classes so you can inspect them; the prototype code is layered patches and is not meant to be copied.')
w('- **Figma:** Syntroper – Product (`YGKYJ8jHUnh406BI9JKMJ8`). Business system card: nodes `25615:710341` (no levels) and `25615:710360` (with levels). Variables: collection Mapped `9701:85093` (Dark `9701:1`, Light `11002:0`), primitives `color/gray`.')
w('')
w('## Contents')
w('')
for gi, g in enumerate(G15, 1): w(f'{gi}. [{g}](#{anchor(g)})')
w(f'{len(G15)+1}. [Colour tables](#colour-tables)')
w(f'{len(G15)+2}. [Motion](#motion)')
w(f'{len(G15)+3}. [Data model note](#data-model-note)')
w('')
for g in G15:
    w(f'## {g}'); w('')
    for x in [y for y in items15 if y['group'] == g]: item(w, x, 'v2')
def colour_tables(w):
    w('## Colour tables')
    w('')
    w('### Dark mode — prototype before → now')
    w('')
    w('| Role | Before (navy, purple accent) | Now (Black Graphite) | Figma token |')
    w('|---|---|---|---|')
    for r in [('App frame + business system rail', '#060B15', '#131417', 'color/gray/950'),
              ('Canvas + breadcrumb strip', '#060B15', '#000000', 'color/gray/975 · bg/canvas'),
              ('Floating cards, menus, dock', '#131620', '#131417', 'color/gray/950 · bg/panel'),
              ('Inputs / raised (search bars use canvas #000)', '#1D212D', '#202226', 'color/gray/900'),
              ('Selected row / hover', 'rgba(98,78,213,.16) purple', '#24262A', 'color/gray/850'),
              ('Navigation hover', '#1D212D', '#202226', 'color/gray/900'),
              ('Border', '#1C202C', '#2B2D33', 'color/gray/800'),
              ('Strong border', '#2F3341', '#41444C', 'color/gray/650'),
              ('Text primary', '#FFFFFF', '#F5F5F5', 'color/gray/50'),
              ('Text secondary', '#A3A7B5', '#B4B6BC', 'color/gray/300'),
              ('Text tertiary', '#778196', '#92959D', 'color/gray/400'),
              ('Accent / primary action', '#624ED5 (hover #8673F2)', '#FFFFFF (hover #E4E4E7, pressed #B4B6BC)', 'bg/primary-action'),
              ('Text on primary action', '#FFFFFF', '#000000', 'text/on-primary-action'),
              ('Levels bar / active segment', '—', '#202226 / #34373E', 'gray/900 / gray/700'),
              ('Pinned chip', '—', '#2B2D33', 'color/gray/800'),
              ('Canvas dots', 'white 10%, 2px every 18px', 'white 16%, 2px every 32px (looping)', 'raw'),
              ('Card shadow', '8px 8px 16px rgba(0,0,0,.64)', '0 8px 20px rgba(0,0,0,.33)', '—')]:
        w('| ' + ' | '.join(r) + ' |')
    w('')
    w('### Light mode — before → now')
    w('')
    w('| Role | Before (Mapped Light, purple accent) | Now | Note |')
    w('|---|---|---|---|')
    for r in [('App frame + business system rail', '#F5F5F5', '#FFFFFF', ''),
              ('Canvas + breadcrumb strip', '#F5F5F5', '#EEEEEE', 'search bars use the canvas colour'),
              ('Floating cards, menus', '#FFFFFF', '#FFFFFF', 'new layered shadow, no border'),
              ('Inputs / raised', '#F5F5F5', '#F4F4F4', ''),
              ('Selected row', 'rgba(98,78,213,.16) purple', '#F4F4F4 (lists) · rgba(0,0,0,.06) (navigation)', ''),
              ('Navigation hover', '#F5F5F5', 'rgba(0,0,0,.04)', ''),
              ('Border', '#E4E7F0', '#E3E3E3', ''),
              ('Strong border', '#C1BDDA', '#E3E3E3 / card stroke #F9F9F9', ''),
              ('Text primary', '#131620', '#141414', 'Figma text/primary Light'),
              ('Text secondary', '#3A3D46', '#52525B', ''),
              ('Text tertiary', '#60636B', '#71717A', ''),
              ('Accent / primary action', '#624ED5', '#141414 (hover #1C1C1C, pressed #393939)', 'color/gray-light/950'),
              ('Text on primary action', '#FFFFFF', '#FFFFFF', ''),
              ('Levels bar / active segment', '—', '#EEEEEE / #FFFFFF + card shadow', ''),
              ('Pinned chip', '—', '#FFFFFF + 0 1px 3px rgba(0,0,0,.08)', ''),
              ('Active business system ring', 'purple', '#141414', ''),
              ('Canvas dots', 'black 12%', 'black 16%, 2px every 32px (looping)', ''),
              ('Card shadow', '3px 3px 0 rgba(20,24,33,.08), 0 2px 10px rgba(20,24,33,.06)', 'inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104)', ''),
              ('Menu / popover shadow', 'same as cards', 'inset 0 0 0 1px #F9F9F9, 0 3px 8px -2px rgba(37,37,37,.072), 0 22px 45px -12px rgba(37,37,37,.159)', '')]:
        w('| ' + ' | '.join(r) + ' |')
    w('')
    w('### Figma primitives — `color/gray` (used by Dark)')
    w('')
    w('The gray ramp was changed in place to Black Graphite on 15 Dec. Light mode was frozen first: its old values were copied to `color/gray-light/*` and every Light alias repointed there, so Light did not move.')
    w('')
    w('| Step | Previous value (now `color/gray-light`) | Now `color/gray` |')
    w('|---|---|---|')
    for s, old, new in [('0', '#FFFFFF', '#FFFFFF'), ('50', '#F5F5F5', '#F5F5F5'), ('100', '#E4E7F0', '#E4E4E7'), ('300', '#B5B5B5', '#B4B6BC'),
                        ('400', '—', '#92959D'), ('500', '#60636B', '#686B73'), ('600', '—', '#50535B'), ('650', '#3A3D46', '#41444C'),
                        ('700', '#393939', '#34373E'), ('800', '#1C1C1C', '#2B2D33'), ('850', '#292929', '#24262A'), ('900', '—', '#202226'),
                        ('950', '#141414', '#131417'), ('975', '#000000', '#000000')]:
        w(f'| {s} | {old} | {new} |')
    w('')
    w('"—" = no frozen copy was needed because Light mode does not use that step.')
    w('')
    w('### New Figma tokens')
    w('')
    w('| Token | Dark | Light |')
    w('|---|---|---|')
    w('| bg/primary-action | gray/0 #FFFFFF | #141414 |')
    w('| bg/primary-action-hover | gray/100 #E4E4E7 | #1C1C1C |')
    w('| bg/primary-action-pressed | gray/300 #B4B6BC | #393939 |')
    w('| text/on-primary-action | gray/975 #000000 | #FFFFFF |')
    w('| bg/input | = bg/canvas (#000000) | = bg/raised (#FFFFFF) |')
    w('')
    w('### CSS tokens used by the prototype (copy these names if useful)')
    w('')
    w('```css')
    w('/* dark */')
    w('--v2-frame:#131417; --v2-canvas:#000000; --v2-float:#131417; --v2-input:#202226; --v2-pick:#24262A; --v2-hover:#24262A;')
    w('--v2-border:#2B2D33; --v2-border-strong:#41444C; --v2-text:#F5F5F5; --v2-text-2:#B4B6BC; --v2-text-3:#92959D;')
    w('--v2-on:#FFFFFF; --v2-on-hover:#E4E4E7; --v2-on-ink:#000000; --v2-nav-h:#202226; --v2-nav-on:#24262A;')
    w('--v2-dot:rgba(255,255,255,.16); --v2-dot-size:1px; --v2-dot-gap:32px; --v2-shadow:0 8px 20px rgba(0,0,0,.33);')
    w('/* light */')
    w('--v2-frame:#FFFFFF; --v2-canvas:#EEEEEE; --v2-float:#FFFFFF; --v2-input:#F4F4F4; --v2-pick:#F4F4F4; --v2-hover:#F4F4F4;')
    w('--v2-border:#E3E3E3; --v2-text:#141414; --v2-text-2:#52525B; --v2-text-3:#71717A; --v2-nav-h:rgba(0,0,0,.04); --v2-nav-on:rgba(0,0,0,.06);')
    w('--v2-dot:rgba(0,0,0,.16);')
    w('/* geometry */')
    w('--v2-rail-w:68px; --v2-gap:12px; --v2-radius:24px; --v2-crumb-h:50px; --v2-dur:340ms; --v2-ease:cubic-bezier(.25,.8,.25,1);')
    w('```')
    w('')
    w('## Motion')
    w('')
    w('| What | Duration | Easing | Notes |')
    w('|---|---|---|---|')
    w('| Rail collapse / expand, canvas inset + radius | 340ms | cubic-bezier(.25,.8,.25,1) | one animated number (open 1 → 0) drives all edges |')
    w('| Levels bar appear / disappear | 320ms | cubic-bezier(.22,1,.36,1) | height 0↔36, margin-top 0↔8, opacity |')
    w('| Comments arrow turn | 220ms | cubic-bezier(.22,1,.36,1) | 0° ↔ 180° |')
    w('| Comments menu in / out | 200ms / 150ms | cubic-bezier(.22,1,.36,1) / ease-in | opacity + 6px + scale .98 |')
    w('| Breadcrumb layer menu in | 160ms | cubic-bezier(.22,1,.36,1) | opacity + 4px + scale .98 |')
    w('| Account pill in (rail collapsed) | 260ms | --v2-ease | opacity + 4px |')
    w('| Chat bar → card → side panel | — | — | clip-path animation; size never animates |')
    w('| Dot grid | per frame | — | follows the zoom transform; no timer |')
    w('')
    w('All motion is off when `prefers-reduced-motion: reduce`.')
    w('')
    w('## Data model note')
    w('')
    w('- **Organization = business system.** One record. Members, teams and roles hang off it. There is no organization that contains several business systems any more; the rail lists the business systems the user belongs to.')
    w('- Sync state per business system: last sync date, and the number of new commits since then (drives the green / yellow sync chip).')
    w('- Levels L0–L4 belong to a use case (L0 = the Galaxy view of it; L1–L4 = implementation levels).')
    w('')
colour_tables(w)
(root / 'CODONA_V2_HANDOFF.md').write_text('\n'.join(md), encoding='utf-8')
print('CODONA_V2_HANDOFF.md written,', len(md), 'lines')

# ---------- 16 Dec
D16 = '16 Dec 2026'
md = []; w = md.append
w('# Codona V2 — handoff for development · 16 Dec 2026')
w('')
w(f'_Generated {date} from the prototype (`source/dev/entries_16dec.py`). These items sit at the top of the review guide in `Codona_V2_Dev.html`, under "16 Dec 2026", in two tabs: **Codona V2** and **V2 · Empty cards**. The 15 Dec items are in `CODONA_V2_HANDOFF.md`._')
w('')
w('## How to read this')
w('')
w('- **Open the design:** the `development` branch deploy (Vercel). Pick a tab at the top (Codona V2 or V2 · Empty cards), then click **Review guide** (top right). Newest day on top; pink numbers mark each item on the design; click a row or a number and the prototype goes to that state for you (it opens the page, the dialog, or runs the GitHub flow). Dark / Light switch at the top of the guide.')
w('- **What to build from today:** organization settings (menu, page body, Members, Billing, Activity, Sources, Add a source), the Sandboxes page, small shell updates, and the empty state: the three setup cards, the full GitHub flow up to and including the first sync, the setup cards top right after GitHub is connected, and the walkthrough frame.')
w('- **Status chips:** "Final" = build as shown. "Close to final" = build it; the missing screens are named. "UI only · flow not final" = build the card and button, treat any dialog behind it as a placeholder. "Films will change" = build the frame, not the films.')
w('- **Not in this handoff:** listed at the end of this file and at the bottom of each tab in the guide.')
w('- **Values were read from the built prototype** (headless Chromium, 1440×900, dark) on 16 Dec. Light values are given where they differ and were designed; anything not listed follows the 15 Dec colour tables.')
w('')
w('## Contents')
w('')
ci = 0
for t, nm, _ in TABS:
    its = [x for x in LISTS[t] if x['date'] == D16 and x['scope'] == 'in']
    ci += 1; w(f'{ci}. **{nm}**')
    for g in groups_of(its): w(f'   - [{g}](#{anchor(nm + " " + g)})')
ci += 1; w(f'{ci}. [Not in this handoff](#not-in-this-handoff)')
ci += 1; w(f'{ci}. [Motion added today](#motion-added-today)')
w('')
for t, nm, _ in TABS:
    its = [x for x in LISTS[t] if x['date'] == D16 and x['scope'] == 'in']
    for g in groups_of(its):
        w(f'## {nm} · {g}'); w('')
        for x in [y for y in its if y['group'] == g]: item(w, x, t)
w('## Not in this handoff')
w('')
w('Nothing to build for these yet. They are in the prototype for review only.')
w('')
w('| Item | Why |')
w('|---|---|')
for x in [y for y in LISTS['v2'] if y['scope'] == 'out']: w(f'| {x["title"]} | {x["now"]} |')
w('')
w('## Motion added today')
w('')
w('| What | Duration | Easing | Notes |')
w('|---|---|---|---|')
w('| Business system ring in (rail) | 340ms | cubic-bezier(.22,1,.36,1) | ring is a ::after; old ring out 260ms ease |')
w('| Setup card hover | — | — | card one step lighter; icon tile lifts 6px; Azure follows AWS after 0.3s |')
w('| Setup cards top right fold | — | — | height animates, chevron turns |')
w('| First sync | ≈17s in the prototype | — | ring fills 0→100%; steps check off; real product = real progress |')
w('')
w('All motion is off when `prefers-reduced-motion: reduce`.')
w('')
(root / 'CODONA_V2_HANDOFF_16_DEC.md').write_text('\n'.join(md), encoding='utf-8')
print('CODONA_V2_HANDOFF_16_DEC.md written,', len(md), 'lines')

# ---------- 17 Dec
D17 = '17 Dec 2026'
md = []; w = md.append
w('# Codona V2 — handoff for development · 17 Dec 2026')
w('')
w(f'_Generated {date} from the prototype (`source/dev/entries_17dec.py`). These items sit at the top of the review guide in `Codona_V2_Dev.html`, under "17 Dec 2026". The 16 Dec items are in `CODONA_V2_HANDOFF_16_DEC.md`, the 15 Dec items in `CODONA_V2_HANDOFF.md`._')
w('')
w('## How to read this')
w('')
w('- **Open the design:** the `development` branch deploy (Vercel). Pick a tab at the top (Codona V2 or V2 · Empty cards), then click **Review guide** (top right). The 17 Dec items are on top; click a row or a pink number and the prototype goes to that state for you (opens the settings menu, the workload tab, or walks the AWS flow to that step).')
w('- **What to build from today, and only this:** (1) the active bar that moves between links in the organization settings and My account menus, (2) the workload screens (frame, panel and every tab, Share, Deploy), (3) the Integrate AWS flow from the empty state, (4) the repositories list sidebar (the list only, not the repository page), (5) the scrollbar style.')
w('- **Not in today\'s handoff,** even though it is in the prototype build: everything else changed on 17 Dec (Free plan, plan cards, Sources detail and disconnect, Activity, My profile, Themes, Teams, popups, status icons, Edge cases, Galaxy lenses). The "Not in this handoff" list in the 16 Dec file still applies.')
w('- **Values were read from the built prototype** (headless Chromium, 1440×900, dark) on 17 Dec. Light values are given where they were designed.')
w('- **AWS diagram:** the workload diagram is also available as a package, `@syntroper/diagram-kit` 0.1.0 (handed over separately as a zip with its own README).')
w('')
w('## Contents')
w('')
ci = 0
for t, nm, _ in TABS:
    its = [x for x in LISTS[t] if x['date'] == D17 and x['scope'] == 'in']
    if not its: continue
    ci += 1; w(f'{ci}. **{nm}**')
    for g in groups_of(its): w(f'   - [{g}](#{anchor(nm + " " + g)})')
w('')
for t, nm, _ in TABS:
    its = [x for x in LISTS[t] if x['date'] == D17 and x['scope'] == 'in']
    for g in groups_of(its):
        w(f'## {nm} · {g}'); w('')
        for x in [y for y in its if y['group'] == g]: item(w, x, t)
w('## Motion added today')
w('')
w('| What | Duration | Easing | Notes |')
w('|---|---|---|---|')
w('| Settings menu active bar | ≈250ms for a 3-row move | two springs: leading end k 640 / c 40, trailing end k 330 / c 27 | bar stretches on the way, small overshoot; fades in 160ms the first time |')
w('| Integrate AWS dialog in | 300ms | cubic-bezier(.22,1,.36,1) | opacity + 8px + scale .98; overlay fades 200ms |')
w('| Integrate AWS step change | 280ms | cubic-bezier(.22,1,.36,1) | body slides in 12px from the right |')
w('| Integrate AWS progress bar | 450ms | cubic-bezier(.65,0,.35,1) | width = step / 7 |')
w('')
w('All motion is off when `prefers-reduced-motion: reduce`.')
w('')
(root / 'CODONA_V2_HANDOFF_17_DEC.md').write_text('\n'.join(md), encoding='utf-8')
print('CODONA_V2_HANDOFF_17_DEC.md written,', len(md), 'lines')
