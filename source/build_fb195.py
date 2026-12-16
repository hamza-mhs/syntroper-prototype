# FB195 (16 Dec 2026, Hamza): walkthrough motion.
# In the chain since FB197: build_v2.py calls motion_patch() and appends it to the empty-state layer (fb163_es.patch.html),
# so Codona V2 · Empty · Cards / Guided and the index tab get the films. Run on its own it also refreshes the
# standalone Codona_V2_Walkthrough_Motion.html (= Empty · Cards with the walkthrough opening on load).
import json, re
from pathlib import Path
here = Path(__file__).resolve().parent

def motion_patch():
    patch = (here / 'fb195_tour_motion.src.html').read_text(encoding='utf-8')
    onb = (here / 'onboarding_journey.src.html').read_text(encoding='utf-8')
    # the Syntroper mark from the onboarding brand, recoloured to the V2 black/white (hex = --f-mk, S = --f-mk2)
    m = re.search(r'<div class="brand"><svg[^>]*>(.*?)</svg>', onb, re.S); assert m
    mark = m.group(1).replace('fill="#624ED5"', 'style="fill:var(--f-mk)"').replace('fill="#fff"', 'style="fill:var(--f-mk2)"')
    assert 'var(--f-mk)' in mark and 'var(--f-mk2)' in mark
    # fallback logos (used only if the setup cards aren't on screen), copied from the onboarding LOGO map
    logos = {}
    for k in ('github', 'aws', 'azure'):
        i = onb.find(' %s:\'<svg' % k); assert i > 0, k
        j = onb.find("</svg>'", i); logos[k] = onb[onb.find("'", i) + 1:j + 6]
    assert patch.count("/*@SYNMARK@*/''") == 1 and patch.count('/*@LOGOS@*/{}') == 1
    patch = patch.replace("/*@SYNMARK@*/''", json.dumps(mark)).replace('/*@LOGOS@*/{}', json.dumps(logos))
    body = patch.split('<script id="fb195js">', 1)[1].rsplit('</script>', 1)[0]
    assert '</script' not in body.lower()
    return patch

if __name__ == '__main__':
    src = (here.parent / 'Codona_V2_Empty_Cards.html').read_text(encoding='utf-8')
    assert 'id="fb163esjs"' in src
    if 'id="fb195js"' not in src:  # chain output from before FB197
        i = src.rfind('</body>'); src = src[:i] + motion_patch() + src[i:]
    d = src.replace('<head>', '<head><script>window.F195_AUTO=true;</script>', 1)
    d = re.sub(r'<title>[^<]*</title>', '<title>Codona V2 · Walkthrough motion</title>', d, count=1)
    (here.parent / 'Codona_V2_Walkthrough_Motion.html').write_text(d, encoding='utf-8')
    print('Codona_V2_Walkthrough_Motion.html written', len(d))
