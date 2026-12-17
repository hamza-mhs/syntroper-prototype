"""FB206 · 17 Dec 2026: bundle() returns plans.js (the shared plan cards, Stripe checkout and paid-feature modal) with the
Untitled UI icons it uses filled in at /*@SPLICONS@*/. Used by build_onboarding.py and build_v2.py."""
import json, re, ast, pathlib
here = pathlib.Path(__file__).parent


def _icon_sets():
    out = json.loads((here / 'fb171_uui_icons.json').read_text(encoding='utf-8'))
    for fn in ('fb157_uui_icons.js', 'onb_uui_icons.js'):
        t = (here / fn).read_text(encoding='utf-8')
        for m in re.finditer(r"['\"]([a-z0-9-]+)['\"]\s*:\s*\[", t):
            n = m.group(1)
            if n in out: continue
            i = m.end() - 1; d = 0
            for j in range(i, len(t)):
                if t[j] == '[': d += 1
                elif t[j] == ']':
                    d -= 1
                    if d == 0: break
            try: out[n] = ast.literal_eval(t[i:j + 1])
            except Exception: pass
    try:
        lib = json.loads((here / 'ds_docs' / 'figma' / 'icon_library.json').read_text(encoding='utf-8'))
        for v in lib.values():
            n = v.get('nm'); svg = v.get('svg', '')
            if not n or n in out or 'stroke="currentColor"' not in svg: continue
            ps = [[float(m.group(2)), float(m.group(3)), m.group(1)]
                  for m in re.finditer(r'<path d="([^"]+)" transform="matrix\(1 0 0 1 ([-\d.]+) ([-\d.]+)\)"', svg)]
            if ps: out[n] = ps
    except FileNotFoundError: pass
    return out


def bundle(extra_js=''):
    """plans.js (+ any extra source that calls I('…') / SyntroperPlans.icon('…')) with its icons embedded."""
    js = (here / 'plans.js').read_text(encoding='utf-8')
    assert js.count('/*@SPLICONS@*/{}') == 1
    scan = js + extra_js
    need = set(re.findall(r"I\('([a-z0-9-]+)'", scan)) | set(re.findall(r"icon\('([a-z0-9-]+)'", scan))
    need |= set(re.findall(r"icon:'([a-z0-9-]+)'", scan))
    allic = _icon_sets(); miss = sorted(n for n in need if n not in allic)
    assert not miss, ('plans icons missing', miss)
    js = js.replace('/*@SPLICONS@*/{}', json.dumps({n: allic[n] for n in sorted(need)}, separators=(',', ':')), 1)
    assert '</script' not in js.lower()
    return js
