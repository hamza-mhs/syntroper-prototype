"""FB156 · 15 Dec 2026 (Hamza): Codona V2 layer (gated by html.cv2) + breadcrumb: in V2 the organization crumb replaces the
business system crumb (they are the same thing). Idempotent: string edit in the breadcrumb code (Codona + fb144 patch), then
fb156.patch.html before </body> of Codona. Codona V2 itself = Codona with window.CODONA_V2=1 (see build_v2.py and the index tab).
Usage: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 apply_fb154.py && python3 apply_fb155.py && python3 apply_fb156.py && python3 apply_fb157.py && python3 build_flat_light.py && python3 build_v2.py && python3 apply_fb156_es.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent

OLD = "function path(){ const P=path0(); if(BAR&&P[0].kind!=='Organization') P.unshift({t:orgName(),kind:'Organization',go:{org:'teams'},root:1,org:1}); return P; }"
NEW = ("function path(){ const P=path0(); if(BAR&&P[0].kind!=='Organization') P.unshift({t:orgName(),kind:'Organization',go:{org:'teams'},root:1,org:1});\n"
       "  /* FB156 · Codona V2: the organization is the business system, so one crumb (Square) that goes to the Galaxy */\n"
       "  if(window.CODONA_V2&&P[0].org&&P[1]&&P[1].kind==='Business system'){ const bs=P.splice(1,1)[0]; P[0].go=bs.go; P[0].kind='Business system'; if(P.length===1) P.push({t:'Galaxy',kind:'Galaxy',cur:1}); }\n"
       "  return P; }")
for fn in ['Codona_Prototype_final.html', 'fb144_breadcrumb_options.patch.html']:
    p = here / fn; s = p.read_text(encoding='utf-8')
    if NEW not in s:
        assert s.count(OLD) == 1, (fn, 'path()')
        s = s.replace(OLD, NEW)
    if fn == 'Codona_Prototype_final.html':
        s = re.sub(r'<style id="fb156">.*?</script>\n?', '', s, flags=re.S)
        patch = (here / 'fb156.patch.html').read_text(encoding='utf-8')
        j = s.rfind('</body>')
        s = s[:j] + patch + '\n' + s[j:]
    p.write_text(s, encoding='utf-8')
print('FB156 applied')
