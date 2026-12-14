"""FB151 · 14 Dec 2026 (Hamza): Codona uses the top bar breadcrumbs (option C) by default, and the organization is Square with its real logo.
Idempotent string edits on Codona_Prototype_final.html and the breadcrumb patch. The left-detail fixes (list icon after the name, full height,
no gap under Back, popup scrollbar, contracts menu) live in fb150.patch.html.
Usage: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 build_flat_light.py && python3 build_index.py"""
import pathlib
here = pathlib.Path(__file__).parent

OLD_OPT = "const OPT=window.PB_OPT==='B'?'B':window.PB_OPT==='C'?'C':'A';   /* A, the bottom bar, is the default everywhere · C (14 Dec) = the same bar at the top */"
NEW_OPT = "const OPT=window.PB_OPT==='B'?'B':window.PB_OPT==='A'?'A':'C';   /* FB151 (14 Dec): C, the bar at the top, is the default everywhere · A (bottom) and B (path menu) kept as backup */"
OLD_ICON = "function rootIcon(x){ return `<i style=\"background:${x.org?'#3e4352':'var(--accent)'}\">"
NEW_ICON = ("function rootIcon(x){ if(x.org&&safe(()=>SPACES.find(s=>s.cur).square,false)) return `<i style=\"background:#fff\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">"
            "<rect x=\"7\" y=\"7\" width=\"10\" height=\"10\" rx=\"2\" fill=\"none\" stroke=\"#000\" stroke-width=\"2.4\"/><rect x=\"10\" y=\"10\" width=\"4\" height=\"4\" fill=\"#000\"/></svg></i>`;"
            " return `<i style=\"background:${x.org?'#3e4352':'var(--accent)'}\">")

EDITS = {
    'Codona_Prototype_final.html': [
        (OLD_OPT, NEW_OPT),
        (OLD_ICON, NEW_ICON),
        ("const ORG = {name:'Syntroper’s Org', members:261};", "const ORG = {name:'Square', members:261};   /* FB151: the org is Square, with its real logo */"),
        ("  {id:'syn',    name:ORG.name, plan:'Business plan', teams:MY_TEAMS, cur:true, logo:'S', c:'#624ed5'},",
         "  {id:'syn',    name:ORG.name, plan:'Business plan', teams:MY_TEAMS, cur:true, square:true},"),
        ("  {id:'arcus',  name:'Arcus’s Org',  plan:'Pro plan', teams:['Platform'], bell:6},\n  {id:'square', name:'Square’s Org', plan:'Pro plan', teams:[], bell:2, square:true}\n",
         "  {id:'arcus',  name:'Arcus’s Org',  plan:'Pro plan', teams:['Platform'], bell:6}\n"),
        ("row('Workspace URL','syntroper.app/syntroper')", "row('Workspace URL','syntroper.ai/square')"),
    ],
    'fb144_breadcrumb_options.patch.html': [(OLD_OPT, NEW_OPT), (OLD_ICON, NEW_ICON)],
}
import re
for fn, edits in EDITS.items():
    p = here / fn; s = p.read_text(encoding='utf-8')
    for old, new in edits:
        if new in s:
            continue
        assert s.count(old) == 1, (fn, old[:60])
        s = s.replace(old, new)
    if fn == 'Codona_Prototype_final.html':
        s = s.replace('Syntroper’s Org', 'Square')  # every other mention of the org (teams canvas, toasts, sharing)
        # the teams canvas draws the org with the Syntroper hexagon: use Square's logo there too
        s = re.sub(r'const logo=s=>`<svg width="\$\{s\}" height="\$\{s\}" viewBox="0 0 24 24"><path fill="#624ed5" d="M12 2 21 7v10l-9 5-9-5V7z"/>.*?</svg>`;',
                   lambda m: 'const logo=s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#fff"/><rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="#000" stroke-width="2"/><rect x="10" y="10" width="4" height="4" fill="#000"/></svg>`;   /* FB151: Square */',
                   s, count=1)
    p.write_text(s, encoding='utf-8')
print('FB151 applied')
