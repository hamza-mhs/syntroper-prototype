"""Inline the theme CSS into a snapshot SVG and rasterise it (ImageMagick).

    python3 tools/snap.py in.svg out.png [light]

A small CSS engine: class / tag / id compound selectors, descendant
combinators, :not(.x), custom properties with inheritance, currentColor,
color-mix(in srgb, ...). Enough for page.css; not a general browser.
"""
import re, sys, os, subprocess
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
CSS = open(os.path.join(HERE, '..', 'src', 'page.css'), encoding='utf-8').read()
src, out = sys.argv[1], sys.argv[2]
LIGHT = len(sys.argv) > 3 and sys.argv[3] == 'light'
HOST_CLASSES = set((sys.argv[4] if len(sys.argv) > 4 else '').split())
SVGNS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', SVGNS)

css = re.sub(r'/\*.*?\*/', '', CSS, flags=re.S)
css = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', css)
css = re.sub(r'@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', css)
rules = []
for i, m in enumerate(re.finditer(r'([^{}]+)\{([^{}]*)\}', css)):
    sels, body = m.group(1).strip(), m.group(2)
    decl = []
    for d in body.split(';'):
        if ':' not in d: continue
        k, v = d.split(':', 1); k = k.strip(); v = v.strip()
        imp = v.endswith('!important'); v = v.replace('!important', '').strip()
        decl.append((k, v, imp))
    for sel in sels.split(','):
        rules.append((sel.strip(), decl, i))

ROOT_VARS = {}
for sel, decl, _ in rules:
    if sel in (':root', '.dk-theme-dark') or (LIGHT and sel == 'body.light'):
        for k, v, _ in decl:
            if k.startswith('--'): ROOT_VARS[k] = v

def parse_compound(c):
    m = re.match(r'^([a-zA-Z*]*)', c); tag = m.group(1) if m else ''
    rest = c[len(tag):]
    nots = re.findall(r':not\(([^)]*)\)', rest); rest = re.sub(r':not\([^)]*\)', '', rest)
    if re.search(r':[a-z-]', rest): return None              # :hover, :focus, ::after …
    cls = re.findall(r'\.([\w-]+)', rest); ids = re.findall(r'#([\w-]+)', rest)
    notc = []
    for n in nots:
        notc += [('c', x) for x in re.findall(r'\.([\w-]+)', n)] + [('i', x) for x in re.findall(r'#([\w-]+)', n)]
    return tag if tag != '*' else '', cls, ids, notc

def compile_sel(sel):
    parts = sel.split()
    if any('>' in p or '+' in p or '~' in p for p in parts): return None
    comp = [parse_compound(p) for p in parts]
    if any(c is None for c in comp): return None
    spec = (sum(len(c[2]) + sum(1 for n in c[3] if n[0] == 'i') for c in comp), sum(len(c[1]) + sum(1 for n in c[3] if n[0] == 'c') for c in comp), sum(1 for c in comp if c[0]))
    return comp, spec

class V:  # virtual element for ancestors outside the svg (body, host)
    def __init__(self, tag, cls): self.tag, self.cls, self.id = tag, set(cls), ''

def info(el):
    if isinstance(el, V): return el.tag, el.cls, el.id
    return el.tag.split('}')[-1], set((el.get('class') or '').split()), el.get('id') or ''

def match_c(c, el):
    tag, cls, ids, notc = c
    t, ec, eid = info(el)
    if tag and tag != t: return False
    if any(x not in ec for x in cls): return False
    if any(x != eid for x in ids): return False
    for k, x in notc:
        if k == 'c' and x in ec: return False
        if k == 'i' and x == eid: return False
    return True

def matches(comp, chain):  # chain: [root..., el]
    if not match_c(comp[-1], chain[-1]): return False
    i = len(chain) - 2
    for c in reversed(comp[:-1]):
        while i >= 0 and not match_c(c, chain[i]): i -= 1
        if i < 0: return False
        i -= 1
    return True

compiled = []
for sel, decl, order in rules:
    if sel in (':root', '.dk-theme-dark', 'body.light'): continue
    cs = compile_sel(sel)
    if cs: compiled.append((cs[0], cs[1], order, decl))

def resolve(v, vars_, depth=0):
    if depth > 8: return v
    def rep(m):
        inner = m.group(1); name, _, fb = inner.partition(',')
        val = vars_.get(name.strip())
        return resolve(val if val is not None else fb.strip(), vars_, depth + 1)
    while 'var(' in v:
        nv = re.sub(r'var\(([^()]*(?:\([^()]*\))?[^()]*)\)', rep, v)
        if nv == v: break
        v = nv
    return v

def rgba(c):
    c = c.strip()
    if c == 'transparent': return (0, 0, 0, 0)
    m = re.match(r'#([0-9a-fA-F]{3,8})$', c)
    if m:
        h = m.group(1)
        if len(h) == 3: h = ''.join(x * 2 for x in h)
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16); a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
        return (r, g, b, a)
    m = re.match(r'rgba?\(([^)]*)\)', c)
    if m:
        p = [float(x) for x in re.split(r'[ ,/]+', m.group(1).strip()) if x]
        return (p[0], p[1], p[2], p[3] if len(p) > 3 else 1)
    return None

def colormix(v):
    def rep(m):
        a, b = m.group(1), m.group(2)
        ma = re.match(r'(.*?)\s+([\d.]+)%$', a.strip()); ca, pa = (ma.group(1), float(ma.group(2)) / 100) if ma else (a, .5)
        A, B = rgba(ca), rgba(b)
        if not A or not B: return ca
        mix = [A[i] * pa + B[i] * (1 - pa) for i in range(3)]
        al = A[3] * pa + B[3] * (1 - pa)
        if B[3] == 0: mix = A[:3]
        return 'rgba(%d,%d,%d,%.3f)' % (mix[0], mix[1], mix[2], al)
    return re.sub(r'color-mix\(in srgb,\s*([^,]+),\s*([^)]+\)?[^,)]*)\)', rep, v)

PROPS = {'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-size', 'font-weight', 'font-family', 'text-anchor', 'fill-opacity', 'font-style', 'display', 'color'}

tree = ET.parse(src); root = tree.getroot()
BG = '#EEEEEE' if LIGHT else '#000000'
body = V('body', ['light'] if LIGHT else []); host = V('div', ['dk-host'] | HOST_CLASSES if False else ['dk-host'] + list(HOST_CLASSES))

def walk(el, chain, vars_, color, alpha=1.0, inh=None):
    inh = dict(inh or {'fill': '#000000', 'stroke': 'none'})
    chain = chain + [el]
    inline = {}
    st = el.get('style') or ''
    for d in st.split(';'):
        if ':' in d: k, v = d.split(':', 1); inline[k.strip()] = v.strip()
    cands = []
    for comp, spec, order, decl in compiled:
        if matches(comp, chain):
            for k, v, imp in decl: cands.append((imp, spec, order, k, v))
    cands.sort(key=lambda x: (x[0], x[1], x[2]))
    props = {}
    for imp, spec, order, k, v in cands: props[k] = v
    for k, v in inline.items():
        if k.startswith('--') or k in PROPS or k == 'transform': props[k] = v
    nv = dict(vars_)
    for k, v in props.items():
        if k.startswith('--'): nv[k] = resolve(v, vars_)
    if 'color' in props: color = colormix(resolve(props['color'], nv))
    out = {}
    for k, v in props.items():
        if k.startswith('--'): continue
        v = colormix(resolve(v, nv)).replace('currentColor', color)
        if k == 'font':
            m = re.match(r'(?:(\d{3})\s+)?([\d.]+)px(?:/[\d.]+px)?\s+(.*)', v)
            if m:
                if m.group(1): out['font-weight'] = m.group(1)
                out['font-size'] = m.group(2); out['font-family'] = m.group(3)
            continue
        if k in PROPS or k == 'transform': out[k] = v
    if out.get('display') == 'none': return False
    op = out.pop('opacity', None)
    if op is not None:
        try: alpha *= float(op)
        except ValueError: pass
    if alpha < .01: return False
    for k in ('fill', 'stroke'):
        a = el.get(k)
        if a and 'currentColor' in a: el.set(k, color)
    t = out.pop('transform', None)
    if t:
        m = re.match(r'translate\(([-\d.]+)px,\s*([-\d.]+)px\)', t)
        if m: el.set('transform', f'translate({m.group(1)} {m.group(2)})')
    if 'style' in el.attrib: del el.attrib['style']
    for k, v in out.items():
        if k == 'color' or k == 'display': continue
        if k == 'stroke-width' or k == 'font-size': v = v.replace('px', '')
        if k == 'font-family': v = 'DejaVu Sans' if 'mono' not in v.lower() else 'DejaVu Sans Mono'
        el.set(k, v)
    if el.tag.endswith('text') and not el.get('font-family'): el.set('font-family', 'DejaVu Sans')
    for k in ('fill', 'stroke'):
        if el.get(k): inh[k] = el.get(k)
    if alpha < .999 and el.tag.split('}')[-1] in ('rect', 'path', 'circle', 'polygon', 'line', 'text', 'tspan', 'ellipse'):
        for k in ('fill', 'stroke'):                                  # MSVG ignores opacity: blend with the canvas instead
            c = rgba(inh.get(k) or 'none')
            if c and c[3] > 0:
                B = rgba(BG)
                a2 = alpha * c[3]
                el.set(k, '#%02x%02x%02x' % tuple(int(c[i] * a2 + B[i] * (1 - a2)) for i in range(3)))
    for ch in list(el):
        if walk(ch, chain, nv, color, alpha, inh) is False: el.remove(ch)
    return True

walk(root, [body, host], ROOT_VARS, resolve('var(--text)', ROOT_VARS))
tmp = out + '.svg'
tree.write(tmp)
bg = '#EEEEEE' if LIGHT else '#000000'
subprocess.run(['convert', '-background', bg, '-density', '96', tmp, out], check=True)
print(out)
