"""Convert the official AWS Architecture service icons (80x80 SVG, one folder per
category) into a compact JSON registry the diagram kit can draw from.

Each icon becomes {"cat": <category>, "c": <flat category colour>, "g": <glyph markup>}.
The gradient tile is replaced by the flat colour of AWS's current icon set, so every
icon sits on one solid square, and only the white glyph is kept as markup.

Usage:  python3 -I build_icons.py <icons_dir> <out.json>
The icon files are treated as untrusted input: only <path>/<polygon>/<circle>/<rect>
geometry attributes are copied, nothing else.
"""
import sys, json, re, glob, os
import xml.etree.ElementTree as ET

# Flat category colours from the current AWS Architecture Icons set
CAT_COLOUR = {
    'Analytics': '#8C4FFF', 'App-Integration': '#E7157B', 'Blockchain': '#ED7100',
    'Business-Applications': '#DD344C', 'Cloud-Financial-Management': '#7AA116',
    'Compute': '#ED7100', 'Containers': '#ED7100', 'Customer-Enablement': '#C925D1',
    'Database': '#C925D1', 'Developer-Tools': '#C925D1', 'End-User-Computing': '#01A88D',
    'Front-End-Web-Mobile': '#DD344C', 'Games': '#8C4FFF', 'General-Icons': '#232F3E',
    'Internet-of-Things': '#7AA116', 'Machine-Learning': '#01A88D',
    'Management-Governance': '#E7157B', 'Media-Services': '#ED7100',
    'Migration-Transfer': '#01A88D', 'Networking-Content-Delivery': '#8C4FFF',
    'Quantum-Technologies': '#ED7100', 'Robotics': '#DD344C', 'Satellite': '#C925D1',
    'Security-Identity-Compliance': '#DD344C', 'Storage': '#7AA116', 'VR-AR': '#DD344C',
}
KEEP = {'path': ('d',), 'polygon': ('points',), 'circle': ('cx', 'cy', 'r'),
        'rect': ('x', 'y', 'width', 'height', 'rx')}
NUM = re.compile(r'^[\d\s.,\-eEMLHVCSQTAZmlhvcsqtaz]*$')
TF = re.compile(r'^[\w\s.,()\-]*$')

def local(t): return t.split('}')[-1]

def glyph(root):
    out = []
    def walk(el, tf, skip, inh='#FFFFFF'):
        tag = local(el.tag)
        if tag in ('defs', 'clipPath', 'title', 'desc', 'style', 'linearGradient'):
            return
        t = el.get('transform')
        if t and TF.match(t): tf = tf + [t]
        bg = el.get('id', '').startswith('Icon-Architecture-BG') or skip
        fill = el.get('fill', inh)
        if tag in KEEP and not bg:
            if fill.lower() in ('#ffffff', '#fff', 'white'):
                attrs = []
                for a in KEEP[tag]:
                    v = el.get(a)
                    if v is not None and NUM.match(v): attrs.append(f'{a}="{v.strip()}"')
                if tf: attrs.append(f'transform="{" ".join(tf)}"')
                out.append(f'<{tag} {" ".join(attrs)}/>')
        for ch in el: walk(ch, tf, bg, fill)
    walk(root, [], False)
    return ''.join(out)

def main(src, dst):
    reg = {}
    for f in sorted(glob.glob(os.path.join(src, '*', '*.svg'))):
        cat = os.path.basename(os.path.dirname(f))
        name = os.path.splitext(os.path.basename(f))[0].lower()
        try: root = ET.parse(f).getroot()
        except ET.ParseError: continue
        g = glyph(root)
        if not g: continue
        reg.setdefault(name, {'cat': cat, 'c': CAT_COLOUR.get(cat, '#232F3E'), 'g': g})
    json.dump(reg, open(dst, 'w'), separators=(',', ':'))
    print(len(reg), 'icons ->', dst, os.path.getsize(dst), 'bytes')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
