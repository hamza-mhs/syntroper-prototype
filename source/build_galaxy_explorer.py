"""Build Codona_Galaxy_Explorer.html: every galaxy study in one file, one tab each.

  V1 Rings, V2 Orbits  <- Codona_Galaxy_Radial.html (run build_galaxy_radial.py first)
  V3 Classic  <- source/ref_Galaxy-Explorer_V3-V5.html (team's page, plus a legend)
  V4 Dense, V5 Slim, V6 Bundled  <- source/galaxy_v5.js (FB191 engine) inside the team's V5 page shell
  V7 Lenses  <- source/galaxy_v7.js (FB215 engine, Arsalan review #3) inside the same shell
  Test Workloads  <- source/workloads_lab/lab.src.html + samples.json + packages/diagram-kit dist bundle (FB217)

Each study runs in its own iframe (srcdoc), so no CSS, globals or event handlers can clash.
Every study gets the Codona V2 infinite dot background (source/galaxy_dots.js), locked to its own camera,
and the FB186 speed layer (source/galaxy_fast.js).
Run from source/:  python3 build_galaxy_radial.py && python3 build_galaxy_explorer.py
"""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent
dots = (here / 'galaxy_dots.js').read_text(encoding='utf-8')
# FB186 (16 Dec 2026, Hamza): speed layer for every study (compositor pan/zoom + one-opacity hover with an overlay copy)
fast = '<script id="gxfast">' + (here / 'galaxy_fast.js').read_text(encoding='utf-8') + '</script>'
assert '</script' not in fast[len('<script id="gxfast">'):-len('</script>')].lower()

# ---- ours: one page, two preset views ----
radial = (root / 'Codona_Galaxy_Radial.html').read_text(encoding='utf-8')
assert 'window.GX_DOTS' in radial, 'rebuild Codona_Galaxy_Radial.html first'
def ours(view):
    page = radial.replace('<body>', f"<body><script>window.GX_EMBED=1;window.GX_VIEW='{view}'</script>", 1)
    j = page.rfind('</body>'); assert j > 0
    return page[:j] + fast + page[j:]

# ---- team's: pull the three pages out of their wrapper ----
ref = (here / 'ref_Galaxy-Explorer_V3-V5.html').read_text(encoding='utf-8')
i = ref.index('[', ref.index('const pages='))
team, _ = json.JSONDecoder().raw_decode(ref[i:])
assert len(team) == 3
hook = ("<script>" + dots +
        "\nGX_DOTS(function(){var p=document.getElementById('pan'),m=p&&p.getScreenCTM();"
        "return m?{x:m.e,y:m.f,k:m.a}:null});</script>")
# Team pages: Inter only, no mono, no all-caps (16 Dec, Hamza). CSS handles fonts and tracking;
# literal all-caps strings are rewritten to sentence case as the page draws them, keeping real acronyms.
inter = ("<style>*,svg text{font-family:Inter,'SF Pro Text',system-ui,'Segoe UI',sans-serif!important;"
         "letter-spacing:normal!important;text-transform:none!important;font-variant-numeric:tabular-nums}</style>"
         "<script>(function(){var KEEP={API:1,APIS:'APIs',AWS:1,KYC:1,AML:1,FX:1,ID:1,URL:1,SQL:1,HTTP:1,GRPC:'gRPC',S3:1,UI:1,SDK:1,CI:1,CD:1,JWT:1,PII:1};"
         "function fix(t){if(!/[A-Z]{2}/.test(t)||t!==t.toUpperCase()||!/[A-Z]/.test(t))return t;var first=true;"
         "return t.replace(/[A-Z0-9]+/g,function(w){var k=KEEP[w];if(k){first=false;return k===1?w:k}"
         "if(!/[A-Z]/.test(w))return w;var o=first?w[0]+w.slice(1).toLowerCase():w.toLowerCase();first=false;return o})}"
         "function walk(n){if(n.nodeType===3){var v=fix(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}"
         "if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;for(var c=n.firstChild;c;c=c.nextSibling)walk(c)}"
         "function go(){walk(document.body);new MutationObserver(function(m){m.forEach(function(r){r.addedNodes.forEach(walk);"
         "if(r.type==='characterData')walk(r.target)})}).observe(document.body,{childList:true,subtree:true,characterData:true})}"
         "document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})()</script>")
def theirs(page):
    assert page.rstrip().endswith('</html>') and 'id="pan"' in page
    return page.rstrip()[:-len('</html>')] + inter + hook + fast + '</html>'

# ---- FB191: V5 engine rewrite (source/galaxy_v5.js) drives V4, V5 and V6. V3 keeps the team code + a legend. ----
import galaxy_legends as LG
v5page = team[2]
cut = v5page.rindex('<script>')
v5js = (here / 'galaxy_v5.js').read_text(encoding='utf-8')
v7js = (here / 'galaxy_v7.js').read_text(encoding='utf-8')  # FB215: V7 Lenses engine (17 Dec 2026, Arsalan review #3)
def grab(a, b, src=v5page):
    i = src.index(a); return src[i:src.index(b, i + len(a)) + len(b)]
v5js = (v5js.replace('@GROUPS@', grab('const groups=`', '`'))
             .replace('@ROLES@', grab('const roles={', '}'))
             .replace('@DETAILS@', grab('const details={', "receipt could not be queued.']}")))
v7js = (v7js.replace('@GROUPS@', grab('const groups=`', '`'))
             .replace('@ROLES@', grab('const roles={', '}'))
             .replace('@DETAILS@', grab('const details={', "receipt could not be queued.']}")))
# FB220 (18 Dec 2026, Hamza): two tabs on top of the V7 engine, appended as extra scripts in the same page
#   V7 Cards   <- galaxy_v7_cards.js drives V7's own summary()/select() and lays every card format out as a gallery
#   V8 Sidebar <- galaxy_v8.js swaps the floating chrome for Codona V2's frame + left sidebar (nav → list → detail)
def after_v7(name):
    extra = (here / name).read_text(encoding='utf-8'); assert '</script' not in extra.lower()
    return v7js + '\n</script><script>\n' + extra
LEGCSS = ('<style>#howto{background:none;color:#ccc;font-size:12px;padding:5px 0;display:block}#howto:hover{color:#fff}'
  '.lg{display:grid;grid-template-columns:40px 1fr;gap:10px;align-items:start;padding:9px 0;border-top:1px solid #ffffff10}.lg svg{width:40px;height:24px;display:block}'
  '.lg b{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:550;color:#f2f2f3;margin:0 0 3px}.lg p{margin:0;color:#b5b5ba;font-size:11.5px;line-height:1.45}'
  '.tag{font-size:10.5px;font-weight:500;padding:1px 7px;border-radius:9px;background:#2a2a2d;color:#ddd;white-space:nowrap;height:fit-content}.tag.g{background:none;color:#77777d;box-shadow:inset 0 0 0 1px #ffffff1a}'
  '.lgh{font-size:16px;font-weight:600;margin:2px 0 4px}.lgs{color:#8b8b91;font-size:12px;margin:0 0 10px;line-height:1.45}.lgr{color:#8b8b91;font-size:11.5px;line-height:1.5;margin-top:10px;padding-top:10px;border-top:1px solid #ffffff10}'
  '.deg{display:flex;gap:12px;margin-top:12px;font-size:11px;color:#aaa}.deg i{background:#fff;margin-right:5px}'
  '.beta{display:block;margin:8px 0 0;font-size:11.5px;color:#aaa}.beta span{display:flex;justify-content:space-between}.beta b{font-weight:500;color:#ddd}'
  '.beta input{width:100%;padding:0;border:0;height:18px;accent-color:#f2f2f3;background:none;cursor:pointer}</style>')
def engine(legend, flags='', bg=None, src=None):
    page = v5page[:cut]
    page = page.replace('06 LAYERS　 /　 DEMO', '7 layers · demo')
    page = page.replace('<button id="try">Explore Messaging ↗</button>', '<button id="try">Explore Messaging ↗</button><button id="howto">How to read this</button>')
    page = page.replace('</style><svg', '</style>' + LEGCSS + ('<style>body{background:%s}</style>' % bg if bg else '') + '<svg', 1)
    assert 'id="howto"' in page and '7 layers' in page
    return page + '<script>' + flags + '</script><script>' + (src or v5js).replace('@LEGEND@', LG.js('LEGEND', legend)) + '</script></html>'
def v3page():
    p = team[0]; i = p.rindex('</html>')
    add = (LEGCSS + '<script>addEventListener("load",function(){var b=document.createElement("button");b.id="howto";b.textContent="How to read this";'
           'var a=document.querySelector("aside");a.append(b);var pn=document.querySelector("article");'
           'b.onclick=function(){pn.innerHTML=\'<div class="actions"><button id="lgx">Close ×</button></div>\'+LEGEND;document.getElementById("lgx").onclick=function(){pn.innerHTML=""}};b.click()});'
           + LG.js('LEGEND', LG.V3) + '</script>')
    return p[:i] + add + p[i:]

# ---- FB217 (18 Dec 2026, Hamza): Workloads testing tab = test bench for @syntroper/diagram-kit (AWS) ----
# Runs packages/diagram-kit/dist/diagram-kit.iife.js as shipped (unchanged). Samples: node workloads_lab/samples.mjs
def workloads_lab():
    lab = here / 'workloads_lab'
    page = (lab / 'lab.src.html').read_text(encoding='utf-8')
    kit = (root / 'packages' / 'diagram-kit' / 'dist' / 'diagram-kit.iife.js').read_text(encoding='utf-8')
    assert '</script' not in kit.lower()
    samples = (lab / 'samples.json').read_text(encoding='utf-8')
    schema = (root / 'packages' / 'diagram-kit' / 'schema' / 'aws-diagram.schema.json').read_text(encoding='utf-8')
    for k, v in (('/*@KIT@*/', kit), ('@SAMPLES@', samples.replace('</', '<\\/')), ('@SCHEMA@', schema.replace('</', '<\\/'))):
        assert page.count(k) == 1, k
        page = page.replace(k, v)
    return page

TABS = [
    ('v1', 'V1', 'Rings',   'Hover for details · click to pin · three degrees on click', ours('v1')),
    ('v2', 'V2', 'Orbits',  'Line width is traffic · click for three degrees',            ours('v2')),
    ('v3', 'V3', 'Classic', 'The team’s first version, kept for comparison',            theirs(v3page())),
    ('v4', 'V4', 'Dense',   'Same rules as Slim, brighter strokes',                     theirs(engine(LG.V4, 'window.GX_DENSE=1', '#080809'))),
    ('v5', 'V5', 'Slim',    'Personas, channel apps, three degrees on click',           theirs(engine(LG.V5))),
    ('v6', 'V6', 'Bundled', 'V5 with hierarchical edge bundling',                       theirs(engine(LG.V6, 'window.GX_BUNDLE=1'))),
    ('v7', 'V7', 'Lenses',  'Structure / Performance lenses · purple = selected · Shift to peek', theirs(engine(LG.V7, '', None, v7js))),
    ('v7cards', 'V7', 'Cards', 'Every hover card and sidebar panel V7 draws, both lenses, with where each appears', theirs(engine(LG.V7, 'window.GX_EMBED_NOLEGEND=1', None, after_v7('galaxy_v7_cards.js')))),
    ('v8', 'V8', 'Sidebar', 'V7 inside the Codona V2 frame · left sidebar nav → list → detail · no floating cards', theirs(engine(LG.V7, 'window.GX_EMBED_NOLEGEND=1', '#000', after_v7('galaxy_v8.js')))),
    ('workloads', 'Test', 'Workloads', 'AWS diagram kit test bench · samples, your own JSON, errors on the canvas', workloads_lab()),
]

def js(o):  # JSON that is safe inside <script>
    return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')

buttons = ''.join(f'<button role="tab" data-id="{t[0]}" aria-selected="false"><b>{t[1]}</b>{t[2]}</button>' for t in TABS)
shell = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Syntroper · Galaxy studies</title>
<style>
*{{box-sizing:border-box}}
html,body{{margin:0;height:100%;background:#0b0b0c;color:#f2f2f3;font:13px Inter,"SF Pro Text",system-ui,"Segoe UI",sans-serif;overflow:hidden}}
header{{height:56px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 20px;box-shadow:inset 0 -1px #ffffff10}}
header .brand{{font:500 13px Inter,system-ui,sans-serif;color:#8b8b91;white-space:nowrap}}
header .brand em{{font-style:normal;color:#f2f2f3}}
[role=tablist]{{display:flex;gap:2px;background:#141414;border-radius:999px;padding:3px}}
[role=tab]{{font:inherit;font-size:12.5px;border:0;color:#8b8b91;background:none;height:32px;padding:0 14px;border-radius:999px;cursor:pointer;display:flex;align-items:center;gap:8px;white-space:nowrap}}
[role=tab] b{{font-weight:500;color:#56565c}}
[role=tab]:hover{{color:#fff}}
[role=tab][aria-selected=true]{{background:#f2f2f3;color:#141414}}
[role=tab][aria-selected=true] b{{color:#56565c}}
[role=tab]:focus-visible{{outline:2px solid #f2f2f3;outline-offset:2px}}
#hint{{color:#56565c;font:12px Inter,system-ui,sans-serif;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}}
iframe{{border:0;width:100%;height:calc(100dvh - 56px);display:block;background:#0b0b0c}}
iframe[hidden]{{display:none}}
@media(max-width:980px){{header{{justify-content:center;padding:0 8px}}.brand,#hint{{display:none}}[role=tab]{{padding:0 10px}}}}
</style></head>
<body>
<header><div class="brand">Syntroper / <em>Galaxy studies</em></div><div role="tablist" aria-label="Galaxy versions">{buttons}</div><div id="hint"></div></header>
<script>
/* Each study is a complete page. They load lazily into their own iframe the first time their tab opens. */
const TABS={js([{'id': t[0], 'hint': t[3]} for t in TABS])};
const PAGES={js([t[4] for t in TABS])};
const btns=[...document.querySelectorAll('[role=tab]')], frames=[];
function open(i,push){{
  if(!frames[i]){{const f=document.createElement('iframe'); f.title=btns[i].textContent; f.srcdoc=PAGES[i]; document.body.append(f); frames[i]=f}}
  btns.forEach((b,j)=>{{b.setAttribute('aria-selected',i===j); b.tabIndex=i===j?0:-1; if(frames[j])frames[j].hidden=i!==j}});
  document.getElementById('hint').textContent=TABS[i].hint;
  if(push!==false) history.replaceState(null,'','#'+TABS[i].id);
  try{{frames[i].contentWindow.dispatchEvent(new Event('resize'))}}catch(e){{}}
}}
btns.forEach((b,i)=>{{b.onclick=()=>open(i);
  b.onkeydown=e=>{{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){{const j=(i+(e.key==='ArrowRight'?1:btns.length-1))%btns.length; btns[j].focus(); open(j)}}}}}});
const start=Math.max(0,TABS.findIndex(t=>'#'+t.id===location.hash));
open(start,false);
</script>
</body></html>
'''
(root / 'Codona_Galaxy_Explorer.html').write_text(shell, encoding='utf-8')
print('wrote Codona_Galaxy_Explorer.html', len(shell), 'bytes,', len(TABS), 'tabs')

# FB226 (18 Dec 2026, Hamza): the Codona V2 canvas Galaxy = V8's diagram without any chrome (galaxy_g8embed.js), transparent,
# loaded in an iframe by fb226.patch.html. Written here so it always matches the V8 tab; build_fb226.py packs it.
g8page = theirs(engine(LG.V7, 'window.GX_EMBED_NOLEGEND=1', 'transparent', after_v7('galaxy_g8embed.js')))
(here / 'fb226_galaxy.page.html').write_text(g8page, encoding='utf-8')
print('wrote source/fb226_galaxy.page.html', len(g8page), 'bytes')
