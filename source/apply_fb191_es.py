"""FB191 (16 Dec 2026, Arsalan review #2) — V2 empty cards.
- Floating setup cards get "Skip" plus a "Don't show me again" checkbox. Skip hides them for this visit;
  ticked, they are gone for good and a toast says where to finish later (Integrations, Teams).
- Copy: "Connect your source of truth" becomes two plain steps: "Connect your codebases" and
  "Connect your cloud environments" (card titles and walkthrough).
- Neon green instead of the flat #34C759 (same neon as the FB187 sidebar: #1FF2A0 dark / #00A86B light).
- Cards line up at the top: the Complete pill no longer pushes the art down, buttons sit on one line.
Idempotent edit of fb163_es.src.html. Run from source/, then the normal chain."""
from pathlib import Path
p = Path(__file__).resolve().parent / 'fb163_es.src.html'
s = p.read_text(encoding='utf-8')
if 'FB191' in s:
    print('already patched'); raise SystemExit
R = [
    ("--es-ok:#34C759;--es-ok-sub:rgba(52,199,89,.16);--es-ok-t:#B3EFBD;",
     "--es-ok:#1FF2A0;--es-ok-sub:rgba(31,242,160,.14);--es-ok-t:#1FF2A0;"),
    ("  --es-ok-t:#00400B;", "  --es-ok:#00A86B;--es-ok-sub:rgba(0,168,107,.12);--es-ok-t:#00704A;"),
    (".es-top{display:flex;align-items:center;justify-content:space-between}",
     ".es-top{display:flex;align-items:center;justify-content:space-between}\n"
     "/* FB191: cards line up at the top; the Complete pill floats in the corner, buttons share one baseline */\n"
     ".es-gc{position:relative}.es-gc .es-top{position:absolute;top:16px;right:16px}.es-gc>.es-btn.blk{margin-top:auto}.es-cards{align-items:stretch}\n"
     "#esFloat .es-skip{display:flex;align-items:center;justify-content:space-between;gap:8px;height:40px;padding:4px 4px 4px 14px;border-radius:9999px;background:var(--es-float);box-shadow:var(--es-sh);font:500 12px/18px var(--es-font);color:var(--es-t2)}\n"
     "#esFloat .es-skip label{display:flex;align-items:center;gap:8px;cursor:pointer}\n"
     "#esFloat .es-skip input{appearance:none;width:16px;height:16px;margin:0;border-radius:5px;box-shadow:inset 0 0 0 1.5px var(--es-bd2);display:grid;place-items:center;cursor:pointer}\n"
     "#esFloat .es-skip input:checked{background:var(--es-pri);box-shadow:none}\n"
     "#esFloat .es-skip input:checked::after{content:'';width:8px;height:4px;border:2px solid var(--es-pri-t);border-top:0;border-right:0;transform:translateY(-1px) rotate(-45deg)}"),
    ("['code','01','Map your code','Connect GitHub, choose repositories and run your first scan.'",
     "['code','01','Connect your codebases','Connect GitHub, choose repositories and run your first scan.'"),
    ("['cloud','02','Add cloud resources',", "['cloud','02','Connect your cloud environments',"),
    ("G.push(['code','Map your code','git-branch-01',", "G.push(['code','Connect your codebases','git-branch-01',"),
    ("G.push(['cloud','Add cloud resources','cloud-01',", "G.push(['cloud','Connect your cloud environments','cloud-01',"),
    # skip row under the floating cards
    ("        '<button type=\"button\" class=\"es-btn '+(g[0]==='code'?'pri':'sec')+' blk\" data-es=\"'+g[4]+'\">'+(g[4]==='gh'?GH:'')+g[5]+'</button></div></div></section>'; }).join(''); }",
     "        '<button type=\"button\" class=\"es-btn '+(g[0]==='code'?'pri':'sec')+' blk\" data-es=\"'+g[4]+'\">'+(g[4]==='gh'?GH:'')+g[5]+'</button></div></div></section>'; }).join('')+\n"
     "      '<div class=\"es-skip\"><label><input type=\"checkbox\" id=\"esNoMore\">Don’t show me again</label><button type=\"button\" class=\"es-btn es-gh\" data-es=\"fskip\">Skip</button></div>'; }"),
    ("var f=(codeOK()||cloudOK())&&!(em&&onGalaxy())?floatHTML():'';",
     "var f=(codeOK()||cloudOK())&&!(em&&onGalaxy())&&!E.fgone?floatHTML():'';"),
    ("    if(a==='fshut'){ E.fshut=!E.fshut; lastF=''; paint(); return; }",
     "    if(a==='fshut'){ E.fshut=!E.fshut; lastF=''; paint(); return; }\n"
     "    if(a==='fskip'){ var nm=$('#esNoMore'), forever=!!(nm&&nm.checked); E.fgone=forever?'forever':'visit'; lastF=''; paint();\n"
     "      toast(forever?'Setup cards hidden for good. Connect cloud from Integrations and invite people from Teams.':'Setup cards hidden for now. They come back next time you open Square.'); return; }"),
    # walkthrough: two plain steps instead of "source of truth"
    ("  var SRC={guided:'#esL .es-card[data-i=\"0\"]',cards:'#esgc-code, #esgc-cloud'}[MODE],",
     "  var SRC={guided:'#esL .es-card[data-i=\"0\"]',cards:'#esgc-code'}[MODE], CLD={guided:'#esL .es-card[data-i=\"0\"]',cards:'#esgc-cloud'}[MODE],"),
    ("      {s:SRC,art:'code',t:'Connect your source of truth',p:'Connect GitHub for your code and AWS or Azure for your cloud. Syntroper reads them to draw the Galaxy and its workloads.',pad:10,r:28},",
     "      {s:SRC,art:'code',t:'Connect your codebases',p:'Connect GitHub and pick the repositories that run this business system. Syntroper reads them to draw the Galaxy.',pad:10,r:28},\n"
     "      {s:CLD,art:'cloud',t:'Connect your cloud environments',p:'Connect AWS or Azure to see where your services run. Workloads and snapshots open once a cloud account is connected.',pad:10,r:28},"),
]
for a, b in R:
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
p.write_text(s, encoding='utf-8')
print('patched fb163_es.src.html')
