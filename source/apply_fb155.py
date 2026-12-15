"""FB155 · 15 Dec 2026 (Hamza): collapsible business system rail; expanded = rounded canvas card on the shell, collapsed = full-bleed canvas.
The links card keeps its own collapse button. Injects fb155.patch.html before </body> of Codona_Prototype_final.html. Idempotent.
Usage: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 apply_fb154.py && python3 apply_fb155.py && python3 build_flat_light.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent
p = here / 'Codona_Prototype_final.html'
s = p.read_text(encoding='utf-8')
s = re.sub(r'<style id="fb155">.*?</script>\n?', '', s, flags=re.S)
patch = (here / 'fb155.patch.html').read_text(encoding='utf-8')
j = s.rfind('</body>')
s = s[:j] + patch + '\n' + s[j:]
p.write_text(s, encoding='utf-8')
print('FB155 applied')
