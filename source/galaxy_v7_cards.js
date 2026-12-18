/* Galaxy V7 · Cards — FB220 (18 Dec 2026, Hamza). Runs AFTER galaxy_v7.js in the same page. It drives the real V7 engine
   (summary(), select(), the health and colour panels) for one example of every layer, in both lenses, and lays the output
   out as a gallery. Nothing here is drawn by hand: change galaxy_v7.js, rebuild, and this page shows the new cards.
   Snapshots are static (buttons inside them don't work); the trigger line says where each one appears in V7. */
(function(){
const OUT=[],esc8=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')
const noIds=h=>h.replace(/\sid="[^"]*"/g,'')
const tipOf=it=>summary(it)+'<div class="note">Click to select and explore</div>'
const peekOf=(it,p)=>summary(it)+'<div class="note">Peeking · let go of Shift to return to '+esc(p.name.split(' · ')[0])+'</div>'
const panelOf=fn=>{fn();return noIds(panel.innerHTML)}
/* one example per layer, picked again after each lens switch (render() rebuilds the items) */
const P={
  app:()=>appItem['Service desk'],
  persona:()=>perItem['Support agent'],
  ctx:()=>CTX['Support'],
  ucL:()=>(UCS.find(u=>u.name==='Check shipment')||UCS.find(u=>u.links.length)).item,
  api:()=>(UCS.find(u=>u.name==='Check shipment')||UCS.find(u=>u.links.length)).apiItem,
  pt0:()=>items.find(n=>n.layer===4&&n.links[0].type===0&&n.links[0].level===2)||items.find(n=>n.layer===4&&n.links[0].type===0),
  pt1:()=>items.find(n=>n.layer===4&&n.links[0].type===1&&n.name.includes(' · In · ')),
  pt2:()=>items.find(n=>n.layer===4&&n.links[0].type===2),
  in0:()=>items.find(n=>n.layer===5&&n.links[0].type===0&&n.links[0].level===1)||items.find(n=>n.layer===5&&n.links[0].type===0),
  in1:()=>items.find(n=>n.layer===5&&n.links[0].type===1),
}
const HOVER=[
 ['h-persona','Actor persona','Hover the outermost arc (r 505) or its label.','persona','Broad card: sentence, Channel apps + Teams serving them, 3 metrics, then one connection (the most affected).'],
 ['h-app','Channel app','Hover an app’s orbit line (r 452–487). Hovering a dot on that line gives the use case card instead.','app','Broad card: sentence, Owned by + Teams behind it, 3 metrics, one connection.'],
 ['h-ctx','Bounded context','Hover the context arc or its name (r 264–296).','ctx','Broad card with the longest facts list (Owned by, Stack, Strategic + reason, Runtime, Personas, Channel apps), metrics, one connection.'],
 ['h-ucl','Use case · with integrations','Hover the use-case name, its tick, or its dot on an app line.','ucL','Narrow card: facts (persona, apps, context, team, API, stack), then the connection block. Performance adds Attempts / Failures / Success.'],
 ['h-api','API','Hover the short white tick at r 315, inside the use-case ring.','api','Same card as the use case (title = method + path). Hard to hit: the target is a 13-unit arc.'],
 ['h-pt0','Integration point · API call','Hover an end dot on the API calls ring (Structure) or a spoke (Performance).','pt0','Sender / Receivers facts + connection block. Title is “Context · Out” or “Context · In”.'],
 ['h-pt1','Integration point · Event','Hover an end dot on the Events ring.','pt1','Same format; the request line reads “Event …” and the reply counts subscribers.'],
 ['h-pt2','Integration point · Partner API','Hover an end dot on the Partner APIs ring.','pt2','Same format; the receiver is an external partner.'],
 ['h-in0','Integration','Hover the small white dot that sits on the sender’s end of a route.','in0','Same as an integration point, but the title is the use case name.'],
]
const PANELS=[
 ['p-legend','How to read this','Opens on load, and from the “How to read this” link under the search.',()=>$('howto').click(),'Legend card (galaxy_legends.py · LG.V7).',true],
 ['p-persona','Selected actor persona','Click a persona arc, or pick one in search / a list.',()=>select(P.persona(),false,'keep'),'Actions (pin, Close) + the hover card body + degree key + “Explore N use cases” + All connections.'],
 ['p-app','Selected channel app','Click an app’s orbit line.',()=>select(P.app(),false,'keep'),'Same format as the persona panel.'],
 ['p-ctx','Selected bounded context','Click a context arc or name, or “Explore Messaging ↗”.',()=>select(P.ctx(),false,'keep'),'Same format; use-case list has no context tags.'],
 ['p-ucl','Selected use case','Click a use-case name / tick, or a dot on an app line.',()=>select(P.ucL(),false,'keep'),'Hover card body + degree key + All connections.'],
 ['p-api','Selected API','Click the API tick.',()=>select(P.api(),false,'keep'),'Same as the use-case panel.'],
 ['p-pt','Selected integration point','Click an end dot / spoke.',()=>select(P.pt0(),false,'keep'),'Hover card body + degree key + “Triggered by” + Follow the route (sender, receivers).'],
 ['p-in','Selected integration','Click the sender-end dot, or a row in any “All connections” list.',()=>select(P.in1(),false,'keep'),'Same as the integration point panel.'],
 ['p-back','Any panel after following a link','Click a row inside a panel (a use case, a connection, a route stop). ← Back appears.',()=>{select(P.ctx(),false,'keep');go(P.ucL())},'Same panel, with ← Back in the actions row.'],
 ['p-h','Health list','Click a health line in the left aside (“3 obsolete contexts” / “12 near SLA”).',()=>$('healthList').children[1].click(),'Close + small label + title + rows. Structure lists contexts, Performance lists connections.'],
 ['p-cols','Colours','The three-dot button next to ◐, top right.',()=>$('cols').click(),'Hex inputs, Reset. Same in both lenses.',true],
]
function grab(){let lensOut={}
  for(let L of ['s','p']){setLens(L);let o={}
    for(let [id,,,pk] of HOVER)o[id]=tipOf(P[pk]())
    o['h-peek']=peekOf(P.ucL(),P.ctx())
    for(let [id,,,fn] of PANELS)o[id]=panelOf(fn)
    q.value='pay';search();o['l-search']=noIds($('results').innerHTML);q.value='';$('results').replaceChildren()
    select();lensOut[L]=o}
  setLens('s');return lensOut}
const G=grab()
const pair=(id,cls,one)=>'<div class="pair">'+(one?['s']:['s','p']).map(L=>'<div><div class="ln">'+(L==='s'?'Structure lens':'Performance lens')+'</div><article class="cat '+cls+'">'+G[L][id]+'</article></div>').join('')+'</div>'
function entry(id,title,trigger,note,cls,one){return '<section class="ent" id="'+id+'"><div class="meta"><h3>'+title+'</h3><div class="tr"><b>Appears</b>'+trigger+'</div><div class="tr"><b>Format</b>'+note+'</div></div>'+pair(id,cls,one)+'</section>'}
let h='<header class="top"><div><small>Galaxy V7 Lenses · card catalogue</small><h1>Every hover card and sidebar panel</h1>'+
'<p>Each card below is produced by the V7 engine itself (summary() for hover, select() for the right panel), for one real example of each layer. Left column = Structure lens, right = Performance. Snapshots, so their buttons don’t click.</p></div>'+
'<nav class="toc"><a href="#hover">Hover cards · '+(HOVER.length+1)+'</a><a href="#panels">Right sidebar · '+PANELS.length+'</a><a href="#other">Other surfaces · 3</a><a href="#formats">Formats</a></nav></header>'
h+='<section class="fmt" id="formats"><h2>The formats, in short</h2><div class="fgrid">'+
[['A · Hover card','summary(n) + one note line','Type label + state · title · broad block (sentence, facts, metrics) or narrow block (facts) · one connection (request / reply) · note. Only when nothing is selected, or while Shift is held.'],
 ['B · Selected panel','actions + summary(n) + degree key + tail','Tail depends on layer: personas, apps and contexts get “Explore N use cases” + All connections. Use cases and APIs get All connections. Integrations get Triggered by + Follow the route.'],
 ['C · List panel','health buttons','Title + rows. Rows are contexts (Structure) or connections (Performance).'],
 ['D · Tool panels','legend, colours','Static content, same in both lenses.']].map(f=>'<div class="f"><b>'+f[0]+'</b><small>'+f[1]+'</small><p>'+f[2]+'</p></div>').join('')+
'</div><div class="obs"><b>Worth knowing before redesigning</b><ul>'+
'<li>Hover card and the top of the selected panel are the same function. Change one and both change.</li>'+
'<li>Broad cards (persona, app, context) end with a single connection, the most affected one. On hover it reads as if the context <i>is</i> that API call.</li>'+
'<li>Integration point titles are ids (“Support · Out”). The use case name only appears in the route sentence.</li>'+
'<li>Every use case in this dataset has at least one integration, so the “No integrations” variant (summary() ends with that line instead of a connection block) never shows.</li>'+
'<li>Performance adds a state chip, metrics, a severity row and a “Last response · ms” footer; Structure adds Stack on use cases.</li></ul></div></section>'
h+='<h2 class="sec" id="hover">Hover cards</h2><p class="sub">Float next to the pointer. Off while something is selected, unless Shift is held.</p>'
for(let [id,t,tr,,note] of HOVER)h+=entry(id,t,tr,note,'tipc')
h+=entry('h-peek','Peek (Shift held, something selected)','Select a context, hold Shift, hover a use case.','Any hover card; the note changes to “Peeking · let go of Shift to return to …”.','tipc')
h+='<h2 class="sec" id="panels">Right sidebar panels</h2><p class="sub">One fixed panel on the right (334 px). It replaces its content; it never stacks.</p>'
for(let [id,t,tr,,note,one] of PANELS)h+=entry(id,t,tr,note,'pan',one)
h+='<h2 class="sec" id="other">Other surfaces</h2>'
h+='<section class="ent" id="l-search"><div class="meta"><h3>Search results</h3><div class="tr"><b>Appears</b>Under the search field in the left aside, while typing (example: “pay”).</div><div class="tr"><b>Format</b>Name + layer + state. Click selects and flies there.</div></div><div class="pair">'+['s','p'].map(L=>'<div><div class="ln">'+(L==='s'?'Structure lens':'Performance lens')+'</div><div class="res">'+G[L]['l-search']+'</div></div>').join('')+'</div></section>'
h+='<section class="ent"><div class="meta"><h3>Zoom level toast</h3><div class="tr"><b>Appears</b>Ctrl + scroll, bottom centre, 1.6 s.</div></div><div class="pair"><div><div class="toastc">Level 3 of 4 · Contexts and use cases · Support stays selected</div></div></div></section>'
h+='<section class="ent"><div class="meta"><h3>Lens key</h3><div class="tr"><b>Appears</b>Under the Structure / Performance toggle, left aside. Always on.</div></div><div class="pair">'+['s','p'].map(L=>'<div><div class="ln">'+(L==='s'?'Structure lens':'Performance lens')+'</div><div class="keyc">'+LENSKEY[L][0]+[1,2,3].map(i=>'<span><i style="background:'+palette[i-1]+'"></i>'+LENSKEY[L][i]+'</span>').join('')+'</div></div>').join('')+'</div></section>'
document.head.insertAdjacentHTML('beforeend','<style>'+
'#canvas,aside,article:not(.cat),#tip,#key,footer,nav,#v7toast,#gxfOver{display:none!important}body{overflow:hidden;background:#0b0b0c}'+
'#cat{position:fixed;inset:0;overflow:auto;padding:28px 36px 80px;font:13px/1.5 Inter,system-ui,sans-serif;color:#f2f2f3;scrollbar-width:thin;scrollbar-color:#34373E transparent}'+
'#cat .top{display:flex;justify-content:space-between;gap:24px;align-items:flex-end;padding-bottom:18px;box-shadow:inset 0 -1px #ffffff12}'+
'#cat .top small{font:12px Inter,sans-serif;color:#8b8b91;letter-spacing:normal}#cat h1{font-size:24px;font-weight:600;margin:4px 0 6px;letter-spacing:-.4px}#cat .top p{max-width:720px;color:#b5b5ba;margin:0}'+
'#cat .toc{display:flex;gap:6px;flex-wrap:wrap}#cat .toc a{color:#ddd;text-decoration:none;background:#1c1c1e;padding:6px 12px;border-radius:999px;font-size:12px;white-space:nowrap}#cat .toc a:hover{background:#2b2b2e}'+
'#cat .sec{font-size:19px;font-weight:600;margin:36px 0 2px}#cat .sub{color:#8b8b91;margin:0 0 6px}'+
'#cat .ent{display:grid;grid-template-columns:260px 1fr;gap:24px;padding:22px 0;box-shadow:inset 0 -1px #ffffff0d}'+
'#cat .meta h3{font-size:14.5px;font-weight:600;margin:0 0 8px}#cat .tr{color:#b5b5ba;font-size:12.5px;margin:0 0 8px}#cat .tr b{display:block;color:#8b8b91;font-weight:500;font-size:11.5px}'+
'#cat .pair{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}#cat .ln{font-size:11.5px;color:#8b8b91;margin:0 0 6px}'+
'#cat article.cat{position:relative!important;inset:auto!important;top:auto!important;right:auto!important;display:block!important;max-height:860px;overflow:auto;width:334px}'+
'#cat article.cat.tipc{background:#19191bf9;max-height:none}#cat article.cat .lg svg{width:40px;height:24px}#cat article.cat .pin svg{width:13px;height:13px}'+
'#cat .res{background:#18181a;padding:8px;border-radius:16px;width:225px;max-height:420px;overflow:auto;box-shadow:0 12px 45px #0006}#cat .res button{display:block;width:100%;text-align:left;background:transparent;color:#bbb;font-size:12px;padding:9px 13px;border-radius:12px}'+
'#cat .toastc{background:#262629;color:#eee;padding:7px 14px;border-radius:20px;font-size:12px;display:inline-block}'+
'#cat .keyc{font-size:11px;color:#8b8b91;line-height:1.5;width:225px}#cat .keyc b{color:#ddd;font-weight:500}#cat .keyc span{display:flex;align-items:center;margin-top:3px}#cat .keyc i{width:6px;height:6px;margin-right:7px}'+
'#cat .fmt h2{font-size:16px;font-weight:600;margin:24px 0 10px}#cat .fgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}'+
'#cat .f{background:#141416;border-radius:14px;padding:14px}#cat .f b{font-weight:600;font-size:13.5px}#cat .f small{display:block;font:11.5px Inter,sans-serif;color:#8b8b91;letter-spacing:normal;margin:2px 0 6px}#cat .f p{margin:0;color:#b5b5ba;font-size:12.5px}'+
'#cat .obs{margin-top:12px;background:#141416;border-radius:14px;padding:14px 16px}#cat .obs b{font-weight:600}#cat .obs ul{margin:6px 0 0;padding-left:18px;color:#b5b5ba}#cat .obs li{margin:3px 0}#cat .obs i{all:unset;font-style:italic}'+
'@media(max-width:1100px){#cat .ent{grid-template-columns:1fr}#cat .fgrid{grid-template-columns:1fr 1fr}}'+
'</style>')
const box=document.createElement('div');box.id='cat';box.innerHTML=h;document.body.append(box)
})()
