"""Build Codona_Galaxy_V7_Guide.html: the V7 Lenses study plus the guide overlay (FB218, 18 Dec 2026, Hamza).

Reads the V7 page out of the already-built Codona_Galaxy_Explorer.html (tab 7) and adds source/galaxy_v7_guide.js
after the engine. It never writes the Explorer, galaxy_v7.js or build_galaxy_explorer.py, so it can't clash with
work on those. Re-run after the Explorer is rebuilt to pick up engine changes:
    cd source && python3 build_galaxy_v7_guide.py
"""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent
ex = (root / 'Codona_Galaxy_Explorer.html').read_text(encoding='utf-8')
tabs, _ = json.JSONDecoder().raw_decode(ex[ex.index('[', ex.index('const TABS=')):])
pages, _ = json.JSONDecoder().raw_decode(ex[ex.index('[', ex.index('const PAGES=')):])
i = [t['id'] for t in tabs].index('v7')
page = pages[i]
assert 'Galaxy V7 engine' in page, 'tab v7 is not the V7 engine'

guide = (here / 'galaxy_v7_guide.js').read_text(encoding='utf-8')
assert '</script' not in guide.lower()
j = page.rstrip().rindex('</html>')
page = page[:j] + '<script id="gx7guide">' + guide + '</script>' + page[j:]

def js(o):
    return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')

shell = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Syntroper · Galaxy V7 Lenses · Guide</title>
<style>
*{{box-sizing:border-box}}
html,body{{margin:0;height:100%;background:#0b0b0c;color:#f2f2f3;font:13px Inter,"SF Pro Text",system-ui,"Segoe UI",sans-serif;overflow:hidden}}
header{{height:56px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 20px;box-shadow:inset 0 -1px #ffffff10}}
.brand{{font-weight:500;color:#8b8b91;white-space:nowrap}}.brand em{{font-style:normal;color:#f2f2f3}}
.tabs{{display:flex;gap:2px;background:#141414;border-radius:999px;padding:3px}}
.tabs a,.tabs span{{font-size:12.5px;color:#8b8b91;height:32px;padding:0 14px;border-radius:999px;display:flex;align-items:center;gap:8px;white-space:nowrap;text-decoration:none}}
.tabs a:hover{{color:#fff}}.tabs span{{background:#f2f2f3;color:#141414}}.tabs b{{font-weight:500;color:#56565c}}
.hint{{color:#56565c;font-size:12px;white-space:nowrap}}
iframe{{border:0;width:100%;height:calc(100dvh - 56px);display:block;background:#0b0b0c}}
@media(max-width:980px){{.brand,.hint{{display:none}}header{{justify-content:center}}}}
</style></head><body>
<header><div class="brand">Syntroper / <em>Galaxy studies</em></div>
<div class="tabs"><a href="Codona_Galaxy_Explorer.html#v7"><b>V7</b>Lenses</a><span><b>V7</b>Lenses · Guide</span></div>
<div class="hint">Why it looks like this · change the selection colour live</div></header>
<iframe title="Galaxy V7 Lenses with guide" id="f"></iframe>
<script>const PAGE={js(page)};document.getElementById('f').srcdoc=PAGE</script>
</body></html>
'''
(root / 'Codona_Galaxy_V7_Guide.html').write_text(shell, encoding='utf-8')
print('wrote Codona_Galaxy_V7_Guide.html', len(shell), 'bytes')
