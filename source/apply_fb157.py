"""FB157 · 15 Dec 2026 (Hamza): Codona V2 round 2 (gated by html.cv2): top bar solid, account card when collapsed, menu counts right,
no folding headings, rounded rows, V2 light mode (v3 colours), Untitled UI icon swap (html.uui only, data in fb157_uui_icons.js).
Idempotent: inserts fb157_uui_icons.js + fb157.patch.html before </body> of Codona, after FB156.
Chain: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 apply_fb154.py && python3 apply_fb155.py && python3 apply_fb156.py && python3 apply_fb157.py && python3 build_flat_light.py && python3 build_v2.py && python3 apply_fb156_es.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent
p = here / 'Codona_Prototype_final.html'; s = p.read_text(encoding='utf-8')
s = re.sub(r'<script id="fb157icons">.*?</script>\n?', '', s, flags=re.S)
s = re.sub(r'<script id="fb158icons">.*?</script>\n?', '', s, flags=re.S)
s = re.sub(r'<style id="fb157">.*?<script id="fb157js">.*?</script>\n?', '', s, flags=re.S)
icons = '<script id="fb157icons">' + (here / 'fb157_uui_icons.js').read_text(encoding='utf-8') + '</script>\n'
# FB158: Hugeicons Stroke Rounded set for the html.hgi tab
icons += '<script id="fb158icons">' + (here / 'fb158_hgi_icons.js').read_text(encoding='utf-8') + '</script>\n'
patch = (here / 'fb157.patch.html').read_text(encoding='utf-8')
j = s.rfind('</body>')
s = s[:j] + icons + patch + '\n' + s[j:]
p.write_text(s, encoding='utf-8')
print('FB157 applied')
