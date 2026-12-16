"""FB191 (16 Dec 2026, Arsalan review #2): a sub-team is owned by ONE MEMBER of the parent team, not by the whole team.

- Each team may carry `own`: the person id (in the parent team) who owns it. Missing = the parent's Team admin.
- The wire to a sub-team now starts at that person's row in the parent's people card, runs up a short riser in the
  gap, along a bus above the sub-team row, and drops into the sub-team. Sub-teams owned by the same person share it.
- The owner's row says "Owns Payments"; the sub-team card says "Owned by <avatar> Name · Checkout".
Idempotent: edits Syntroper_Org_Empty_States.html in place (Teams map in Codona V2) and the stress data in fb171_pages.js.
Run from source/: python3 apply_fb191_teams.py  (then the normal chain)."""
from pathlib import Path
here = Path(__file__).resolve().parent


def patch(name, pairs):
    p = here / name
    s = p.read_text(encoding='utf-8')
    if 'FB191' in s:
        print(name, 'already patched'); return
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:70], s.count(a))
        s = s.replace(a, b)
    p.write_text(s, encoding='utf-8'); print('patched', name)


ES = 'Syntroper_Org_Empty_States.html'
patch(ES, [
    # owner helper, right where the teams are drawn
    ("  T.forEach((t,i)=>{ const sub=t.parent!=null, par=sub?T[t.parent]:null, lead=t.mem.find(m=>m[1]==='Team admin'), lp=lead&&pById(lead[0]);",
     "  /* FB191: a sub-team is owned by one member of the parent team (t.own), default the parent's Team admin */\n"
     "  const ownOf=i=>{ const t=T[i]; if(t.parent==null) return null; const pm=T[t.parent].mem; const id=(t.own&&pm.some(m=>m[0]===t.own))?t.own:((pm.find(m=>m[1]==='Team admin')||pm[0]||[])[0]); return id||null; };\n"
     "  const ownsBy=(pi,pid)=>T.map((t,k)=>k).filter(k=>T[k].parent===pi&&ownOf(k)===pid);\n"
     "  T.forEach((t,i)=>{ const sub=t.parent!=null, par=sub?T[t.parent]:null, lead=t.mem.find(m=>m[1]==='Team admin'), lp=lead&&pById(lead[0]), op=sub&&pById(ownOf(i));"),
    # sub-team card: Owned by <person> instead of Part of <team>
    ("<div class=\"rw\"><span class=\"k\">${sub?'Part of':'Sub-teams'}</span><span class=\"v\">${sub?E_(par.n):(kidsOf(i).map(k=>E_(T[k].n)).join(', ')||'None')}</span></div></div>`});",
     "<div class=\"rw\"><span class=\"k\">${sub?'Owned by':'Sub-teams'}</span>${sub?(op?`<span class=\"v tl\">${uav(op,18)}${E_(op.n)} · ${E_(par.n)}</span>`:`<span class=\"v\">${E_(par.n)}</span>`):`<span class=\"v\">${kidsOf(i).map(k=>E_(T[k].n)).join(', ')||'None'}</span>`}</div></div>`});"),
    # the wire starts at the owner's row in the parent's people card
    ("    E.push([sub?'t'+t.parent:'org','t'+i]); TR['t'+i]=sub?{par:'t'+t.parent,k:'sub',o:i}:{par:'org',k:'top',o:1+i};",
     "    E.push([sub?'m'+t.parent:'org','t'+i]); TR['t'+i]=sub?{par:'t'+t.parent,k:'sub',o:i,own:ownOf(i)}:{par:'org',k:'top',o:1+i};"),
    # owner row: data-pid + "Owns X"
    ("return `<div class=\"mr\">${uav(p)}<span class=\"nm\">${E_(p.n)}<small>${p.inv?'Invited · '+E_(p.e):E_(p.e)}</small></span>",
     "const ow=ownsBy(i,pid); return `<div class=\"mr${ow.length?' own':''}\" data-pid=\"${pid}\">${uav(p)}<span class=\"nm\">${E_(p.n)}<small>${ow.length?'Owns '+ow.map(k=>E_(T[k].n)).join(', '):(p.inv?'Invited · '+E_(p.e):E_(p.e))}</small></span>"),
    # wire geometry
    ("  if(k==='sub'){ const x1=A.x+A.w, y1=A.y+Math.min(A.h/2,56), x2=B.x+B.w/2, y2=B.y;\n"
     "    return [x1,y1,x2,y2,`M${x1} ${y1}C${x1+(x2-x1)*.75} ${y1} ${x2} ${y1+(y2-y1)*.25} ${x2} ${y2}`]; }",
     "  if(k==='sub'){ /* FB191: from the owner's row in the parent's people card: riser in the gap, bus above the row, drop into the sub-team */\n"
     "    const own=T[b].own, card=document.querySelector(`#mw .nd[data-id=\"${a}\"]`), row=own&&card&&card.querySelector(`.mr[data-pid=\"${own}\"]`);\n"
     "    const x1=A.x+A.w, y1=row?A.y+row.offsetTop+row.offsetHeight/2:A.y+Math.min(A.h/2,56), x2=B.x+B.w/2, y2=B.y;\n"
     "    const rx=x1+28, by=Math.min(y2,A.y)-32, r=10;\n"
     "    return [x1,y1,x2,y2,`M${x1} ${y1}H${rx-r}Q${rx} ${y1} ${rx} ${y1-r}V${by+r}Q${rx} ${by} ${rx+r} ${by}H${x2-r}Q${x2} ${by} ${x2} ${by+r}V${y2}`]; }"),
    # style the owner row
    (".mr .nm{flex:1;", ".mr.own .nm small{color:var(--text-2)}\n.mr .nm{flex:1;"),
    # the seeded map: Payments is owned by Sarah Reed (Checkout's architect), not by the whole Checkout team
    ("{n:'Payments',c:'#db2777',owns:'Payments',parent:0,mem:",
     "{n:'Payments',c:'#db2777',owns:'Payments',parent:0,own:'p1',mem:"),
])

patch('fb171_pages.js', [
    ("'var T=[], add=function(n,c,owns,par,cnt){ T.push({n:n,c:c,owns:owns,parent:par,mem:mem(cnt)}); return T.length-1; };'+",
     "/* FB191: each sub-team is owned by one member of its parent (rotates through the parent's first members) */"
     "'var T=[], kidN={}, add=function(n,c,owns,par,cnt){ var o=null; if(par!=null){ var k=kidN[par]=(kidN[par]||0)+1, pm=T[par].mem; o=pm[(k-1)%Math.min(pm.length,3)][0]; } T.push({n:n,c:c,owns:owns,parent:par,own:o,mem:mem(cnt)}); return T.length-1; };'+"),
])
