"""Build Codona_Galaxy_Explorer.html: every galaxy study in one file, one tab each.

  V1 Rings, V2 Orbits  <- Codona_Galaxy_Radial.html (run build_galaxy_radial.py first)
  V3 Classic, V4 Dense, V5 Slim  <- source/ref_Galaxy-Explorer_V3-V5.html (team's Galaxy Explorer, unchanged)

Each study runs in its own iframe (srcdoc), so no CSS, globals or event handlers can clash.
Every study gets the Codona V2 infinite dot background (source/galaxy_dots.js), locked to its own camera.
Run from source/:  python3 build_galaxy_radial.py && python3 build_galaxy_explorer.py
"""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent
dots = (here / 'galaxy_dots.js').read_text(encoding='utf-8')

# ---- ours: one page, two preset views ----
radial = (root / 'Codona_Galaxy_Radial.html').read_text(encoding='utf-8')
assert 'window.GX_DOTS' in radial, 'rebuild Codona_Galaxy_Radial.html first'
def ours(view):
    return radial.replace('<body>', f"<body><script>window.GX_EMBED=1;window.GX_VIEW='{view}'</script>", 1)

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
    return page.rstrip()[:-len('</html>')] + inter + hook + '</html>'

TABS = [
    ('v1', 'V1', 'Rings',   'Hover for details · click to pin · Health / Type colours', ours('v1')),
    ('v2', 'V2', 'Orbits',  'Line width is traffic · filled red is failing',             ours('v2')),
    ('v3', 'V3', 'Classic', 'Hover to preview · click to pin',                          theirs(team[0])),
    ('v4', 'V4', 'Dense',   'Hover to preview · click to pin',                          theirs(team[1])),
    ('v5', 'V5', 'Slim',    'Hover to preview · click to pin',                          theirs(team[2])),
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
