"""FB156 · 15 Dec 2026 (Hamza): Empty state · Map. The organization and the business system are one card; the map is filled in
with 15 people and 3 teams (Payments under Checkout), each with its people stacked under it. Idempotent edits on Syntroper_Org_Empty_States.html.
Usage: cd source && python3 apply_fb156_es.py   (then build_index.py)"""
import re, pathlib
here = pathlib.Path(__file__).parent
p = here / 'Syntroper_Org_Empty_States.html'
s = p.read_text(encoding='utf-8')
MARK = '/* FB156 · 15 Dec 2026 (Hamza): the organization IS the business system.'
js = (here / 'fb156_es_map.js').read_text(encoding='utf-8')
if MARK in s:   # replace a previous FB156 block
    a = s.index(MARK); b = s.index('const E_=s=>E(s);', a)
    s = s[:a] + js + s[b:]
else:
    a = s.index('function mapNodes(){'); b = s.index('const E_=s=>E(s);', a)
    s = s[:a] + js + s[b:]

EDITS = [
    ("const people=()=>[{id:'me',n:ME.n,e:ME.e,role:'Super admin',c:ME.c}].concat(ST.set.invited.map(p=>Object.assign({inv:1},p)));",
     "const people=()=>[{id:'me',n:ME.n,e:ME.e,role:'Super admin',c:ME.c}].concat(ST.set.members||[]).concat(ST.set.invited.map(p=>Object.assign({inv:1},p)));   /* FB156: + members who already joined */"),
    ("ME.id='me'; ME.c=['#b3efbd','#00400b'];",
     "ME.id='me'; ME.c=['#b3efbd','#00400b'];\nconst fresh2=()=>{ const s=fresh(); return MODE==='map'?seedMap(s):s; };   /* FB156: the map starts filled in */\nif(MODE==='map') seedMap(ST);"),
    ("{k:'invite',t:'Invite people',d:ST.set.invited.length?`${ST.set.invited.length} invited`:'Each person joins a team with a role',done:ST.set.invited.length>0},",
     "{k:'invite',t:'Invite people',d:(ST.set.members||[]).length?`${(ST.set.members||[]).length+ST.set.invited.length} people`:ST.set.invited.length?`${ST.set.invited.length} invited`:'Each person joins a team with a role',done:ST.set.invited.length>0||(ST.set.members||[]).length>0},"),
    ("MSEL='n:t'+v; Z.user=true; paint(); const i=$('#amQ'); if(i) i.focus({preventScroll:true}); ensureVisible('t'+v); },",
     "MSEL='n:m'+v; Z.user=true; paint(); const i=$('#amQ'); if(i) i.focus({preventScroll:true}); ensureVisible('m'+v); },"),
    ("function layout(){ const mw=$('#mw'); let y=0; [0,1,2].forEach(r=>{",
     "function layout(){ const mw=$('#mw'); let y=0; [0,1,2,3].forEach(r=>{"),
    # FB157: tree layout (fb156_es_map.js treeLayout / wireFor). A second layout() declared after the first one wins.
    ("function box(id){ const el=$('#mw')",
     "function layout(){ if(MODE==='map'&&typeof treeLayout==='function') return treeLayout(); const mw=$('#mw'); let y=0; [0,1,2,3].forEach(r=>{ const L=[...mw.querySelectorAll(`.nd[data-row=\"${r}\"]`)]; if(!L.length) return; L.forEach(el=>el.style.top=y+'px'); y+=Math.max(...L.map(el=>el.offsetHeight))+96; }); }   /* FB157 */\nfunction box(id){ const el=$('#mw')"),
    ("    else { x1=A.x+A.w/2; y1=A.y+A.h; x2=B.x+B.w/2; y2=B.y; d=curve(x1,y1,x2,y2); }",
     "    else if(typeof wireFor==='function'&&MODE==='map'){ [x1,y1,x2,y2,d]=wireFor(a,b,A,B); }\n    else { x1=A.x+A.w/2; y1=A.y+A.h; x2=B.x+B.w/2; y2=B.y; d=curve(x1,y1,x2,y2); }"),
    ("<b>Build Square’s map</b><small>${d} of 6 set up · you’re Super admin</small>",
     "<b>Square’s map</b><small>${people().length} people · ${ST.set.teams.length} teams · you’re Super admin</small>"),
    ("Start with a business system. Teams get access to business systems and people join teams; both can wait. Click a card to see what it connects to.",
     "Square is the organization and its business system in one. Teams own parts of it and can sit under other teams; people join teams with a role. Click a card to see what it connects to."),
]
for old, new in EDITS:
    if new in s:
        continue
    assert s.count(old) >= 1, old[:70]
    s = s.replace(old, new)
s = s.replace('ST=fresh(); OB=0;', 'ST=fresh2(); OB=0;').replace('ST=fresh(); OB=1;', 'ST=fresh2(); OB=1;')

CSS = """<style id="fb156es">
/* FB156 · org card holds the business system; people lists; a team's people stacked under it */
.nd .osep{padding:8px 8px 2px;font:600 10.5px/14px var(--font);letter-spacing:.04em;text-transform:uppercase;color:var(--text-3)}
.nd .rows.plist{max-height:300px;overflow:auto;scrollbar-width:thin}
.nd .rw .v.tl{display:inline-flex;align-items:center;gap:6px}
.nd.stk .hdr{gap:10px}
.nd.stk .avs{display:inline-flex;align-items:center;flex:none}
.nd.stk .avs .uav{box-shadow:0 0 0 2px var(--panel)}
.nd.stk .avs .uav+.uav,.nd.stk .avs .more5{margin-left:-7px}
.nd.stk .avs .more5{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 4px;border-radius:12px;background:var(--surface-strong);color:var(--text-2);font:600 10.5px/1 var(--font);box-shadow:0 0 0 2px var(--panel)}
.nd.stk .hdr .btn.sm{flex:none;height:26px;padding:0 9px;font-size:12px}
.nd.stk .mlist{margin:0 8px 8px;padding:4px;border-radius:10px;background:var(--canvas);display:grid;gap:2px}
/* one business system per organization: the rail shows the organization only */
#rail .t:has(.lg.bs){display:none}
</style>
"""
s = re.sub(r'<style id="fb156es">.*?</style>\n?', '', s, flags=re.S)
s = s.replace('</head>', CSS + '</head>', 1)
p.write_text(s, encoding='utf-8')
print('FB156 empty state map applied')
