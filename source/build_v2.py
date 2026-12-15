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
# FB157 (15 Dec): V2's light mode uses the Light mode v3 colours
V2L = '<script>window.FLAT_V=2;window.FLAT_NOFORCE=1;</script>'
assert V2L in src, 'FLAT_V flag'
src = src.replace(V2L, '<script>window.FLAT_V=3;window.FLAT_NOFORCE=1;</script>', 1)
(here.parent / 'Codona_V2.html').write_text(src, encoding='utf-8')
# FB157: the same V2 with every shell icon from the Untitled UI pack (html.uui)
UUI = '<script>window.CODONA_UUI=1;document.documentElement.classList.add("uui");</script>'
srci = src.replace('<head>', '<head>' + UUI, 1).replace('<title>Codona V2</title>', '<title>Codona V2 · Untitled UI icons</title>', 1)
(here.parent / 'Codona_V2_Icons.html').write_text(srci, encoding='utf-8')
# FB158: the same V2 with every shell icon from Hugeicons Pro, Stroke Rounded (html.hgi; reuses the FB157 swap)
HGI = '<script>window.CODONA_HGI=1;document.documentElement.classList.add("uui","hgi");</script>'
srch = src.replace('<head>', '<head>' + HGI, 1).replace('<title>Codona V2</title>', '<title>Codona V2 · Hugeicons rounded</title>', 1)
(here.parent / 'Codona_V2_Hugeicons.html').write_text(srch, encoding='utf-8')
print('Codona_V2.html + Codona_V2_Icons.html + Codona_V2_Hugeicons.html written')
