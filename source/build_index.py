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
         'fb161': 'fb161_buttons.patch.html',
         'fb162': 'fb162.patch.html',
         'fb163': 'fb163.patch.html',
         'fb163es': 'fb163_es.patch.html',
         'fb164': 'fb164_dots.patch.html',
         'fb165': 'fb165.patch.html'}  # FB165: V2 dots 16%, levels bar, smooth card; injected by the loader when t.v2  # FB164: infinite dots, injected by the loader into every Codona tab (t.fl)
  # FB162: V2 card, levels, tools pill; injected by the loader when t.v2  # FB161: V2 pill buttons, injected by the loader when t.v2
s = index.read_text()
if 'id="src-fb162"' not in s:  # FB162: create the block once, right after src-fb161
    k = s.find('<script type="application/json" id="src-fb161">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb162">""</script>' + s[e:]
if 'id="src-fb163"' not in s:  # FB163: create the block once, right after src-fb162
    k = s.find('<script type="application/json" id="src-fb162">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb163">""</script>' + s[e:]
if 'id="src-fb163es"' not in s:  # FB163: empty-state layer, right after src-fb163
    k = s.find('<script type="application/json" id="src-fb163">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb163es">""</script>' + s[e:]
if 'id="src-fb164"' not in s:  # FB164: infinite dots, right after src-fb163es
    k = s.find('<script type="application/json" id="src-fb163es">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb164">""</script>' + s[e:]
if 'FB164 loader' not in s:  # FB164: loader injects the dots layer into every Codona tab, after all other layers
    a = "  if(t.uui){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.fl){ const L5=JSON.parse(document.getElementById('src-fb164').textContent); const jf=doc.lastIndexOf('</bo'+'dy>'); doc=jf>0?doc.slice(0,jf)+L5+doc.slice(jf):doc+L5; }   /* FB164 loader: infinite dots on every canvas */\n" + a, 1)
if 'id="src-fb165"' not in s:  # FB165: right after src-fb164
    k = s.find('<script type="application/json" id="src-fb164">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb165">""</script>' + s[e:]
if 'FB165 loader' not in s:  # FB165: V2 tabs only, after FB163
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const L6=JSON.parse(document.getElementById('src-fb165').textContent); const jg=doc.lastIndexOf('</bo'+'dy>'); doc=jg>0?doc.slice(0,jg)+L6+doc.slice(jg):doc+L6; }   /* FB165 loader: dots 16%, levels bar, smooth card */\n" + a, 1)
for key, fn in pages.items():
    doc = (here / fn).read_text()
    block = '<script type="application/json" id="src-%s">' % key + json.dumps(doc).replace('<', '\\u003c') + '</script>'
    s, n = re.subn(r'<script type="application/json" id="src-%s">.*?</script>' % key, lambda m: block, s, count=1, flags=re.S)
    assert n == 1, 'missing block ' + key
index.write_text(s)
print('index.html rebuilt,', len(s.encode()) // 1024, 'KB')
