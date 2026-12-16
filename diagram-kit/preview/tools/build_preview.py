"""Bundle the diagram kit preview into one self-contained HTML file.

    python3 tools/build_preview.py            -> ../../Syntroper_Diagram_Kit_Preview.html

Everything is inlined (engine, presets, theme, and only the AWS icons the
samples use), so the file works offline and in the Claude preview panel.
"""
import json, os, re, glob

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src')
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
ICONS = os.path.join(HERE, '..', '..', 'assets', 'aws_icons.json')
OUT = os.path.join(ROOT, 'Syntroper_Diagram_Kit_Preview.html')

js_files = sorted(glob.glob(os.path.join(SRC, '*.js')))
js = '\n'.join(open(f, encoding='utf-8').read() for f in js_files)
css = open(os.path.join(SRC, 'page.css'), encoding='utf-8').read()

reg = json.load(open(ICONS))
used = sorted(set(re.findall(r"\bicon: '([a-z0-9-]+)'", js)) - {'cloud','flag','globe','lock'})
missing = [u for u in used if u not in reg]
subset = {k: reg[k] for k in used if k in reg}
icons = 'DK.AWS = ' + json.dumps(subset, separators=(',', ':')) + ';'
# icons must exist before presets draw, but after DK is defined: insert after the core file
core_end = js.find("if (typeof module !== 'undefined') module.exports = DK;")
js = js[:core_end] + icons + '\n' + js[core_end:]

html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Syntroper Diagram Kit · preview</title>
<style>{css}</style></head>
<body>
<div class="app">
  <header class="bar">
    <div class="brand"><i></i>Diagram kit <small>preview · v0.1</small></div>
    <nav class="tabs" role="tablist" aria-label="Diagram"></nav>
    <span class="sp"></span>
    <span class="qa" title="">Checking…</span>
    <button class="iconbtn" id="theme"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11" /><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/></svg><span>Light</span></button>
  </header>
  <main class="stage">
    <div id="host"></div>
    <div class="float head"><h1></h1><p></p></div>
    <div class="float tools" hidden></div>
    <div class="float legend" hidden></div>
    <div class="float story" hidden></div>
  </main>
</div>
<script>
{js}
</script>
</body></html>
'''
import sys
if len(sys.argv) > 1:                                             # test views: build_preview.py '<json DK_VIEW>' out.html
    html = html.replace('<script>', '<script>window.DK_VIEW=' + sys.argv[1] + ';', 1)
    OUT = sys.argv[2]
open(OUT, 'w', encoding='utf-8').write(html)
print('wrote', OUT, round(os.path.getsize(OUT) / 1024), 'KB;', len(subset), 'AWS icons')
