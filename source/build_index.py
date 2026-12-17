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
         'fb165': 'fb165.patch.html',
         'fb166': 'fb166.patch.html',
         'fb167': 'fb167.patch.html',
         'fb168': 'fb168.patch.html',
         'fb169': 'fb169.patch.html', 'fb171': 'fb171.patch.html', 'fb172': 'fb172.patch.html', 'fb173': 'fb173.patch.html', 'fb178': 'fb178_galaxy.patch.html', 'fb190': 'fb190.patch.html', 'fb199': 'fb199.patch.html', 'fb202': 'fb202.patch.html', 'fb205': 'fb205.patch.html'}  # FB169: business system card spacing; injected by the loader when t.v2  # FB168: contextual search bar; injected by the loader when t.v2  # FB167: breadcrumb switchers, search bars, jump-to rows; injected by the loader when t.v2  # FB166: V2 sidebar row padding; injected by the loader when t.v2  # FB165: V2 dots 16%, levels bar, smooth card; injected by the loader when t.v2  # FB164: infinite dots, injected by the loader into every Codona tab (t.fl)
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
if 'id="src-fb166"' not in s:  # FB166: right after src-fb165
    k = s.find('<script type="application/json" id="src-fb165">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb166">""</script>' + s[e:]
if 'FB166 loader' not in s:  # FB166: V2 tabs only, after FB165
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const L7=JSON.parse(document.getElementById('src-fb166').textContent); const jh=doc.lastIndexOf('</bo'+'dy>'); doc=jh>0?doc.slice(0,jh)+L7+doc.slice(jh):doc+L7; }   /* FB166 loader: sidebar row padding */\n" + a, 1)
if 'id="src-fb167"' not in s:  # FB167: right after src-fb166
    k = s.find('<script type="application/json" id="src-fb166">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb167">""</script>' + s[e:]
if 'FB167 loader' not in s:  # FB167: V2 tabs only, after FB166
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const L8=JSON.parse(document.getElementById('src-fb167').textContent); const ji=doc.lastIndexOf('</bo'+'dy>'); doc=ji>0?doc.slice(0,ji)+L8+doc.slice(ji):doc+L8; }   /* FB167 loader: breadcrumb switchers */\n" + a, 1)
if 'id="src-fb168"' not in s:  # FB168: right after src-fb167
    k = s.find('<script type="application/json" id="src-fb167">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb168">""</script>' + s[e:]
if 'FB168 loader' not in s:  # FB168: V2 tabs only, after FB167
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const L9=JSON.parse(document.getElementById('src-fb168').textContent); const jk=doc.lastIndexOf('</bo'+'dy>'); doc=jk>0?doc.slice(0,jk)+L9+doc.slice(jk):doc+L9; }   /* FB168 loader: contextual search bar */\n" + a, 1)
if 'id="src-fb169"' not in s:  # FB169: right after src-fb168
    k = s.find('<script type="application/json" id="src-fb168">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb169">""</script>' + s[e:]
if 'FB169 loader' not in s:  # FB169: V2 tabs only, after FB168
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LA=JSON.parse(document.getElementById('src-fb169').textContent); const jl=doc.lastIndexOf('</bo'+'dy>'); doc=jl>0?doc.slice(0,jl)+LA+doc.slice(jl):doc+LA; }   /* FB169 loader: business system card spacing */\n" + a, 1)
if 'id="src-fb171"' not in s:  # FB171: right after src-fb169
    k = s.find('<script type="application/json" id="src-fb169">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb171">""</script>' + s[e:]
if 'FB171 loader' not in s:  # FB171: V2 tabs only, after FB169
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LB=JSON.parse(document.getElementById('src-fb171').textContent); const jm=doc.lastIndexOf('</bo'+'dy>'); doc=jm>0?doc.slice(0,jm)+LB+doc.slice(jm):doc+LB; }   /* FB171 loader: sidebar colours + pages */\n" + a, 1)
if 'id="src-fb172"' not in s:  # FB172: right after src-fb171
    k = s.find('<script type="application/json" id="src-fb171">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb172">""</script>' + s[e:]
if 'FB172 loader' not in s:  # FB172: V2 tabs only, after FB171
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LC=JSON.parse(document.getElementById('src-fb172').textContent); const jn=doc.lastIndexOf('</bo'+'dy>'); doc=jn>0?doc.slice(0,jn)+LC+doc.slice(jn):doc+LC; }   /* FB172 loader: Arsalan review 16 Dec */\n" + a, 1)
if 'id="src-fb173"' not in s:  # FB173: right after src-fb172
    k = s.find('<script type="application/json" id="src-fb172">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb173">""</script>' + s[e:]
if 'FB173 loader' not in s:  # FB173: V2 tabs only, after FB172; boot cover in <head>; variation flag
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const tag='scr'+'ipt'; const LD=JSON.parse(document.getElementById('src-fb173').textContent); const jo=doc.lastIndexOf('</bo'+'dy>'); doc=jo>0?doc.slice(0,jo)+LD+doc.slice(jo):doc+LD; doc=doc.replace('<head>','<head><'+tag+'>(function(){var d=document.documentElement;d.classList.add(\"v173-boot\");var s=document.createElement(\"style\");s.textContent=\"html.v173-boot body{opacity:0!important}html.v173-on body{transition:opacity .2s ease}\";document.head.appendChild(s);setTimeout(function(){d.classList.remove(\"v173-boot\")},5000);})();</'+tag+'>'+(t.v173?'<'+tag+'>window.V173_VAR=\"'+t.v173+'\";</'+tag+'>':'')); }   /* FB173 loader: pages on canvas, rail motion, no load flash */\n" + a, 1)
# FB174: the two FB173 variation tabs are merged into Codona V2; drop them
s = re.sub(r"  /\* FB173 \(16 Dec\): variations to approve\..*?\*/\n  \{id:'v2-sandboxes-backdrop'.*?\},\n  \{id:'v2-stories-cards'.*?\},\n", '', s, count=1, flags=re.S)
if 'id="src-fb178"' not in s:  # FB178: right after src-fb173
    k = s.find('<script type="application/json" id="src-fb173">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb178">""</script>' + s[e:]
if 'FB178 loader' not in s:  # FB178: V2 tabs, after FB173
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LE=JSON.parse(document.getElementById('src-fb178').textContent); const jp=doc.lastIndexOf('</bo'+'dy>'); doc=jp>0?doc.slice(0,jp)+LE+doc.slice(jp):doc+LE; }   /* FB178 loader: V5 Slim galaxy */\n" + a, 1)
if 'id="src-fb190"' not in s:  # FB190: right after src-fb178
    k = s.find('<script type="application/json" id="src-fb178">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb190">""</script>' + s[e:]
if 'FB190 loader' not in s:  # FB190: V2 tabs, after FB178
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LF=JSON.parse(document.getElementById('src-fb190').textContent); const jq=doc.lastIndexOf('</bo'+'dy>'); doc=jq>0?doc.slice(0,jq)+LF+doc.slice(jq):doc+LF; }   /* FB190 loader: settings clicks, workloads card, CI/CD frame */\n" + a, 1)
if 'id="src-fb199"' not in s:  # FB199: right after src-fb190
    k = s.find('<script type="application/json" id="src-fb190">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb199">""</script>' + s[e:]
if 'FB199 loader' not in s:  # FB199: V2 tabs, after FB190
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LG=JSON.parse(document.getElementById('src-fb199').textContent); const jr=doc.lastIndexOf('</bo'+'dy>'); doc=jr>0?doc.slice(0,jr)+LG+doc.slice(jr):doc+LG; }   /* FB199 loader: package versions edge to edge */\n" + a, 1)
if 'id="src-fb202"' not in s:  # FB202: right after src-fb199
    k = s.find('<script type="application/json" id="src-fb199">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb202">""</script>' + s[e:]
if 'FB202 loader' not in s:  # FB202: V2 tabs, after FB199
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const LH=JSON.parse(document.getElementById('src-fb202').textContent); const js2=doc.lastIndexOf('</bo'+'dy>'); doc=js2>0?doc.slice(0,js2)+LH+doc.slice(js2):doc+LH; }   /* FB202 loader: nav pill, walkthrough fit */\n" + a, 1)
if 'id="src-fb205"' not in s:  # FB205: right after src-fb202
    k = s.find('<script type="application/json" id="src-fb202">'); e = s.find('</script>', k) + len('</script>'); assert k > 0
    s = s[:e] + '\n<script type="application/json" id="src-fb205">""</script>' + s[e:]
if 'FB205 loader' not in s:  # FB205: V2 tabs, after FB202
    a = "  if(t.es2){ const tag='scr'+'ipt';"
    assert s.count(a) == 1
    s = s.replace(a, "  if(t.v2){ const L5=JSON.parse(document.getElementById('src-fb205').textContent); const j5=doc.lastIndexOf('</bo'+'dy>'); doc=j5>0?doc.slice(0,j5)+L5+doc.slice(j5):doc+L5; }   /* FB205 loader: popups, sources, activity, profile, themes, teams */\n" + a, 1)
# FB177 (Hamza): only Codona V2 — the old Codona tab goes; the default tab is Codona V2
s = re.sub(r"\n  \{id:'codona',  label:'Codona',[^\n]*\}," , "", s, count=1)
s = s.replace("if(/^#\\//.test(h)) return {id:'codona',inner:h};", "if(/^#\\//.test(h)) return {id:'codona-v2',inner:h};", 1)
# FB188 (16 Dec, Hamza): drop the tabs V2 · Empty guided, Empty state · Guide, Empty state · Map and Decisions. V2 · Empty cards stays. Page blocks stay so the build keeps working.
for _id in ('v2-empty-guided', 'empty-guide', 'empty-map', 'decisions'):
    s = re.sub(r"\n  \{id:'%s',[^\n]*\}(,|(?=\n\]))" % re.escape(_id), "", s, count=1)
s = re.sub(r",(\n\];\n\nconst nav=)", r"\1", s, count=1)  # no trailing comma after the last tab
import scrollbars as SB
for key, fn in pages.items():
    doc = (here / fn).read_text()
    doc = SB.apply(doc)  # FB204: sleek scrollbars (full pages get the rule, patches only thin->auto)
    block = '<script type="application/json" id="src-%s">' % key + json.dumps(doc).replace('<', '\\u003c') + '</script>'
    s, n = re.subn(r'<script type="application/json" id="src-%s">.*?</script>' % key, lambda m: block, s, count=1, flags=re.S)
    assert n == 1, 'missing block ' + key
index.write_text(s)
print('index.html rebuilt,', len(s.encode()) // 1024, 'KB')
