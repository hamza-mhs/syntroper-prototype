"""FB204 · 17 Dec 2026 (Hamza): one sleek scrollbar everywhere, no browser defaults (no arrow buttons, no grey gutter).

Chrome ignores ::-webkit-scrollbar styling on any element that sets the standard `scrollbar-width` (other than none) or
`scrollbar-color`, which is why the old `scrollbar-width:thin` boxes still drew the native bar with arrows. So:
  1. `scrollbar-width:thin` becomes `auto` and every `scrollbar-color:…` declaration is dropped in the built files;
     `scrollbar-width:none` (hidden bars) is left alone.
  2. One global rule draws the bar: 10px gutter, 4px rounded thumb (3px transparent border), transparent track,
     no buttons, no corner. Same thumb as the sidebar menus. Light theme = dark thumb.
  3. Firefox (no ::-webkit-scrollbar) gets thin + the same colours through the standard properties.

apply(html) is called on every built page by build_v2.py, build_onboarding.py and build_index.py (index runs fix() on
each embedded page and patch). Hidden bars (`display:none` / `scrollbar-width:none`) keep winning on specificity."""
import re

CSS = ('<style id="fb204sb">'
       '*::-webkit-scrollbar{width:10px;height:10px;background:transparent}'
       '*::-webkit-scrollbar-track,*::-webkit-scrollbar-track-piece{background:transparent!important;border:0!important;box-shadow:none!important}'
       '*::-webkit-scrollbar-thumb{background:rgba(255,255,255,.16)!important;border:3px solid transparent!important;border-radius:9999px!important;background-clip:padding-box!important;min-height:32px}'
       '*::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.28)!important;background-clip:padding-box!important}'
       '*::-webkit-scrollbar-thumb:active{background:rgba(255,255,255,.36)!important;background-clip:padding-box!important}'
       ':is(html.light,body.light,.light) *::-webkit-scrollbar-thumb,:is(html.light,body.light) ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18)!important;background-clip:padding-box!important}'
       ':is(html.light,body.light,.light) *::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.32)!important;background-clip:padding-box!important}'
       '*::-webkit-scrollbar-button{display:none!important;width:0!important;height:0!important}'
       '*::-webkit-scrollbar-corner{background:transparent!important}'
       '@supports not selector(::-webkit-scrollbar){*{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}'
       ':is(html.light,body.light) *{scrollbar-color:rgba(0,0,0,.2) transparent}}'
       '</style>')

_THIN = re.compile(r'scrollbar-width\s*:\s*thin')
_COLOR = re.compile(r'scrollbar-color\s*:[^;}"\'\n\\]*;?')


def fix(t):
    """thin -> auto, drop scrollbar-color, so the ::-webkit-scrollbar rules apply."""
    keep = CSS in t
    if keep:
        t = t.replace(CSS, '\x00FB204\x00')
    t = _COLOR.sub('', _THIN.sub('scrollbar-width:auto', t))
    return t.replace('\x00FB204\x00', CSS) if keep else t


def apply(t):
    """fix() plus the global rule, placed before the last </body> of a full page (fragments get fix() only)."""
    t = fix(t)
    if 'id="fb204sb"' in t:
        return t
    i = t.rfind('</body>')
    return t[:i] + CSS + t[i:] if i > 0 else t
