"""Ingest figma_execute dsTree results (saved tool-result files) into source/ds_docs/figma/<setId>.json + icons.json"""
import json, sys, glob, os, re
here = os.path.dirname(os.path.abspath(__file__))
outd = os.path.join(here, 'figma')
icons_path = os.path.join(outd, 'icons.json')
icons = json.load(open(icons_path)) if os.path.exists(icons_path) else {}
for f in sys.argv[1:]:
    raw = json.load(open(f))
    r = raw['result']
    r = json.loads(r.strip()) if isinstance(r, str) else r
    for s in r.get('sets', []):
        if 'err' in s: print('ERR', s); continue
        json.dump(s, open(os.path.join(outd, s['id'].replace(':', '-') + '.json'), 'w'), separators=(',', ':'))
        print('set', s['id'], s['name'], len(s['v']), 'partial' if s.get('partial') else '')
    for k, v in r.get('icons', {}).items():
        svg = v['svg']
        if not svg.startswith('PNG:'):
            svg = re.sub(r'\s*\n\s*', '', svg).replace(' xmlns="http://www.w3.org/2000/svg"', '')
        v['svg'] = svg
        icons[k] = v
    print('stats', r.get('stats'))
json.dump(icons, open(icons_path, 'w'), separators=(',', ':'))
print('icons total', len(icons), os.path.getsize(icons_path))
