"""Rebuild ../index.html (the file Vercel serves) from the pages in this folder.
Usage:  cd source && python3 build_index.py
Each page is stored in index.html as <script type="application/json" id="src-…">, with < escaped as \\u003c."""
import json, re, pathlib
here = pathlib.Path(__file__).parent
index = here.parent / 'index.html'
pages = {'codona': 'Codona_Prototype_final.html', 'website': 'Syntroper_Website.html',
         'jrlayer': 'journeys_layer.html', 'decisions': 'Decisions.html',
         'pb': 'fb144_breadcrumb_options.patch.html', 'es': 'Syntroper_Org_Empty_States.html',
         'flat': 'flat_light.patch.html', 'dash': 'Codona_Dashboard.html',
         'onboarding': '../Syntroper_Onboarding_Journey.html',  # FB159
         'fb161': 'fb161_buttons.patch.html'}  # FB161: V2 pill buttons, injected by the loader when t.v2
s = index.read_text()
for key, fn in pages.items():
    doc = (here / fn).read_text()
    block = '<script type="application/json" id="src-%s">' % key + json.dumps(doc).replace('<', '\\u003c') + '</script>'
    s, n = re.subn(r'<script type="application/json" id="src-%s">.*?</script>' % key, lambda m: block, s, count=1, flags=re.S)
    assert n == 1, 'missing block ' + key
index.write_text(s)
print('index.html rebuilt,', len(s.encode()) // 1024, 'KB')
