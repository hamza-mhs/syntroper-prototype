"""FB159 · 15 Dec 2026: writes ../Syntroper_Onboarding_Journey.html (the "Onboarding journey" tab) from
onboarding_journey.src.html + onb_uui_icons.js (Untitled UI icons from Figma) + onb_galaxies_v2.js (Galaxies V2 animations,
made by build_onb_anim.py from ref_Syntroper-Galaxies-V2.html) + onb_scan.js (the V4 scan radial).
Run before build_index.py."""
import pathlib
here = pathlib.Path(__file__).parent
s = (here / 'onboarding_journey.src.html').read_text(encoding='utf-8')
for mark, fn in [('/*@ICONS@*/', 'onb_uui_icons.js'), ('/*@ANIM@*/', 'onb_galaxies_v2.js'), ('/*@SCAN@*/', 'onb_scan.js'), ('/*@AWS@*/', 'aws_connect.js')]:
    assert s.count(mark) == 1, mark
    js = (here / fn).read_text(encoding='utf-8')
    assert '</script' not in js.lower(), fn
    s = s.replace(mark, js)
# FB206 (17 Dec, Hamza): shared plan cards, Stripe checkout and paid-feature modal (same file as Billing › Plans in Codona V2)
import plans_build as PB
assert s.count('/*@PLANS@*/') == 1
s = s.replace('/*@PLANS@*/', PB.bundle())
import scrollbars as SB  # FB204: sleek scrollbars, no browser defaults
s = SB.apply(s)
(here.parent / 'Syntroper_Onboarding_Journey.html').write_text(s, encoding='utf-8')
print('Syntroper_Onboarding_Journey.html written,', len(s.encode()) // 1024, 'KB')
