"""Codona V2 · 15 Dec 2026: writes ../Codona_V2.html = the built Codona (../Codona_Prototype_final.html, dark by default)
with window.CODONA_V2=1 and html.cv2 set first thing, which switches on the FB156 layer (Ink palette, sidebar collapse, V2 content).
Run after build_flat_light.py."""
import pathlib
here = pathlib.Path(__file__).parent
src = (here.parent / 'Codona_Prototype_final.html').read_text(encoding='utf-8')
FLAG = '<script>window.CODONA_V2=1;document.documentElement.classList.add("cv2");</script>'
if FLAG not in src:
    src = src.replace('<head>', '<head>' + FLAG, 1)
src = src.replace('<title>Codona Prototype</title>', '<title>Codona V2</title>', 1)
(here.parent / 'Codona_V2.html').write_text(src, encoding='utf-8')
print('Codona_V2.html written')
