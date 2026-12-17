"""FB212 · 17 Dec 2026 (Hamza): Codona_V2_Edge_Cases.html = edge_cases.src.html + plans.js (shared popup/button/meter CSS and
Untitled UI icons). Called by build_index.py, so it runs with the normal chain."""
import re, pathlib, plans_build
here = pathlib.Path(__file__).parent
OUT = here.parent / 'Codona_V2_Edge_Cases.html'

def build():
    src = (here / 'edge_cases.src.html').read_text(encoding='utf-8')
    names = set(plans_build._icon_sets())
    used = sorted({m for m in re.findall(r"'([a-z0-9]+(?:-[a-z0-9]+)*)'", src) if m in names} | {'x-close', 'loading-02'})
    js = plans_build.bundle(' '.join("I('%s')" % n for n in used))
    assert src.count('/*@SPL@*/') == 1
    OUT.write_text(src.replace('/*@SPL@*/', js, 1), encoding='utf-8')
    return OUT

if __name__ == '__main__':
    print('wrote', build(), OUT.stat().st_size // 1024, 'KB')
