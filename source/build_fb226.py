"""FB226 (18 Dec 2026, Hamza): writes source/fb226.patch.html = fb226.src.html + the embed galaxy page
(source/fb226_galaxy.page.html, written by build_galaxy_explorer.py) as a JSON string. Called by build_v2.py."""
import json, pathlib
here = pathlib.Path(__file__).parent
def build():
    page = (here / 'fb226_galaxy.page.html').read_text(encoding='utf-8')
    src = (here / 'fb226.src.html').read_text(encoding='utf-8')
    assert src.count('/*@G8PAGE@*/') == 1
    js = src.split('<script id="fb226js">', 1)[1].rsplit('</script>', 1)[0]
    assert '</script' not in js.lower()
    out = src.replace('/*@G8PAGE@*/', json.dumps(page, ensure_ascii=False).replace('</', '<\\/'), 1)
    (here / 'fb226.patch.html').write_text(out, encoding='utf-8')
    return out
if __name__ == '__main__':
    print('fb226.patch.html', len(build().encode()) // 1024, 'KB')
