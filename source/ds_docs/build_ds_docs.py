"""Build Syntroper_Design_System.html (single self-contained file) from source/ds_docs.
Run: python3 source/ds_docs/build_ds_docs.py

Figma data lives in source/ds_docs/figma/ (one JSON per component set + icons.json + icon_library.json),
produced by the dsTree helper stored in the Figma file's root pluginData and ingested with ingest.py."""
import json, re
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent.parent
figd = here / 'figma'

# ---- Figma data: sets, icons used by sets (pruned), icon library
sets = {}
for f in sorted(figd.glob('*.json')):
    if f.name in ('icons.json', 'icon_library.json'):
        continue
    s = json.loads(f.read_text(encoding='utf-8'))
    sets[s['id']] = s
blob = json.dumps(sets, separators=(',', ':'))
refs = set(re.findall(r'"ref":"([^"]+)"', blob))
icons_all = json.loads((figd / 'icons.json').read_text(encoding='utf-8')) if (figd / 'icons.json').exists() else {}
icons = {k: {'nm': v['nm'], 'svg': v['svg']} for k, v in icons_all.items() if k in refs}
lib = json.loads((figd / 'icon_library.json').read_text(encoding='utf-8')) if (figd / 'icon_library.json').exists() else {}
lib = {k: {kk: v[kk] for kk in ('nm', 'cat', 'set', 'w', 'h', 'svg', 'mono') if kk in v} for k, v in lib.items()}
missing = refs - set(icons)
figma_js = 'window.DS_FIGMA=' + json.dumps({'sets': sets, 'icons': icons, 'lib': lib}, separators=(',', ':')) + ';'
print('figma sets', len(sets), 'icons used', len(icons), 'missing', len(missing), 'library', len(lib))

shell = (here / 'shell.html').read_text(encoding='utf-8')
parts = {
    '/*@@STYLE@@*/': (here / 'style.css').read_text(encoding='utf-8'),
    '/*@@TOKENS@@*/': (here / 'tokens.js').read_text(encoding='utf-8'),
    '/*@@COMPONENTS@@*/': (here / 'components.js').read_text(encoding='utf-8'),
    '/*@@CATALOG@@*/': (here / 'catalog.js').read_text(encoding='utf-8'),
    '/*@@FIGMA@@*/': figma_js,
    '/*@@RENDER@@*/': (here / 'figma_render.js').read_text(encoding='utf-8'),
    '/*@@APP@@*/': (here / 'app.js').read_text(encoding='utf-8'),
}
for marker, src in parts.items():
    if marker not in shell:
        raise SystemExit('marker missing in shell.html: ' + marker)
    shell = shell.replace(marker, src.replace('</script', '<\\/script'))
out = root / 'Syntroper_Design_System.html'
out.write_text(shell, encoding='utf-8')
print('wrote', out, round(len(shell) / 1024), 'KB')
