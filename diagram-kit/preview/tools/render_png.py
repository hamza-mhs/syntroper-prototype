"""Debug raster of a World dump (geometry only, not the final styling).
   DUMP=1 node tools/qa.js aws && python3 tools/render_png.py aws out.png [scale] [x0 y0 x1 y1]"""
import json, sys, cairo
name, out = sys.argv[1], sys.argv[2]
sc = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
W = json.load(open(f'/tmp/dk_{name}.json'))
xs = [n['x'] for n in W['nodes']] + [g['x'] for g in W['groups']] + [l['x'] for l in W['lanes']]
ys = [n['y'] for n in W['nodes']] + [g['y'] for g in W['groups']] + [l['y'] for l in W['lanes']]
xe = [n['x'] + n['w'] for n in W['nodes']] + [g['x'] + g['w'] for g in W['groups']] + [l['x'] + l['w'] for l in W['lanes']]
ye = [n['y'] + n['h'] for n in W['nodes']] + [g['y'] + g['h'] for g in W['groups']] + [l['y'] + l['h'] for l in W['lanes']]
for e in W['edges']:
    for x, y in e['pts'] or []: xs.append(x); ys.append(y); xe.append(x); ye.append(y)
x0, y0, x1, y1 = min(xs) - 40, min(ys) - 40, max(xe) + 40, max(ye) + 40
if len(sys.argv) > 7: x0, y0, x1, y1 = map(float, sys.argv[4:8])
S = cairo.ImageSurface(cairo.FORMAT_RGB24, int((x1 - x0) * sc), int((y1 - y0) * sc))
c = cairo.Context(S); c.set_source_rgb(0, 0, 0); c.paint(); c.scale(sc, sc); c.translate(-x0, -y0)
def hexc(h, a=1):
    if not h or not h.startswith('#'): return (.57, .58, .61, a)
    h = h[1:]; return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4)) + (a,)
c.select_font_face('DejaVu Sans')
for l in W['lanes']:
    c.set_source_rgba(.05, .05, .06, 1); c.rectangle(l['x'], l['y'], l['w'], l['h']); c.fill_preserve(); c.set_source_rgba(.17, .18, .2, 1); c.set_line_width(1); c.stroke()
    if l.get('label'): c.set_source_rgba(.7, .7, .74, 1); c.set_font_size(12); c.move_to(l['x'] + 8, l['y'] + 18); c.show_text(l['label'])
for g in sorted(W['groups'], key=lambda g: g.get('depth', 0)):
    c.set_source_rgba(*hexc(g.get('tone'))); c.set_line_width(1.3)
    c.set_dash([6, 5] if g.get('dash') else [])
    c.rectangle(g['x'], g['y'], g['w'], g['h']); c.stroke(); c.set_dash([])
    c.set_font_size(12); c.move_to(g['x'] + 36, g['y'] + 19); c.show_text((g.get('label') or '') + '  ' + (g.get('sub') or ''))
for e in W['edges']:
    if not e['pts']: continue
    if e['implicit']: c.set_source_rgba(.35, .55, .9, .55)
    else: c.set_source_rgba(.62, .63, .67, 1)
    c.set_line_width(1.4); c.set_dash([2, 4] if e.get('style') in ('event',) else ([5, 4] if e.get('style') in ('return', 'suggested') else []))
    p = e['pts']; c.move_to(*p[0])
    for q in p[1:]: c.line_to(*q)
    c.stroke(); c.set_dash([])
    if not e.get('noArrow'):
        (ax, ay), (bx, by) = p[-2], p[-1]; import math
        L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L
        c.move_to(bx, by); c.line_to(bx - ux * 9 - uy * 4.5, by - uy * 9 + ux * 4.5); c.line_to(bx - ux * 9 + uy * 4.5, by - uy * 9 - ux * 4.5); c.close_path(); c.fill()
for e in W['edges']:
    ch = e.get('chip')
    if not ch: continue
    c.set_source_rgba(.07, .08, .09, 1); c.rectangle(ch['x'], ch['y'], ch['w'], ch['h']); c.fill_preserve()
    c.set_source_rgba(.4, .41, .45, 1); c.set_line_width(1); c.stroke()
    c.set_source_rgba(.75, .76, .8, 1); c.set_font_size(10); c.move_to(ch['x'] + 7, ch['y'] + 14); c.show_text(e['label'] or '')
for n in W['nodes']:
    c.new_path(); c.set_source_rgba(.075, .08, .09, 1)
    if n.get('shape') == 'diamond':
        c.move_to(n['x'] + n['w'] / 2, n['y']); c.line_to(n['x'] + n['w'], n['y'] + n['h'] / 2); c.line_to(n['x'] + n['w'] / 2, n['y'] + n['h']); c.line_to(n['x'], n['y'] + n['h'] / 2); c.close_path()
    elif n.get('shape') == 'circle':
        import math; c.new_sub_path(); c.arc(n['x'] + n['w'] / 2, n['y'] + n['h'] / 2, n['w'] / 2, 0, 2 * math.pi)
    else: c.rectangle(n['x'], n['y'], n['w'], n['h'])
    c.fill_preserve(); c.set_source_rgba(*hexc(n.get('rest') or '#50535B')); c.set_line_width(1); c.stroke()
    c.set_source_rgba(.96, .96, .96, 1); c.set_font_size(12); c.move_to(n['x'] + 8, n['y'] + 18); c.show_text((n.get('title') or n['id'])[:40])
    if n.get('sub'): c.set_source_rgba(.57, .58, .61, 1); c.set_font_size(10); c.move_to(n['x'] + 8, n['y'] + 32); c.show_text(str(n['sub'])[:44])
S.write_to_png(out); print(out, S.get_width(), S.get_height())
