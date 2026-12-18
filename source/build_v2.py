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
# FB163 (15 Dec, Hamza): chat focus line, comments arrow + menu motion, levels bar only for a selected use case, card spacing,
# light shadows on the active level + chat, black active-org ring in light, one dot grid at L1-L4
FB163 = (here / 'fb163.patch.html').read_text(encoding='utf-8')
if 'id="fb163"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB163 + src[i:]
# FB164 (15 Dec, Hamza): infinite dot grid (variation B · Calm) on every zoomable canvas, dark + light; empty states inherit it
FB164 = (here / 'fb164_dots.patch.html').read_text(encoding='utf-8')
if 'id="fb164"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB164 + src[i:]
# FB165 (15 Dec, Hamza): V2 canvas dots 16%, levels bar 2px inset + 2px gap, smooth card expansion when the levels appear
FB165 = (here / 'fb165.patch.html').read_text(encoding='utf-8')
if 'id="fb165"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB165 + src[i:]
# FB166 (15 Dec, Hamza): sidebar rows 4px from the card, 12px inside on the left; headings line up with the icons
FB166 = (here / 'fb166.patch.html').read_text(encoding='utf-8')
if 'id="fb166"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB166 + src[i:]
# FB167 (15 Dec, Hamza): breadcrumb switchers (layer ▾ = all layers with icons, item ▾ = all items of the layer), no "/" hint or
# underline in search bars, selected jump-to row = raised colour without a stroke, roomier rows
FB167 = (here / 'fb167.patch.html').read_text(encoding='utf-8')
if 'id="fb167"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB167 + src[i:]
# FB168 (15 Dec, Hamza): contextual search keeps the search icon, no placeholder, caret right after the chip
FB168 = (here / 'fb168.patch.html').read_text(encoding='utf-8')
if 'id="fb168"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB168 + src[i:]
# FB169 (15 Dec, Hamza): business system card spacing from Figma (8 card padding, 4/8 header, 4 + 8 gaps, search 11/10)
FB169 = (here / 'fb169.patch.html').read_text(encoding='utf-8')
if 'id="fb169"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB169 + src[i:]
# FB171 (16 Dec, Hamza): sidebar colours (inactive = text/secondary, active = text/primary), settings/billing/apps/stories pages
# FB171 pages layer: fb171.src.html (CSS + map holder) + fb171_pages.js; icons = Figma Untitled UI (fb171_uui_icons.json + older sets),
# Teams = the empty-state map (Syntroper_Org_Empty_States.html) as an iframe srcdoc. Writes fb171.patch.html (index.html reads it too).
import re as _re, json as _json, ast as _ast
def _icon_sets():
    out = _json.loads((here / 'fb171_uui_icons.json').read_text(encoding='utf-8'))
    for fn in ('fb157_uui_icons.js', 'onb_uui_icons.js'):
        t = (here / fn).read_text(encoding='utf-8')
        for m in _re.finditer(r"['\"]([a-z0-9-]+)['\"]\s*:\s*\[", t):
            n = m.group(1)
            if n in out: continue
            i = m.end() - 1; d = 0
            for j in range(i, len(t)):
                if t[j] == '[': d += 1
                elif t[j] == ']':
                    d -= 1
                    if d == 0: break
            try: out[n] = _ast.literal_eval(t[i:j+1])
            except Exception: pass
    # FB205: any other Untitled UI icon straight from the Figma library dump (ds_docs/figma/icon_library.json, translate-only paths)
    try:
        lib = _json.loads((here / 'ds_docs' / 'figma' / 'icon_library.json').read_text(encoding='utf-8'))
        for v in lib.values():
            n = v.get('nm'); svg = v.get('svg', '')
            if not n or n in out or 'stroke="currentColor"' not in svg: continue
            ps = []
            for m in _re.finditer(r'<path d="([^"]+)" transform="matrix\(1 0 0 1 ([-\d.]+) ([-\d.]+)\)"', svg):
                ps.append([float(m.group(2)), float(m.group(3)), m.group(1)])
            if ps: out[n] = ps
    except FileNotFoundError: pass
    return out
_js = (here / 'fb171_pages.js').read_text(encoding='utf-8')
assert _js.count('/*@P205@*/') == 1, 'P205 marker'
_js = _js.replace('/*@P205@*/', (here / 'fb205_pages.js').read_text(encoding='utf-8'), 1)  # FB205: Sources detail, Activity, Profile, Themes, Teams
_need = sorted(set(_re.findall(r"I\('([a-z0-9-]+)'", _js)))
_all = _icon_sets(); _miss = [n for n in _need if n not in _all]; assert not _miss, ('fb171 icons missing', _miss)
_need = sorted(set(_need) | {k for k in _all if ("'%s'" % k) in _js})
_js = _js.replace('/*@P171ICONS@*/{}', _json.dumps({n: _all[n] for n in _need}, separators=(',', ':')), 1)
assert '</script' not in _js.lower()
_es = (here / 'Syntroper_Org_Empty_States.html').read_text(encoding='utf-8')
_p = (here / 'fb171.src.html').read_text(encoding='utf-8')
assert _p.count('"@P171ES@"') == 1
_p = _p.replace('"@P171ES@"', _json.dumps(_es).replace('<', '\\u003c'), 1)
_p = _p.replace('<script id="fb171js">', '<script id="fb171js">' + _js, 1)
# FB206 (17 Dec, Hamza): shared plan cards + Stripe checkout + paid-feature modal (source/plans.js), loaded before the pages layer
import plans_build as _PB
_p = _p.replace('<script id="fb171js">', '<script id="splans">' + _PB.bundle(open(here / 'fb206.patch.html', encoding='utf-8').read()) + '</script><script id="fb171js">', 1)
(here / 'fb171.patch.html').write_text(_p, encoding='utf-8')
FB171 = _p
if 'id="fb171"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB171 + src[i:]
# FB172 (16 Dec, Arsalan review): edge-to-edge selection, grey rail ring, use case ▾ + search chip on levels 1–4,
# new icons (puzzle, cloud in a box, socket, plug, live wire), Use case specs, Sources
FB172 = (here / 'fb172.patch.html').read_text(encoding='utf-8')
if 'id="fb172"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB172 + src[i:]
# FB173 (16 Dec, Hamza review): pages on the canvas, rail motion, pills in the breadcrumb bar, no load flash (BOOT hides the
# page until every layer has run; fb173 reveals it after load, 5 s fallback)
FB173 = (here / 'fb173.patch.html').read_text(encoding='utf-8')
BOOT = ('<script>(function(){var d=document.documentElement;d.classList.add("v173-boot");var s=document.createElement("style");'
        's.textContent="html.v173-boot body{opacity:0!important}html.v173-on body{transition:opacity .2s ease}";document.head.appendChild(s);'
        'setTimeout(function(){d.classList.remove("v173-boot")},5000);})();</script>')
if 'id="fb173"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB173 + src[i:]
# FB178 (16 Dec, Hamza): the Galaxy is the V5 Slim radial (team's Galaxy Explorer), dark + new black-and-white light mode
FB178 = (here / 'fb178_galaxy.patch.html').read_text(encoding='utf-8')
if 'id="fb178"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB178 + src[i:]
# FB190 (16 Dec, Hamza): add-source dialog, settings menus/filters, V2 card on workloads (no levels), contracts/consumers crumbs, CI/CD frame
FB190 = (here / 'fb190.patch.html').read_text(encoding='utf-8')
if 'id="fb190"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB190 + src[i:]
# FB199 (16 Dec, Hamza): open package version list edge to edge like the sandbox files (no inset, no radius)
FB199 = (here / 'fb199.patch.html').read_text(encoding='utf-8')
if 'id="fb199"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB199 + src[i:]
# FB202 (17 Dec, Hamza): nav active pill like the rail tile, 3px pills, walkthrough card fits the window
FB202 = (here / 'fb202.patch.html').read_text(encoding='utf-8')
if 'id="fb202"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB202 + src[i:]
# FB205 (17 Dec, Hamza): one popup component, account menu, Sources detail + disconnect, Activity, My profile, Themes, Teams canvas view
FB205 = (here / 'fb205.patch.html').read_text(encoding='utf-8')
if 'id="fb205"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB205 + src[i:]
# FB206 (17 Dec, Hamza): Free plan layer (sidebar upgrade card, paid-feature modal at the Free limits); only on when
# window.V2_FREE / ?free is set (Codona V2 · Free tab, end of Onboarding · Free)
FB206 = (here / 'fb206.patch.html').read_text(encoding='utf-8')
if 'id="fb206"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB206 + src[i:]
# FB207 (17 Dec, Hamza): workload tabs as in the dev environment + Deploy/Share/Embed dialogs; W6_PROP=1 = proposals file
_w6 = (here / 'fb207.src.html').read_text(encoding='utf-8')
_ic6 = _icon_sets(); _need6 = sorted({k for k in _ic6 if ("'%s'" % k) in _w6})
_aws_all = _json.loads((here.parent / 'diagram-kit' / 'assets' / 'aws_icons.json').read_text(encoding='utf-8'))
_aws6 = {k: {'c': v['c'], 'g': v['g']} for k, v in _aws_all.items() if ("'%s'" % k) in _w6}
for _k in ('api-gateway', 'lambda', 'simple-storage-service', 'simple-queue-service', 'cloudwatch', 'secrets-manager', 'application-auto-scaling', 'certificate-manager', 'cloudfront'):
    assert _k in _aws6, ('fb207 aws icon', _k)
assert '/*@W6ICONS@*/{}' in _w6 and '/*@W6AWS@*/{}' in _w6
_w6 = _w6.replace('/*@W6ICONS@*/{}', _json.dumps({n: _ic6[n] for n in _need6}, separators=(',', ':')), 1)
_w6 = _w6.replace('/*@W6AWS@*/{}', _json.dumps(_aws6, separators=(',', ':')).replace('</', '<\\/'), 1)
(here / 'fb207.patch.html').write_text(_w6, encoding='utf-8')
if 'id="fb207"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + _w6 + src[i:]
# FB210 (17 Dec, Hamza): Workloads inside the same rounded canvas as the Galaxy; no stroke on the workload panels
FB210 = (here / 'fb210.patch.html').read_text(encoding='utf-8')
if 'id="fb210"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB210 + src[i:]
# FB226 (18 Dec, Hamza): Galaxy = V8 Sidebar diagram in an iframe, V8 data in the V2 sidebar, legend card, purple package chips
import build_fb226
FB226 = build_fb226.build()
if 'id="fb226"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB226 + src[i:]
# FB233 (18 Dec, Hamza): pill toggles black on #131417 with a #34373E chip, sliding indicators on pill + underline tabs
FB233 = (here / 'fb233.patch.html').read_text(encoding='utf-8')
if 'id="fb233"' not in src:
    i = src.rfind('</body>'); assert i > 0
    src = src[:i] + FB233 + src[i:]
if 'v173-boot' not in src.split('</head>', 1)[0]:
    src = src.replace('<head>', '<head>' + BOOT, 1)
import scrollbars as SB  # FB204: sleek scrollbars, no browser defaults
src = SB.apply(src)
(here.parent / 'Codona_V2.html').write_text(src, encoding='utf-8')
# FB207: the same build opened on Workloads with the proposed tab designs (pill switches to the dev version)
_prop = src.replace('<head>', '<head><script>window.W6_PROP=1;</script>', 1).replace('<title>Codona V2</title>', '<title>Codona V2 · Workload tabs proposals</title>', 1)
(here.parent / 'Codona_V2_Workloads_Proposals.html').write_text(_prop, encoding='utf-8')
# FB201 (17 Dec, Hamza): org-on-dots variation approved and made the default (no separate file)
# FB174: both FB173 variations were approved and merged into Codona V2 (no separate files)
# FB177: the FB176 org-plain variation is approved and is now the default (no separate file)
print('Codona_V2.html written (Untitled UI icons)')
# FB181–182 variations retired: layout A is merged into fb171 as FB183 (16 Dec, Hamza); B and the dotted panel are no longer built

# FB163 (15 Dec, Hamza): Codona V2 empty states = Codona V2 + fb163_es (window.V2_ES='guided'|'cards'), one file each.
# The layer's Untitled UI icons are copied out of the two exported icon sets (never hand-drawn).
import ast, json
def _icons(names):
    out = {}
    for fn in ('onb_uui_icons.js', 'fb157_uui_icons.js'):
        t = (here / fn).read_text(encoding='utf-8')
        for n in names:
            if n in out: continue
            for q in ("'%s':" % n, '"%s":' % n):
                k = t.find(q)
                if k < 0: continue
                i = t.find('[', k); d = 0
                for j in range(i, len(t)):
                    if t[j] == '[': d += 1
                    elif t[j] == ']':
                        d -= 1
                        if d == 0: break
                out[n] = ast.literal_eval(t[i:j+1]); break
    miss = [n for n in names if n not in out]; assert not miss, miss
    return out
ES_NAMES = ['lock-01','check','chevron-down','layers-three-01','users-plus','cloud-01','git-branch-01','brackets','server-01','database-01','x-close','search-sm']   # FB221: search in the team dialog
es = (here / 'fb163_es.src.html').read_text(encoding='utf-8')
assert es.count('/*@ESICONS@*/') == 1
es = es.replace('/*@ESICONS@*/', 'window.ES_IC=' + json.dumps(_icons(ES_NAMES), separators=(',', ':')) + ';')
assert '</script' not in es.split('<script id="fb163esjs">', 1)[1].rsplit('</script>', 1)[0].lower()
# FB197 (16 Dec, Hamza): the walkthrough motion films (FB195) ride on the empty-state layer: both empty files + the index tab
from build_fb195 import motion_patch
es = es + motion_patch()
# FB202 (17 Dec, Hamza): Integrate AWS organization flow, shared with the onboarding journey
_aws = (here / 'aws_connect.js').read_text(encoding='utf-8'); assert '</script' not in _aws.lower()
es = es + '<script id="fb202aws">' + _aws + '</script>'
(here / 'fb163_es.patch.html').write_text(es, encoding='utf-8')
for mode, fn, title in (('guided', 'Codona_V2_Empty_Guided.html', 'Codona V2 · Empty · Guided'), ('cards', 'Codona_V2_Empty_Cards.html', 'Codona V2 · Empty · Cards')):
    d = src.replace('<head>', '<head><script>window.V2_ES="%s";</script>' % mode, 1).replace('<title>Codona V2</title>', '<title>%s</title>' % title, 1)
    i = d.rfind('</body>'); d = d[:i] + es + d[i:]
    (here.parent / fn).write_text(SB.apply(d), encoding='utf-8')
print('Codona_V2_Empty_Guided.html + Codona_V2_Empty_Cards.html written')
