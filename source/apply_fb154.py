"""FB154 · 15 Dec 2026 (Hamza): left tool column (dock + level knob), Miro-style chat (slim input → card → side panel),
breadcrumb list arrow (replaces the list icon after the sidebar title).
Idempotent: string edits to the breadcrumb code (in Codona and in the fb144 patch), then fb154.patch.html before </body> of Codona.
Usage: cd source && python3 apply_fb150.py && python3 apply_fb151.py && python3 apply_fb152.py && python3 apply_fb154.py && python3 build_flat_light.py && python3 build_index.py"""
import re, pathlib
here = pathlib.Path(__file__).parent

# 1 · an item's list crumb ("Use cases") gets its own arrow: the word goes to the list, the arrow opens every item of that kind
PICK_OLD = "  /* a use case's diagram on the Galaxy */"
PICK_NEW = ("  /* FB154 · 15 Dec (Hamza): the crumb of the open item's list gets its own arrow. If you came straight from the Galaxy, the list crumb is added. */\n"
            "  { const sd0=s.side, LN={chan:1,channel:1,uc:2,api:3,ctx:4,int:5,pt:5,ext:5};\n"
            "    if(s.level===0&&sd0&&sd0.v==='item'&&sd0.sel&&LN[sd0.sel.t]!=null){ const n=LN[sd0.sel.t], nm=safe(()=>LAYERS[n].name,null), kd=SELKIND[sd0.sel.t]||'Item';\n"
            "      if(nm){ let k=P.length-1; while(k>0&&P[k].kind!==kd) k--; if(k>0){ const pv=P[k-1]; if(pv.kind==='Galaxy layer'&&pv.t===nm) pv.pick=1; else P.splice(k,0,{t:nm,kind:'Galaxy layer',a:{act:'layer',arg:String(n)},pick:1}); } } } }\n"
            + PICK_OLD)
AP_OLD = "if(P.length===1) P.push({t:s.pk?'Packages':'Contracts',kind:'Section'}); return fin(P); }"
AP_NEW = "if(s.ap&&!s.pk&&P.length>=3) P[P.length-2].pick='rg';   /* FB154: contracts, same arrow */\n    " + AP_OLD
ITEM_OLD = "function item(x,i,cls){ const sb=siblings(x);"
ITEM_NEW = ("/* FB154: a crumb with pick gets a separate arrow button. It carries .ld-tree so the FB150 list popup (search, current item ticked) opens from it. */\n"
            "function item(x,i,cls){ const h=item0(x,i,cls); if(!x.pick) return h;\n"
            "  return h+`<button type=\"button\" class=\"${cls} pb-pick ld-tree\" ${x.pick==='rg'?'data-ldk=\"rg\"':''} aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-label=\"All ${X(x.t.toLowerCase())}\" title=\"All ${X(x.t.toLowerCase())}\"><span class=\"pb-dd\">${DOWN}</span></button>`; }\n"
            "function item0(x,i,cls){ const sb=siblings(x);")

EDITS = [(PICK_OLD, PICK_NEW), (AP_OLD, AP_NEW), (ITEM_OLD, ITEM_NEW)]
for fn in ['Codona_Prototype_final.html', 'fb144_breadcrumb_options.patch.html']:
    p = here / fn; s = p.read_text(encoding='utf-8')
    for old, new in EDITS:
        if new in s:
            continue
        assert s.count(old) == 1, (fn, old[:60])
        s = s.replace(old, new)
    if fn == 'Codona_Prototype_final.html':
        s = re.sub(r'<style id="fb154">.*?</script>\n?', '', s, flags=re.S)
        patch = (here / 'fb154.patch.html').read_text(encoding='utf-8')
        j = s.rfind('</body>')
        s = s[:j] + patch + '\n' + s[j:]
    p.write_text(s, encoding='utf-8')
print('FB154 applied')
