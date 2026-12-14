"""FB150 · 14 Dec 2026: 16px-gap dots everywhere, detail in the left sidebar, floating level switcher.
Injects fb150.patch.html into Codona_Prototype_final.html (idempotent) and evens out the dots in the other tabs.
Usage: cd source && python3 apply_fb150.py && python3 build_flat_light.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent
W12 = 'rgba(255,255,255,.1) 1px,transparent 1.01px'  # 14 Dec: dark dots white 10%, 16px gap
OLD12 = 'rgba(255,255,255,.12) 1px,transparent 1.01px'
OLD06 = 'rgba(255,255,255,.06) 1px,transparent 1.01px'

# Codona
p = here / 'Codona_Prototype_final.html'
s = p.read_text(encoding='utf-8')
s = re.sub(r'<style id="fb150">.*?</script>\n?', '', s, flags=re.S)
s = s.replace(":root{--dk-dot:34px}", ":root{--dk-dot:18px}")
s = s.replace("const g=34*Math.max(.5,Math.min(2,Z.k)); w.style.setProperty('background-size'", "const g=18*Math.max(.5,Math.min(2,Z.k)); w.style.setProperty('background-size'")
for old in ('#2a2f3d 1px,transparent 1.2px', '#1d212d 1px,transparent 1.2px', OLD12, OLD06):  # dark dots, incl. the teams canvas iframe
    s = s.replace(old, W12)
patch = (here / 'fb150.patch.html').read_text(encoding='utf-8')
j = s.rfind('</body>')
s = s[:j] + patch + s[j:]
p.write_text(s, encoding='utf-8')

# Empty states (map + guide canvas)
p = here / 'Syntroper_Org_Empty_States.html'; t = p.read_text(encoding='utf-8')
t = t.replace('#1a1f2b 1px,transparent 1.2px', W12).replace(OLD12, W12).replace(OLD06, W12); p.write_text(t, encoding='utf-8')
# Dashboard
p = here / 'Codona_Dashboard.html'; t = p.read_text(encoding='utf-8')
t = t.replace('radial-gradient(circle at 1px 1px,#141927 1px,transparent 1.2px);background-size:34px 34px', 'radial-gradient(circle at 1px 1px,' + W12 + ');background-size:18px 18px').replace(OLD12, W12).replace(OLD06, W12)
p.write_text(t, encoding='utf-8')
# Journeys layer
for fn in ('journeys_layer.html', 'journeys_layer.css'):
    p = here / fn; t = p.read_text(encoding='utf-8')
    t = t.replace('radial-gradient(circle at 1px 1px,rgba(255,255,255,.07) 1px,transparent 0);background-size:20px 20px', 'radial-gradient(circle at 1px 1px,' + W12 + ');background-size:18px 18px').replace(OLD12, W12).replace(OLD06, W12)
    p.write_text(t, encoding='utf-8')
print('FB150 applied')
