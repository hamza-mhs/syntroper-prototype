"""FB152 · 14 Dec 2026 (Hamza): package versions sit in their own recessed box with 8px around it (dark + light).
Wraps the version rows in <div class="pkv-box"> and injects fb152.patch.html before </body> of Codona_Prototype_final.html. Idempotent.
Usage: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 build_flat_light.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent
p = here / 'Codona_Prototype_final.html'
s = p.read_text(encoding='utf-8')
EDITS = [
    ("<div class=\"pkv-vs ${D.justOpened===b?'anim':''}\">${vs.map(verRow).join('')}</div>",
     "<div class=\"pkv-vs ${D.justOpened===b?'anim':''}\"><div class=\"pkv-box\">${vs.map(verRow).join('')}</div></div>"),
    ('<div class="pkv-vs"><div class="pkv-ver flat"><span class="pk-v">${E(v)}</span><span class="pkv-cb">${repos.length} codebase${repos.length===1?\'\':\'s\'}</span><span class="pk-c ok">Up to date</span></div></div>',
     '<div class="pkv-vs"><div class="pkv-box"><div class="pkv-ver flat"><span class="pk-v">${E(v)}</span><span class="pkv-cb">${repos.length} codebase${repos.length===1?\'\':\'s\'}</span><span class="pk-c ok">Up to date</span></div></div></div>'),
]
for old, new in EDITS:
    if new in s:
        continue
    assert s.count(old) == 1, old[:60]
    s = s.replace(old, new)
s = re.sub(r'<style id="fb152">.*?</style>\n?', '', s, flags=re.S)
patch = (here / 'fb152.patch.html').read_text(encoding='utf-8')
j = s.rfind('</body>')
s = s[:j] + patch + s[j:]
p.write_text(s, encoding='utf-8')
print('FB152 applied')
