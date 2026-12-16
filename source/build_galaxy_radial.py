"""Build Codona_Galaxy_Radial.html from source/galaxy_radial.src.html.

Copies the real scan data (SNAP .. EXTS) out of Codona_V2.html so the radial
study always renders the same business system as the prototype.
Run from source/:  python3 build_galaxy_radial.py
"""
from pathlib import Path
import galaxy_legends as LG

here = Path(__file__).resolve().parent
root = here.parent
v2 = (root / 'Codona_V2.html').read_text(encoding='utf-8')
start = v2.index('const SNAP = {')
end = v2.index('const CLAR_CHOICES')
data = v2[start:end]

src = (here / 'galaxy_radial.src.html').read_text(encoding='utf-8')
dots = (here / 'galaxy_dots.js').read_text(encoding='utf-8')
out = src.replace('/*__MEDUSA__*/', data).replace('/*__DOTS__*/', dots)
out = out.replace('/*__LEGENDS__*/', LG.js('LEGEND_V1', LG.V1) + LG.js('LEGEND_V2', LG.V2))  # FB191
(root / 'Codona_Galaxy_Radial.html').write_text(out, encoding='utf-8')
print('wrote Codona_Galaxy_Radial.html', len(out), 'bytes;', data.count('\n'), 'data lines')
