"""Codona · Light flat (13 Dec 2026)
Builds source/flat_light.patch.html: a layer injected before </body> of the Codona prototype.
It forces light mode and applies Hamza's flat palette:
  canvas + sidebar #EDEDED, sidebar right stroke #E3E3E3, dots black 12% 2px with 16px gap (18px pitch),
  business-system sidebar (.nvp-rail) #E9E9E9 with 1px #E3E3E3 right stroke, inputs #E9E9E9 fully rounded,
  selected/hover rows #F9F9F9, no shadows except one subtle shadow on floating cards (0 1px 2px #000 8%, 14 Dec), no outlines (sidebar only).
Kept on purpose: single-side indicator bars (inset 3px 0 accent), accent/focus selection rings,
dashed borders, row dividers (border-bottom/top), and outlines on elements with no fill (so they don't vanish).
Also writes ../Codona_Light_Flat.html (standalone copy, 16px dot gap) and ../Codona_Light_Flat_Dots32.html (32px gap).
Usage: cd source && python3 build_flat_light.py && python3 build_index.py
"""
import re, pathlib
here = pathlib.Path(__file__).parent
src = (here / 'Codona_Prototype_final.html').read_text(encoding='utf-8')

css = ''.join(re.findall(r'<style[^>]*>(.*?)</style>', src, re.S))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'@(media|supports)[^{]*\{', '', css)  # flatten simple at-rules (keeps inner rules)
rules = re.findall(r'([^{}@]+)\{([^{}]*)\}', css)

SEM = re.compile(r'--(accent|sel|hl|danger|warn|ok|focus)|rgba?\(\s*98\s*,\s*78\s*,\s*213|#624ed5|#8673f2|#392c89', re.I)
NEUTRAL_BORDER = re.compile(r'var\(--border(-strong)?\)|#e4e7f0|#c1bdda|#e3e3e3|#dcdfe8', re.I)

def decl(body, prop):
    m = None
    for m in re.finditer(r'(?:^|;)\s*' + prop + r'\s*:\s*([^;]+)', body):
        pass
    return m.group(1).strip() if m else None

def has_fill(body):
    b = decl(body, 'background') or decl(body, 'background-color')
    return bool(b) and not re.match(r'(none|transparent)\b', b)

def split_shadow(v):
    out, depth, cur = [], 0, ''
    for ch in v:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur.strip()); cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out

def is_bar(p):  # inset 3px 0 colour / inset 0 -2px colour
    if not p.startswith('inset'):
        return False
    nums = re.findall(r'(-?\d*\.?\d+)(px)?', re.sub(r'(var|rgba?)\([^)]*\)|#[0-9a-f]+', '', p, flags=re.I))
    nums = [float(n[0]) for n in nums]
    return len(nums) >= 2 and (nums[0] != 0) != (nums[1] != 0) and (len(nums) < 3 or nums[2] == 0) and (len(nums) < 4 or nums[3] == 0)  # blurred insets are shadows, not bars

def is_outline(p):  # inset 0 0 0 1px colour
    return p.startswith('inset') and re.match(r'inset\s+0(px)?\s+0(px)?\s+0(px)?\s+[\d.]+px', p) is not None

def scope(sel):
    out = []
    for s in sel.split(','):
        s = s.strip()
        if not s or s.startswith(':root') or 'body:not(.light)' in s or s.startswith('html body:not'):
            continue
        s = re.sub(r'^html\s+', '', s)
        if s.startswith('body.light'):
            out.append('html ' + s)
        elif s.startswith('body'):
            out.append('html body.light' + s[4:])
        else:
            out.append('html body.light ' + s)
    return ','.join(out)

# 14 Dec (Hamza): floating cards get one subtle shadow in flat light: X0 Y1 blur 2 spread 0, #000 8%.
# "Floating" = whatever casts the dark-mode floating shadow (var(--shadow) / 8px 8px 16px): panels, cards, menus, popovers,
# tooltips, toasts. Diagram nodes on the canvases stay flat.
SUBTLE = '0 1px 2px 0 rgba(0,0,0,.08)'
NODE = re.compile(r'\.fx-|\.f2-|\.fn\b|\.db-c|\.sc\b|^\d+%$|^(from|to)$')
def norm(s):
    s = re.sub(r'^html\s+', '', s.strip())
    s = re.sub(r'^body(\.light)?(\.[\w-]+)*\s*', '', s)
    return s.strip()
FLOAT = set()
for sel, body in rules:
    sh = decl(body, 'box-shadow')
    if sh and ('var(--shadow' in sh or re.search(r'8px\s+8px\s+16px', sh)):
        for s in sel.split(','):
            b = norm(s)
            if b and not NODE.search(b):
                FLOAT.add(b)

keep_shadow, kill_border = [], []
for sel, body in rules:
    if '#rail' in sel or re.search(r'\.nvp-rail\s*(,|$)', sel):  # the sidebar keeps its own fill + right stroke
        continue
    sc = None
    sh = decl(body, 'box-shadow')
    if sh:
        parts = [] if sh.startswith('none') else split_shadow(sh.replace('!important', ''))
        fill = has_fill(body)
        keep = [p for p in parts if is_bar(p) or (SEM.search(p) and (p.startswith('inset') or re.match(r'0(px)?\s+0(px)?\s+0(px)?\s', p)))
                or (is_outline(p) and not fill)]
        # selection bars follow the Figma frame 25484:263600: 2px #624ED5 on the left
        keep = ['inset 2px 0 0 #624ED5' if (is_bar(p) and re.match(r'inset\s+[23]px\s+0', p) and re.search(r'--(accent|sel)\b|--accent-hover|--sel\)|#624ed5|#392c89', p, re.I)) else p for p in keep]
        dropped = [p for p in parts if p not in keep and not p.startswith('inset')]
        if dropped and any(norm(s) in FLOAT for s in sel.split(',')):
            keep.append(SUBTLE)
        sc = scope(sel)
        if sc:  # emit every box-shadow rule (kept parts or none) in source order, so the original cascade still holds inside the layer
            keep_shadow.append('%s{box-shadow:%s!important}' % (sc, ','.join(keep) if keep else 'none'))
    b = decl(body, 'border')
    bc = decl(body, 'border-color')
    val = b or bc
    if val and 'dashed' not in val and 'dotted' not in val:
        sc = sc or scope(sel)
        if sc:
            if NEUTRAL_BORDER.search(val) and (has_fill(body) or (bc and not b)):
                kill_border.append('%s{border-color:transparent!important}' % sc)
            elif bc and not NEUTRAL_BORDER.search(bc) and 'transparent' not in bc:
                kill_border.append('%s{border-color:%s!important}' % (sc, bc.replace('!important', '').strip()))

DOTS = ['.stage', '#ucFlow', '.wstage', '#dbd', '.npg', '.npx .npb3 .db-cv', '.ocw', '.npx .ue-r', '.sd-bd', '.udg',
        '#npModal .npph', '#csDoc .udg-live', '#vSpecs .sd-bd', '#lStage', '.lstage']
dots_sel = ','.join('html body.light:not(.nodots) ' + d for d in DOTS)
canvas_sel = ','.join('html body.light ' + d for d in DOTS)
INPUTS = ['.search', '.inp', '.field', '.tb-s', '.bss-f .field', '.npx .npa input', '.pfs-new input', '.pfs-new textarea',
          'textarea', 'select', '.cx-otool .field']
inputs_sel = ','.join('html body.light ' + d for d in INPUTS)

CSS = """
/* ===== Codona · Light flat — Hamza 13 Dec 2026 (generated by source/build_flat_light.py) ===== */
html body.light{
  --canvas:#EDEDED; --surface:#F9F9F9; --border:#E3E3E3;
  --selected:#F9F9F9; --row-sel:#F9F9F9; --ev-bar:#624ED5;
  --shadow:none;
}
html body.light, html body.light .view{background:#EDEDED}
/* no shadows anywhere (keyboard focus ring stays) */
html body.light *:not(:focus-visible), html body.light *::before, html body.light *::after{box-shadow:none!important}
html body.light svg *{filter:none}
/* sidebar = canvas colour, the only stroke */
html body.light #rail, html body.light.wl-on #rail{background:#EDEDED!important;border-right:0!important}
html body.light .nvp-rail{background:#E9E9E9!important;border-right:1px solid #E3E3E3!important}
html body.light #appTop{background:#EDEDED!important;border-bottom-color:transparent!important}
/* canvas + dots: 2px dots, 16px gap (18px pitch). window.FLAT_DOT=34 gives the 32px-gap version (14 Dec) */
%(canvas)s{background-color:#EDEDED!important}
%(dots)s{background-image:radial-gradient(circle at 1px 1px,rgba(0,0,0,.12) 1px,transparent 1.01px)!important;background-size:var(--fdot,18px) var(--fdot,18px)!important}
/* inputs */
%(inputs)s{background:#E9E9E9!important;border-color:transparent!important;border-radius:999px!important}
html body.light textarea, html body.light .pfs-new textarea{border-radius:12px!important}
/* search bars: #F4F4F4 (Hamza, 13 Dec, trial) */
html body.light #cPanel .sys label.field, html body.light #fnav .sys label.field, html body.light #fnav label.field.fnv-q, html body.light .search, html body.light .tb-s{background:#F4F4F4!important}
%(inputs)s, html body.light input, html body.light textarea{box-shadow:none!important}
/* selected + hover list rows */
html body.light .rail-btn.on, html body.light .srow.on, html body.light .row.on, html body.light .li.on,
html body.light [aria-selected="true"], html body.light [aria-current="page"]{background:#F9F9F9!important}
html body.light .rail-btn:hover, html body.light .srow:hover{background:#F9F9F9}
/* no outlines on panels, cards, floating bars, menus, tooltips (dividers stay) */
html body.light .float, html body.light .card, html body.light .menu, html body.light #tip, html body.light .codewin,
html body.light [style*="border:1px solid var(--border"]{border-color:transparent!important}
%(kill)s
/* selection bars drawn as ::before follow the Figma frame too: 2px #624ED5 */
html body.light .row.on::before, html body.light .pkv.open::before, html body.light .pkv .pkv-ver.on::before{width:2px!important;background:#624ED5!important}
/* kept: indicator bars, selection rings, outlines on unfilled elements */
%(keep)s
/* FB150 level switcher + tree popup: floating, so they get the one subtle shadow */
html body.light .lvsl, html body.light .ld-pop, html body.light #aiChat.aichat{box-shadow:0 1px 2px 0 rgba(0,0,0,.08)!important;border-color:transparent!important}
/* sidebar last, so nothing above can take its stroke away */
html body.light .nvp-rail{background:#E9E9E9!important;border-right:1px solid #E3E3E3!important}
""" % {'canvas': canvas_sel, 'dots': dots_sel, 'inputs': inputs_sel,
       'kill': '\n'.join(dict.fromkeys(kill_border)), 'keep': '\n'.join(dict.fromkeys(keep_shadow))}

SCRIPT = r"""
<script>
/* Codona · Light flat: force light mode, keep the flat layer last so runtime-injected styles don't win */
(function(){
  var st=document.getElementById('flat-light');
  function last(){ if(st && st.parentNode && st!==document.body.lastElementChild){ document.body.appendChild(st); } }
  function light(){ if(!document.body.classList.contains('light')){ try{ if(typeof ACT!=='undefined'&&ACT.theme){ ACT.theme(); return; } }catch(e){} document.body.classList.add('light'); } }
  if(window.FLAT_DOT) document.documentElement.style.setProperty('--fdot',(+window.FLAT_DOT)+'px');
  if(window.FLAT_V==2) document.documentElement.classList.add('fv2');
  if(window.FLAT_V==3) document.documentElement.classList.add('fv2','fv3');   /* v3 = v2 + depth tokens (14 Dec) */
  function go(){ if(!window.FLAT_NOFORCE) light(); last(); }   /* FB151: the Codona tab keeps its own theme switch; light mode there = v2 */
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
  window.addEventListener('load',function(){ go(); setTimeout(go,400); setTimeout(go,1500); });
  new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++) for(var j=0;j<ms[i].addedNodes.length;j++){ var n=ms[i].addedNodes[j]; if(n.tagName==='STYLE'||n.tagName==='LINK'){ last(); return; } } })
    .observe(document.documentElement,{childList:true,subtree:true});
})();
</script>
"""

# Specificity boost so the layer beats the prototype's own !important rules (some use ids).
# Global "no shadow" gets 2 fake ids; everything kept/overridden gets 3, so it always wins over the global rule.
B2, B3 = 'html body.light:not(#_z):not(#_y)', 'html body.light:not(#_z):not(#_y):not(#_x)'
CSS = CSS.replace('html body.light', '@@B3@@')
CSS = CSS.replace('@@B3@@ *:not(:focus-visible), @@B3@@ *::before, @@B3@@ *::after',
                  B2 + ' *:not(:focus-visible), ' + B2 + ' *::before, ' + B2 + ' *::after')
CSS = CSS.replace('@@B3@@{\n  --canvas', 'html body.light{\n  --canvas')
CSS = CSS.replace('@@B3@@', B3)

# 14 Dec (Hamza) · Light mode v2 = flat with 16px dots + these. Scoped to html.fv2 (window.FLAT_V=2), one extra fake id so it beats B3.
V = 'html.fv2 body.light:not(#_z):not(#_y):not(#_x):not(#_w)'
SH2 = '0 8px 16px 0 rgba(6,11,21,.02),0 1px 2px 0 rgba(6,11,21,.06)'
float_sel = ','.join(V + ' ' + f for f in sorted(FLOAT)) if FLOAT else V + ' .float'
CSS2 = """
/* ===== Light mode v2 (14 Dec 2026) ===== */
%(fl)s{box-shadow:%(sh)s!important}
V .float,V .lvsl,V .ld-pop,V #tip{box-shadow:%(sh)s!important}
V #cPanel>section,V #cxItem>section,V #pkR>section,V .dock,V .vtabs,V .lvsl,V #aiChat.aichat{border-radius:24px!important;background:#FFF!important;box-shadow:%(sh)s!important;border-color:transparent!important}
V .ld-pop{border-radius:16px!important;background:#FFF!important}
V .nvp-rail{border-right:0!important}
V, V .view{background:#EDEDED}
/* packages · FB152: versions sit in a #EDEDED box inside the white card (8px around), no open-package bar, no dividers inside the box */
V .pkv{border-bottom:1px solid #F0F0F0!important}
V .pkv.open::before{display:none!important}
V .pkv.open,V .pkv.open>.pkv-h{background:#FFF!important}
V .pkv.open .pkv-vs,V .pkv .pkv-ver{background:transparent!important}
V #pkRows .pkv-box{background:#EDEDED!important}
V .pkv .pkv-ver{border-top:0!important}
V .pkv .pkv-ver:hover{background:#E6E6E6!important}
V .pkv .pkv-ver.on,V .pkv .pkv-ver.on:hover{background:rgba(98,78,213,.16)!important}
V .pkv .pkv-ver.on::before{background:#624ED5!important;width:2px!important;z-index:3}
/* context diagram nodes */
V .dcard:not(.sel):not(.bp-gw):not(.bp-ev),V #cWorld .dcard:not(.sel):not(.bp-gw):not(.bp-ev),V #cWorld .dcard:not(.sel):not(.bp-gw):not(.bp-ev):hover{box-shadow:2px 2px 0 0 #DDD!important}
V .dcard.sel,V #cWorld .dcard.sel,V #cWorld .dcard.sel:hover{box-shadow:0 0 0 2px var(--sel,#624ED5),2px 2px 0 0 #DDD!important}
""".replace('V ', V + ' ').replace('V,', V + ',') % {'fl': float_sel, 'sh': SH2}
CSS = CSS + CSS2

# 14 Dec (Hamza) · Light mode v3 = a copy of v2 with his depth tokens: canvas #EEEEEE, card #FFF, inset #F4F4F4, 1px #F9F9F9 stroke,
# low / medium / high / inset shadows. Accents stay purple. html.fv3 also carries fv2, so every v2 rule applies first; two more fake ids beat all of v2.
# The stroke is drawn as an inset 1px ring inside box-shadow, so no element changes size (an added border would move the layout by 2px).
V3 = 'html.fv3 body.light:not(#_z):not(#_y):not(#_x):not(#_w):not(#_v):not(#_u)'
TOK = {
    'ST': 'inset 0 0 0 1px #F9F9F9',
    'LO': '0px 1px 3px 0px rgba(37,37,37,.055)',
    'MD': '0px 2px 4px -1px rgba(37,37,37,.055),0px 12px 28px -9px rgba(37,37,37,.104)',
    'HI': '0px 3px 8px -2px rgba(37,37,37,.072),0px 22px 45px -12px rgba(37,37,37,.159)',
    'IN': 'inset 0px 2px 5px rgba(23,33,53,.063),inset 0px -1px 3px rgba(23,33,53,.035)',
}
HIGH = re.compile(r'pop|tip|menu|toast|dialog|mention|\.md$|\.ncm|\.invm|\.npca \.m|\.pfs-m|\.sdm|\.grp|lvsl|vtabs|#pkPill|#pbB|#ncBack')
f_hi = [f for f in sorted(FLOAT) if HIGH.search(f)]
f_md = [f for f in sorted(FLOAT) if not HIGH.search(f)]
J = lambda xs: ','.join('W ' + x for x in xs)
canvas3 = ','.join('W ' + d for d in DOTS)
inputs3 = ','.join('W ' + d for d in INPUTS)
CSS3 = """
/* ===== Light mode v3 (14 Dec 2026) · depth tokens ===== */
html.fv3 body.light{--canvas:#EEEEEE;--card:#FFFFFF;--inset-surface:#F4F4F4;--stroke:#F9F9F9}
W, W .view, W #rail, W #appTop{background:#EEEEEE!important}
W .nvp-rail{background:#EEEEEE!important}
%(canvas)s{background-color:#EEEEEE!important}
/* medium: cards, panels, chart containers */
%(md)s{box-shadow:ST,MD!important}
W #cPanel>section,W #cxItem>section,W #pkR>section,W #aiChat.aichat,W .card{background:#FFF!important;box-shadow:ST,MD!important}
/* high: popovers, menus, tooltips, toasts, floating toolbars */
%(hi)s{box-shadow:ST,HI!important}
W .float,W .ld-pop,W #tip,W .dock,W .vtabs,W .lvsl{box-shadow:ST,HI!important}
W .ld-pop{background:#FFF!important}
/* canvas nodes: low + medium, high on hover, purple ring when selected */
W .dcard:not(.sel):not(.bp-gw):not(.bp-ev),W #cWorld .dcard:not(.sel):not(.bp-gw):not(.bp-ev),W .fx-c:not(.alt){border-color:#F9F9F9!important;box-shadow:LO,MD!important}
W .dcard:not(.sel):not(.bp-gw):not(.bp-ev):hover,W #cWorld .dcard:not(.sel):not(.bp-gw):not(.bp-ev):hover,W .fx-c:not(.alt):hover{box-shadow:HI!important}
W .dcard.sel,W #cWorld .dcard.sel,W #cWorld .dcard.sel:hover{border-color:#F9F9F9!important;box-shadow:0 0 0 2px var(--sel,#624ED5),LO,MD!important}
/* low: small buttons and inputs (button outlines stay; fills stay) */
W .btn:not(.ghost):not([disabled]){box-shadow:inset 0 0 0 1px var(--border-strong),LO!important}
W .pk-btn{box-shadow:LO!important}
W .btn.primary:not([disabled]),W .pk-btn.p{box-shadow:LO!important}
%(inputs)s{box-shadow:LO!important}
W #cPanel .sys label.field,W #fnav .sys label.field,W #fnav label.field.fnv-q,W .search,W .tb-s{background:#F4F4F4!important}
/* recessed: the open package's version box */
W .pkv.open,W .pkv.open>.pkv-h{background:#FFF!important}
W #pkRows .pkv-box{background:#F4F4F4!important;box-shadow:IN!important}
W .pkv .pkv-ver:hover{background:#EDEDED!important}
W .pkv .pkv-ver.on,W .pkv .pkv-ver.on:hover{background:rgba(98,78,213,.16)!important}
W .pkv .pkv-ver.on::before{background:#624ED5!important;width:2px!important;z-index:3}
""" % {'canvas': canvas3, 'md': J(f_md), 'hi': J(f_hi), 'inputs': inputs3}
for k, v in TOK.items():
    CSS3 = re.sub(r'\b%s\b' % k, v, CSS3)
CSS3 = CSS3.replace('W ', V3 + ' ').replace('W,', V3 + ',')
CSS = CSS + CSS3
patch ='<style id="flat-light">' + CSS + '</style>' + SCRIPT
(here / 'flat_light.patch.html').write_text(patch, encoding='utf-8')
j = src.rfind('</body>')
out = src[:j] + patch + src[j:]
# FB151 (14 Dec): the Light mode flat and flat · 32px dots tabs are gone. Backup: set KEEP_OLD_FLAT = True to write them again.
KEEP_OLD_FLAT = False
if KEEP_OLD_FLAT:
    (here.parent / 'Codona_Light_Flat.html').write_text(out, encoding='utf-8')
    out32 = out.replace('<head>', '<head><script>window.FLAT_DOT=34;</script>', 1)  # 32px-gap dots (34px pitch)
    (here.parent / 'Codona_Light_Flat_Dots32.html').write_text(out32, encoding='utf-8')
# 14 Dec: Light mode v2 (flat, 16px dots, white floating cards, package + node colours)
out2 = out.replace('<head>', '<head><script>window.FLAT_V=2;</script>', 1)
(here.parent / 'Codona_Light_V2.html').write_text(out2, encoding='utf-8')
# 14 Dec: Light mode v3 (v2 + canvas/card/inset surfaces, #F9F9F9 stroke, low/medium/high/inset shadows)
out3 = out.replace('<head>', '<head><script>window.FLAT_V=3;</script>', 1)
(here.parent / 'Codona_Light_V3.html').write_text(out3, encoding='utf-8')
# FB151 (14 Dec): Codona itself = dark by default, and its light mode uses the Light mode v2 palette (no forced light)
outc = out.replace('<head>', '<head><script>window.FLAT_V=2;window.FLAT_NOFORCE=1;</script>', 1)
(here.parent / 'Codona_Prototype_final.html').write_text(outc, encoding='utf-8')
print('patch', len(patch) // 1024, 'KB ·', len(FLOAT), 'floating selectors ·', len(kill_border), 'outline rules removed ·', len(keep_shadow), 'indicator/ring rules kept')
