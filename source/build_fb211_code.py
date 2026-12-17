"""FB211 · 17 Dec 2026: three code-editor proposals for Hamza to pick from. Not part of the main chain.
Run after the chain (needs ../Codona_V2.html):  python3 build_fb211_code.py
Writes ../Codona_V2_Code_A.html, ../Codona_V2_Code_B.html, ../Codona_V2_Code_Repo.html = Codona_V2.html + fb211_code.patch.html.
Add ?fb211=off to a file to skip the auto-open."""
from pathlib import Path
here = Path(__file__).parent
base = (here.parent / 'Codona_V2.html').read_text(encoding='utf-8')
patch = (here / 'fb211_code.patch.html').read_text(encoding='utf-8')
assert 'id="fb211"' not in base
i = base.rfind('</body>'); assert i > 0
for v, fn, title in (('a', 'Codona_V2_Code_A.html', 'Code editor A'), ('b', 'Codona_V2_Code_B.html', 'Code editor B'), ('repo', 'Codona_V2_Code_Repo.html', 'Code editor · repository')):
    out = base[:i] + '<script>window.FB211=' + repr(v) + '</script>\n' + patch + '\n' + base[i:]
    out = out.replace('<title>', '<title>' + title + ' · ', 1)
    (here.parent / fn).write_text(out, encoding='utf-8')
    print(fn, 'written', len(out) // 1024, 'KB')
