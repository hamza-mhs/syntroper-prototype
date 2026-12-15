# -*- coding: utf-8 -*-
"""Codona V2 · ready for development.
Writes:
  ../../Codona_V2_Dev.html      Codona V2 alone + the developer review guide (slides in from the left, pink numbers, click to jump)
  ../../CODONA_V2_HANDOFF.md    the same content as a spec, plus colour tables
Run after build_v2.py:   cd source && python3 build_v2.py && python3 dev/build_dev.py
"""
import json, pathlib, sys, datetime
here = pathlib.Path(__file__).parent
root = here.parent.parent
sys.path.insert(0, str(here))
from entries import E

GROUPS = []
for e in E:
    if e['group'] not in GROUPS: GROUPS.append(e['group'])

# ---------------------------------------------------------------- the prototype inside the frame
doc = (root / 'Codona_V2.html').read_text(encoding='utf-8')
inner = (here / 'dev_inner.html').read_text(encoding='utf-8')
assert 'id="dgInner"' not in doc
doc = doc.replace('<head>', '<head><script>try{localStorage.setItem("wnGuide2","off")}catch(e){}</script>', 1)
i = doc.rfind('</body>'); assert i > 0
doc = doc[:i] + inner + doc[i:]

LIST = [{k: e.get(k) for k in ('id', 'group', 'title', 'where', 'before', 'now', 'specs', 'tech', 'go', 'target', 'anchor')} for e in E]

SHELL = r'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Codona V2 · ready for development</title>
<style>
:root{--w:400px;--bg:#131417;--card:#1A1B1F;--line:#2B2D33;--tx:#F5F5F5;--tx2:#B4B6BC;--tx3:#92959D;--pink:#FF4FC4;--raised:#202226;--ease:cubic-bezier(.25,.8,.25,1)}
html.lt{--bg:#FFFFFF;--card:#F7F7F7;--line:#E3E3E3;--tx:#141414;--tx2:#52525B;--tx3:#71717A;--raised:#F4F4F4}
*{box-sizing:border-box}html,body{height:100%;margin:0;background:#000;overflow:hidden;font:400 13px/20px Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
#app{position:fixed;top:0;left:0;width:100%;height:100%;border:0;background:#000;transition:left .34s var(--ease),width .34s var(--ease)}
html.open #app{left:var(--w);width:calc(100% - var(--w))}
#dg{position:fixed;top:0;left:0;bottom:0;width:var(--w);display:flex;flex-direction:column;background:var(--bg);color:var(--tx);border-right:1px solid var(--line);transform:translateX(-100%);transition:transform .34s var(--ease);z-index:5}
html.open #dg{transform:none}
@media (prefers-reduced-motion:reduce){#app,#dg{transition:none}}
.hd{flex:none;padding:16px 16px 12px;border-bottom:1px solid var(--line)}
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
.gh{padding:16px 8px 6px;color:var(--tx3);font-size:11px;line-height:16px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.it{border-radius:12px;margin:2px 0}
.it>button{all:unset;cursor:pointer;display:flex;gap:10px;width:100%;box-sizing:border-box;padding:8px;border-radius:12px}
.it>button:hover{background:var(--raised)}
.it.on{background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}
.it.on>button:hover{background:transparent}
.n{flex:none;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--pink);color:#fff;font-size:11px;line-height:22px;font-weight:700;text-align:center}
.n.no{background:transparent;color:var(--pink);box-shadow:inset 0 0 0 1.5px var(--pink)}
.tt{min-width:0}.tt b{display:block;font-weight:600;font-size:13px;line-height:20px}.tt small{display:block;color:var(--tx3);font-size:12px;line-height:18px}
.det{display:none;padding:0 12px 12px 40px}
.it.on .det{display:block}
.det h4{margin:12px 0 4px;color:var(--tx3);font-size:11px;line-height:16px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.det p{margin:0;color:var(--tx2)}
.det ul{margin:0;padding-left:16px;color:var(--tx2)}.det li{margin:2px 0}
.det code,.det .mono{font:12px/18px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;color:var(--tx)}
.det .go{all:unset;cursor:pointer;margin-top:12px;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;background:var(--tx);color:var(--bg);font-weight:600;font-size:12px}
.ft{flex:none;padding:10px 16px;border-top:1px solid var(--line);color:var(--tx3);font-size:12px;line-height:18px}
#open{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:8px;height:32px;padding:0 12px 0 6px;border:0;border-radius:999px;background:#131417;color:#F5F5F5;font-family:inherit;font-size:12px;line-height:1;font-weight:600;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.33),0 0 0 1px rgba(255,79,196,.5)}
#open .n{height:20px;min-width:20px;line-height:20px}
html.open #open{display:none}
</style></head><body>
<aside id="dg" aria-label="Review guide" aria-hidden="true">
  <div class="hd">
    <div class="t"><h1>Codona V2 · ready for development</h1><button class="x" id="close" aria-label="Close review guide" title="Close">✕</button></div>
    <p class="sub">__N__ things to build. Pink numbers mark them on the design; click a row or a number to jump there. Full spec: CODONA_V2_HANDOFF.md.</p>
    <div class="ctl"><div class="seg" role="group" aria-label="Theme"><button data-th="dark" class="on">Dark</button><button data-th="light">Light</button></div>
      <label class="q"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" placeholder="Filter" aria-label="Filter the list"></label></div>
  </div>
  <div class="ls" id="ls" role="list"></div>
  <div class="ft">Built __DATE__ from the prototype as it is now. Values are the source of truth; the prototype's own code is reference only.</div>
</aside>
<button id="open" type="button" aria-label="Open review guide"><span class="n">__N__</span>Review guide</button>
<iframe id="app" title="Codona V2"></iframe>
<script id="dgdoc" type="application/json">__DOC__</script>
<script>
const L=__LIST__;
const H=document.documentElement, F=document.getElementById('app'), LS=document.getElementById('ls');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
let act=null, q='';
function draw(){ const groups=[...new Set(L.map(x=>x.group))]; let h='';
  groups.forEach(g=>{ const rows=L.map((x,i)=>({x,i})).filter(o=>o.x.group===g&&(!q||(o.x.title+' '+o.x.where+' '+o.x.now+' '+o.x.specs.join(' ')+' '+o.x.tech.join(' ')).toLowerCase().includes(q)));
    if(!rows.length) return; h+=`<div class="gh">${esc(g)}</div>`;
    rows.forEach(({x,i})=>{ h+=`<div class="it ${act===x.id?'on':''}" role="listitem" id="it-${x.id}"><button type="button" data-id="${x.id}" aria-expanded="${act===x.id}"><span class="n ${x.target?'':'no'}" title="${x.target?'Marked on the design':'Applies everywhere (no single spot)'}">${i+1}</span><span class="tt"><b>${esc(x.title)}</b><small>${esc(x.where)}</small></span></button>
      <div class="det"><h4>Before</h4><p>${fmt(x.before)}</p><h4>Now</h4><p>${fmt(x.now)}</p>
      <h4>Design values</h4><ul>${x.specs.map(s=>`<li>${fmt(s)}</li>`).join('')}</ul>
      <h4>How the prototype does it</h4><ul class="mono">${x.tech.map(s=>`<li>${fmt(s)}</li>`).join('')}</ul>
      <button type="button" class="go" data-go="${x.id}">Show me again</button></div></div>`; }); });
  LS.innerHTML=h; }
const app=()=>{ try{ return F.contentWindow.DG||null; }catch(e){ return null; } };
window.DGP={
  toggle(){ setOpen(!H.classList.contains('open')); },
  async pick(id,fromMark){ act=(act===id&&!fromMark)?null:id; draw(); const D=app(); if(!D) return;
    if(act){ const r=document.getElementById('it-'+id); if(r) r.scrollIntoView({block:'nearest',behavior:'smooth'}); await D.go(id); syncTheme(); } else D.setActive(null); }
};
function setOpen(o){ H.classList.toggle('open',o); document.getElementById('dg').setAttribute('aria-hidden',String(!o)); const D=app(); if(D) D.show(o); if(o) syncTheme(); }
function syncTheme(){ const D=app(); const lt=!!(D&&D.isLight()); H.classList.toggle('lt',lt); document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',(b.dataset.th==='light')===lt)); }
document.addEventListener('click',async e=>{ const r=e.target.closest('.it>button'); if(r){ DGP.pick(r.dataset.id); return; }
  const g=e.target.closest('[data-go]'); if(g){ act=g.dataset.go; const D=app(); if(D){ await D.go(act); syncTheme(); } return; }
  const t=e.target.closest('[data-th]'); if(t){ const D=app(); if(D){ await D.theme(t.dataset.th); syncTheme(); } return; }
  if(e.target.closest('#open')) setOpen(true); if(e.target.closest('#close')) setOpen(false); });
document.getElementById('q').addEventListener('input',e=>{ q=e.target.value.trim().toLowerCase(); draw(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'&&H.classList.contains('open')&&document.activeElement&&document.activeElement.id==='q'){ setOpen(false); } });
F.addEventListener('load',()=>{ let n=0; const t=setInterval(()=>{ const D=app(); if(D||++n>100){ clearInterval(t); if(D){ D.setList(L); D.show(H.classList.contains('open')); syncTheme();
  try{ F.contentWindow.document.addEventListener('click',()=>setTimeout(syncTheme,300),true); }catch(e){} } } },100); });
F.srcdoc=JSON.parse(document.getElementById('dgdoc').textContent);
draw();
if(/[?&#]guide/.test(location.href)) setOpen(true);
</script>
</body></html>'''

date = datetime.date.today().strftime('%d %b %Y')
docjson = json.dumps(doc).replace('<', '\\u003c')
out = (SHELL.replace('__DOC__', docjson).replace('__LIST__', json.dumps(LIST, ensure_ascii=False).replace('</', '<\\/'))
       .replace('__N__', str(len(LIST))).replace('__DATE__', date))
(root / 'Codona_V2_Dev.html').write_text(out, encoding='utf-8')
print('Codona_V2_Dev.html written,', len(out.encode()) // 1024, 'KB,', len(LIST), 'entries')

# ---------------------------------------------------------------- the spec
md = []
w = md.append
w('# Codona V2 — handoff for development')
w('')
w(f'_Generated {date} from the prototype (`source/dev/entries.py`). The review guide in `Codona_V2_Dev.html` shows the same {len(E)} items on the design._')
w('')
w('## How to read this')
w('')
w('- **Open the design:** the `development` branch deploy (Vercel) opens Codona V2 only. Click **Review guide** (bottom centre, or the pencil icon in the left rail). The guide slides in from the left and pushes the design right; pink numbers mark every item; click a row or a number to jump to it. Dark / Light switch at the top of the guide.')
w('- **Scope:** only the Codona V2 workspace screen (layout, navigation, breadcrumbs, business system card, levels, canvas, chat, colours, controls). Onboarding, empty states and other tabs are out of scope for this handoff.')
w('- **Values are the source of truth.** The "How the prototype does it" notes explain the behaviour and name the prototype\'s classes so you can inspect them; the prototype code is layered patches and is not meant to be copied.')
w('- **Figma:** Syntroper – Product (`YGKYJ8jHUnh406BI9JKMJ8`). Business system card: nodes `25615:710341` (no levels) and `25615:710360` (with levels). Variables: collection Mapped `9701:85093` (Dark `9701:1`, Light `11002:0`), primitives `color/gray`.')
w('')
w('## Contents')
w('')
for gi, g in enumerate(GROUPS, 1):
    w(f'{gi}. [{g}](#{g.lower().replace(" ", "-")})')
w(f'{len(GROUPS)+1}. [Colour tables](#colour-tables)')
w(f'{len(GROUPS)+2}. [Motion](#motion)')
w(f'{len(GROUPS)+3}. [Data model note](#data-model-note)')
w('')
for g in GROUPS:
    w(f'## {g}')
    w('')
    for e in [x for x in E if x['group'] == g]:
        n = E.index(e) + 1
        w(f'### {n}. {e["title"]}')
        w('')
        w(f'**Where:** {e["where"]}')
        w('')
        w(f'**Before:** {e["before"]}')
        w('')
        w(f'**Now:** {e["now"]}')
        w('')
        w('**Design values**')
        w('')
        for s in e['specs']: w(f'- {s}')
        w('')
        w('**How the prototype does it**')
        w('')
        for s in e['tech']: w(f'- {s}')
        w('')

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
(root / 'CODONA_V2_HANDOFF.md').write_text('\n'.join(md), encoding='utf-8')
print('CODONA_V2_HANDOFF.md written,', len(md), 'lines')
