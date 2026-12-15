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
# FB159 (15 Dec): one Codona V2 = the V2 build with the Untitled UI icons (html.uui; use cases + comments keep their original icons)
UUI = '<script>window.CODONA_UUI=1;document.documentElement.classList.add("uui");</script>'
src = src.replace('<head>', '<head>' + UUI, 1)
# FB161 (15 Dec, Hamza): every text button is a pill, primary = white on black in dark (FB156) and black on white in light
# (was purple). Light text/primary = #141414 (Figma Mapped Light). Icon buttons keep their small radius (DS Icon button).
FB161 = (here / 'fb161_buttons.patch.html').read_text(encoding='utf-8')
if 'id="fb161"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB161 + src[i:]
# FB162 (15 Dec, Hamza + Arsalan call): slim business system card (sync chip, settings, levels bar), tools pill top right,
# search bars bg/canvas + round, light form inputs white, Sandboxes, puzzle/Git icons, pinned chip with icon + x
FB162 = (here / 'fb162.patch.html').read_text(encoding='utf-8')
if 'id="fb162"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB162 + src[i:]
(here.parent / 'Codona_V2.html').write_text(src, encoding='utf-8')
print('Codona_V2.html written (Untitled UI icons)')
