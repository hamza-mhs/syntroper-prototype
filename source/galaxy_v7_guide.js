/* Galaxy V7 · Guide overlay — FB218 (18 Dec 2026, Hamza).
   Runs after galaxy_v7.js in the same page and only reads its globals (UCS, groups, connections, items, appItem, perItem,
   CTX, C, lens, tech, RUNLV, select, setLens, syncColours). It never edits the engine.
   Adds, at the bottom centre of the canvas:
   · "Why it looks like this": a collapsible card that explains every mark on the map, with live numbers and a
     "Show me" button that selects a real example.
   · "Change colour": live picker for the selection colour (--sel), previewed on a selected channel app. */
(function(){
if(typeof UCS==='undefined'||typeof select!=='function')return
const css=`
#v7toast{bottom:84px!important}
#gx7g{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:4;display:flex;flex-direction:column;align-items:center;gap:10px;font-family:Inter,'SF Pro Text',system-ui,'Segoe UI',sans-serif}
#gx7bar{display:flex;gap:2px;background:#18181af5;border-radius:999px;padding:4px;box-shadow:0 10px 40px #000a,0 0 0 1px #ffffff12}
#gx7bar button{background:none;color:#c9c9cc;font-size:12.5px;padding:8px 14px;border-radius:999px;display:flex;align-items:center;gap:8px;white-space:nowrap}
#gx7bar button:hover{background:#29292b;color:#fff}
#gx7bar button[aria-expanded=true]{background:#f2f2f3;color:#141414}
#gx7bar .sw{width:10px;height:10px;border-radius:50%;background:var(--sel);display:inline-block}
#gx7bar .chev{font-size:10px;opacity:.7}
#gx7card{width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 190px);overflow:auto;background:#19191bf9;border-radius:18px;padding:16px 16px 10px;box-shadow:0 14px 60px #000b,0 0 0 1px #ffffff10;font-size:12px;line-height:1.5;color:#c9c9cc;scrollbar-width:thin;scrollbar-color:#555 transparent}
#gx7card[hidden]{display:none}
#gx7card h3{font-size:16px;font-weight:600;color:#f2f2f3;margin:0 0 3px;letter-spacing:-.2px}
#gx7card .sub{color:#8b8b91;margin:0 0 10px}
#gx7card .lensnow{display:inline-block;color:#ddd;background:#2a2a2d;border-radius:9px;padding:0 7px;font-size:11px}
#gx7card details{border-top:1px solid #ffffff10}
#gx7card summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:44px 1fr 14px;gap:10px;align-items:center;padding:10px 2px;color:#f2f2f3;font-weight:550;font-size:12.5px}
#gx7card summary::-webkit-details-marker{display:none}
#gx7card summary:after{content:'▾';color:#77777d;font-size:10px;transition:transform .15s}
#gx7card details[open] summary:after{transform:rotate(180deg)}
#gx7card summary span{display:block;font-weight:400;color:#8b8b91;font-size:11px;margin-top:1px}
#gx7card svg{width:44px!important;height:26px!important;display:block}
#gx7card .bd{padding:0 2px 12px 56px}
#gx7card .bd p{margin:0 0 7px;color:#c2c2c6;font-size:12px}
#gx7card .bd b{color:#f2f2f3;font-weight:550}
#gx7card .tbl{display:grid;grid-template-columns:1fr auto;gap:2px 14px;margin:6px 0 8px;font-size:11.5px;background:#121214;border-radius:10px;padding:8px 10px}
#gx7card .tbl span:nth-child(even){color:#f2f2f3;text-align:right;font-variant-numeric:tabular-nums}
#gx7card .go{background:#2a2a2d;color:#fff;font-size:11.5px;padding:5px 11px;border-radius:20px;margin:2px 6px 0 0}
#gx7card .go:hover{background:#3b3b3d}
#gx7card .why{color:#8b8b91;font-size:11px;margin-top:6px}
#gx7card .foot{color:#6f6f76;font-size:11px;border-top:1px solid #ffffff10;padding-top:9px;margin-top:2px}
#gx7card .chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}
#gx7card .chips button{background:#232326;color:#bbb;font-size:11.5px;padding:5px 11px;border-radius:20px}
#gx7card .chips button.act{background:#f2f2f3;color:#141414}
#gx7card .pick{display:flex;align-items:center;gap:10px;margin:4px 0 10px}
#gx7card .pick input[type=color]{width:46px;height:34px;padding:0;border:0;border-radius:8px;background:none;cursor:pointer}
#gx7card .pick input[type=text]{width:110px;padding:7px 10px;border:0;border-radius:9px;background:#0f0f11;color:#f2f2f3;font:12.5px Inter,system-ui,sans-serif;cursor:text;text-transform:uppercase}
#gx7card .pick .ct{margin-left:auto;font-size:11px;color:#8b8b91;text-align:right}
#gx7card .sws{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
#gx7card .sws button{display:flex;align-items:center;gap:6px;background:#232326;color:#ccc;font-size:11px;padding:4px 10px 4px 5px;border-radius:20px}
#gx7card .sws button i{width:14px;height:14px;margin:0;border-radius:50%}
#gx7card .sws button.act{box-shadow:inset 0 0 0 1px #f2f2f3}
#gx7card .warn{background:#2a2216;color:#FFC47A;border-radius:10px;padding:7px 10px;font-size:11.5px;margin:0 0 10px}
#gx7card .warn:empty{display:none}
#gx7card .acts{display:flex;gap:6px;margin-bottom:6px}
#gx7card .acts button{background:#2a2a2d;color:#fff;font-size:11.5px;padding:6px 12px;border-radius:20px}
@media(max-width:950px){#gx7g{bottom:auto;top:62px}#gx7card{max-height:40dvh}}
`
document.head.insertAdjacentHTML('beforeend','<style id="gx7gcss">'+css+'</style>')
const root=document.createElement('div');root.id='gx7g'
root.innerHTML='<div id="gx7card" hidden></div><div id="gx7bar"><button id="gx7why" aria-expanded="false">Why it looks like this <span class="chev">▴</span></button><button id="gx7col" aria-expanded="false"><span class="sw"></span>Change colour</button></div>'
document.body.append(root)
const card=root.querySelector('#gx7card'),bWhy=root.querySelector('#gx7why'),bCol=root.querySelector('#gx7col')
let mode=null,lastIx=null
function openCard(m){mode=mode===m?null:m;bWhy.setAttribute('aria-expanded',mode==='why');bCol.setAttribute('aria-expanded',mode==='col')
bWhy.querySelector('.chev').textContent=mode==='why'?'▾':'▴';card.hidden=!mode;if(mode==='why')drawWhy(lastIx);if(mode==='col')drawCol()}
bWhy.onclick=()=>openCard('why');bCol.onclick=()=>openCard('col')

/* ---------- live numbers, read from the engine's own data ---------- */
const UC=n=>UCS.find(u=>u.name===n)
const personaArcs=()=>{let s={};for(let g of groups){let last=null;for(let u of g.ucs){if(u.persona!==last)(s[u.persona]??=[]).push(g.name);last=u.persona}}return s}
const appGaps=app=>groups.filter(g=>!g.ucs.some(u=>u.apps.includes(app))).map(g=>g.name)
const lenCount=()=>{let c={};UCS.forEach(u=>c[u.links.length]=(c[u.links.length]||0)+1);return c}
const ringCtx=t=>groups.filter(g=>connections.some(e=>e.type===t&&(e.source===g.name||e.receivers.includes(g.name)))).map(g=>g.name)
const L=()=>lens==='s'?'Structure':'Performance'
const tbl=rows=>'<div class="tbl">'+rows.map(([a,b])=>'<span>'+a+'</span><span>'+b+'</span>').join('')+'</div>'
const listN=(a,n=4)=>a.length<=n?a.join(', '):a.slice(0,n).join(', ')+' and '+(a.length-n)+' more'
const go=(label,fn,keep)=>({label,fn,keep}) /* keep=false: close the card so the map shows the example; reopening returns to the same section */
const pick=it=>{if(it)select(it)}

/* ---------- small glyphs (solid, no motion) ---------- */
const G={
persona:()=>'<svg viewBox="0 0 44 26"><path d="M3 20 A30 30 0 0 1 13 9" fill="none" stroke="#c2c2c6" stroke-width="2.4" opacity=".7"/><path d="M16 7 A30 30 0 0 1 27 5" fill="none" stroke="#c2c2c6" stroke-width="2.4" opacity=".7"/><path d="M31 5.6 A30 30 0 0 1 41 9" fill="none" stroke="#c2c2c6" stroke-width="2.4" opacity=".7"/></svg>',
apps:()=>'<svg viewBox="0 0 44 26"><path d="M2 8h40M2 18h40" stroke="#fff" stroke-opacity=".3"/><circle cx="7" cy="8" r="1.8" fill="#d8d8dc"/><circle cx="13" cy="8" r="1.8" fill="#d8d8dc"/><circle cx="19" cy="8" r="1.8" fill="#d8d8dc"/><circle cx="35" cy="18" r="1.8" fill="#d8d8dc"/></svg>',
ticks:()=>'<svg viewBox="0 0 44 26"><path d="M4 5h14M4 13h17M4 21h20" stroke="'+C.bad+'" stroke-width="1.8"/></svg>',
white:()=>'<svg viewBox="0 0 44 26"><path d="M4 7h7M4 13h7M4 19h7" stroke="#fff" stroke-width="1.4"/><path d="M18 3v20" stroke="#ccc" stroke-width="1.2"/><path d="M26 7h7M26 13h7M26 19h7" stroke="#fff" stroke-width="1.4"/></svg>',
ctx:()=>'<svg viewBox="0 0 44 26"><path d="M4 22 A26 26 0 0 1 40 22" fill="none" stroke="'+C.ok+'" stroke-width="2"/><path d="M14 9 A26 26 0 0 1 30 9" fill="none" stroke="'+C.bad+'" stroke-width="2"/></svg>',
rings:()=>'<svg viewBox="0 0 44 26"><path d="M2 6h40M2 13h40M2 20h40" stroke="#fff" stroke-opacity=".22"/><circle cx="10" cy="20" r="2.4" fill="'+C.api+'"/><circle cx="22" cy="20" r="2.2" fill="#030304" stroke="'+C.api+'"/><circle cx="16" cy="13" r="2.4" fill="'+C.evt+'"/><circle cx="30" cy="6" r="2.4" fill="'+C.ptn+'"/></svg>',
routes:()=>'<svg viewBox="0 0 44 26"><path d="M3 4 C14 24 30 24 41 4" fill="none" stroke="'+C.api+'" stroke-width="1.4"/><path d="M8 4 C16 18 28 18 36 4" fill="none" stroke="'+C.evt+'" stroke-width=".8"/><path d="M2 16h40" stroke="#fff" stroke-opacity=".25" stroke-dasharray="1 3"/></svg>',
deg:()=>'<svg viewBox="0 0 44 26"><circle cx="6" cy="13" r="4" fill="'+C.sel+'"/><circle cx="17" cy="13" r="4" fill="#fff"/><circle cx="28" cy="13" r="4" fill="#fff" opacity=".5"/><circle cx="39" cy="13" r="4" fill="'+C.dim+'"/></svg>',
spokes:()=>'<svg viewBox="0 0 44 26"><path d="M4 7h22M4 13h34M4 19h14" stroke="'+C.ok+'" stroke-width=".8"/><circle cx="26" cy="7" r="2" fill="'+C.ok+'"/><circle cx="38" cy="13" r="2" fill="'+C.warn+'"/><circle cx="18" cy="19" r="1.8" fill="#030304" stroke="'+C.bad+'"/></svg>',
gap:()=>'<svg viewBox="0 0 44 26"><path d="M6 24 A20 20 0 0 1 17 6" fill="none" stroke="#fff" stroke-opacity=".35"/><path d="M27 6 A20 20 0 0 1 38 24" fill="none" stroke="#fff" stroke-opacity=".35"/><rect x="17" y="2" width="10" height="4" rx="1" fill="#8b8b91"/></svg>'}

/* ---------- the sections, outermost ring first ---------- */
function sections(){
const pa=personaArcs(),lc=lenCount(),appN=APPS.map(a=>[a,UCS.filter(u=>u.apps.includes(a)).length])
const S_=lens==='s',hc=[0,1,2].map(i=>groups.filter(g=>(S_?tech(g.name)[0]:RUNLV[g.name])===i).length)
const ship=groups.find(g=>g.name==='Shipping'),shipT=tech('Shipping')
return [
{g:'persona',t:'Outer grey arcs · actor personas',w:'The outermost ring, the broken arcs with a persona name',
b:()=>'<p>One arc = one run of a persona’s use cases <b>inside one bounded context</b>. Use cases inside each context are sorted by persona, so a persona gets at most one arc per context, sitting right above its own use cases.</p>'+
'<p>That is why Shopper is not one long arc: it has use cases in <b>'+pa.Shopper.length+' contexts</b>, so it is drawn as '+pa.Shopper.length+' arcs. The gaps between arcs are either the small padding at every context edge, or use cases that belong to another persona (Reviews, for example, also has Merchandiser and Support agent use cases).</p>'+
'<p>The name is only written on arcs long enough to fit it, so the same name repeats round the ring and short arcs have none.</p>'+tbl(Object.entries(pa).map(([p,c])=>[p,c.length+(c.length===1?' arc':' arcs')])),
s:[go('Select Shopper',()=>pick(perItem.Shopper)),go('Select Fraud analyst',()=>pick(perItem['Fraud analyst']))]},

{g:'apps',t:'Thin rings with dots · channel apps',w:'Six thin rings just inside the personas',
b:()=>'<p>Inside to outside: '+APPS.join(', ')+'. Each ring runs the whole way round.</p>'+
'<p>Every dot sits at the exact angle of one use case. <b>A dot means this app offers that use case. No dot means it doesn’t.</b> So a long empty stretch is a context the app never touches. Storefront, for example, has no dots over '+listN(appGaps('Storefront'))+'.</p>'+
tbl(appN.map(([a,n])=>[a,n+' of '+UCS.length+' use cases'])) +
'<p>Click a ring to select the app (the whole ring turns to the selection colour, its dots go white). Click a dot to select that one use case: its dots light up on every app ring that offers it.</p>',
s:[go('Select Storefront',()=>pick(appItem.Storefront)),go('Select Warehouse app',()=>pick(appItem['Warehouse app'])),go('Select Track parcel',()=>pick(UC('Track parcel')?.item))]},

{g:'ticks',t:'Coloured ticks of different lengths',w:'The short coloured line just before each use case name',
b:()=>'<p><b>Length = how many integrations the use case triggers.</b> Each one adds a step: 1 integration is short, 2 is medium, 3 is long. The name moves out with the tick, which is why the names don’t line up.</p>'+
tbl(Object.entries(lc).map(([n,c])=>[n+' integration'+(n==='1'?'':'s')+(n==='1'?' · short':n==='2'?' · medium':' · long'),c+' use cases']))+
'<p><b>Colour = health in the current lens</b> (now <span class="lensnow">'+L()+'</span>).</p>'+
'<p>Structure: every tick takes its context’s stack health, so a whole context is one colour. Shipping is all '+['green','orange','red'][shipT[0]]+' because it runs on '+shipT[1]+'.</p>'+
'<p>Performance: each tick takes the worst SLA among its own connections, so colours can differ inside one context.</p>',
s:[go('Select Shipping',()=>pick(CTX.Shipping)),go(S_?'Compare in Performance':'Compare in Structure',()=>{setLens(S_?'p':'s');drawWhy(2)},1)]},

{g:'white',t:'Short white lines vs long lines',w:'Between the context names and the ticks',
b:()=>'<p><b>Short white line = the use case’s API endpoint</b> (the “APIs” orbit). There is one per use case and they are all the same length, because every use case has exactly one API. Hover one to see it, e.g. '+(UC('Track parcel')?.api||'')+'.</p>'+
'<p><b>Long line = the border between two bounded contexts.</b> There is one at the start of every context and one closing the last, so '+(groups.length+1)+' in all. It cuts across the APIs ring and the context ring so you can see where one context ends.</p>',
s:[go('Select the Track parcel API',()=>pick(UC('Track parcel')?.apiItem)),go('Select Shipping',()=>pick(CTX.Shipping))]},

{g:'ctx',t:'Coloured arc under each context name',w:'One arc per bounded context',
b:()=>'<p>Same health colours as the ticks, for the context as a whole.</p>'+
'<p>Structure: the health of its stack (green modern, orange obsolete or off-standard, red critical risk). Performance: running, degraded or down, taken from the worst reply it gave when other contexts called it.</p>'+
tbl((S_?['Modern','Obsolete','Critical risk']:['Running','Degraded','Down']).map((n,i)=>[n+' · '+L(),hc[i]+' contexts'])),
s:[go('Select Ledger',()=>pick(CTX.Ledger)),go('Select Messaging',()=>pick(CTX.Messaging))]},

{g:'rings',t:'The three inner rings',w:'API calls (inner), Events, Partner APIs (outer)',
b:()=>'<p>Each ring holds one kind of connection. A context puts <b>one dot per connection end</b> on the ring of that type, inside its own slice of the circle.</p>'+
'<p><b>Filled dot = this context sends. Hollow dot = it receives.</b> Dot colour is the type: cyan API call, pink event, silver partner API. The faint grey stub ties the dot back to its context.</p>'+
'<p><b>Why some stretches have no dots:</b> a context with no connection of that type puts nothing on that ring.</p>'+
tbl([0,1,2].map(t=>[types[t]+'s',ringCtx(t).length+' of '+groups.length+' contexts']))+
'<p>Partner API dots are always filled and have no curve: the other end is a vendor outside the system, so there is nothing inside to draw to.</p>'+
(S_?'':'<p class="why">Performance pulls these rings in (to make room for the traffic spokes) and hides the dotted bands.</p>'),
s:[go('Select Checkout',()=>pick(CTX.Checkout)),go('Select Messaging',()=>pick(CTX.Messaging))]},

{g:'routes',t:'Curves in the middle and the dotted rings',w:'Bundled routes between contexts',
b:()=>'<p>Every curve is one connection from the sender’s dot to the receiver’s dot. Routes are bundled: each one dips to its type’s <b>dotted ring</b> and back, so routes of the same type run together instead of crossing the middle.</p>'+
'<p>With nothing selected (Structure), all routes show faintly in their type colour. Select something and only its own routes stay. Select a single integration point and that one route goes thick, with the use case’s other routes thin beside it. In Performance those routes take SLA colours instead of type colours.</p>'+
'<p>The Bundling slider in the sidebar goes from 1 (fully bundled) to 0 (straight lines).</p>',
s:[go('Select Messaging',()=>pick(CTX.Messaging))]},

{g:'deg',t:'Selection colour, white, lighter, grey',w:'What happens when you select something',
b:()=>'<p><b>Selection colour</b> = the thing you selected and nothing else. <b>White</b> = directly linked. <b>Lighter</b> = linked through an integration. <b>Grey</b> = unrelated.</p>'+
'<p>While something is selected hover does nothing. Hold Shift to peek at other items, let go to come back. Esc clears.</p>',
s:[go('Change the selection colour',()=>openCard('col'),1)]},

{g:'spokes',t:'Spokes (Performance lens only)',w:'Lines pointing in from each context',
b:()=>'<p>One spoke per connection end. <b>Length = traffic</b> in the last 15 minutes on a log scale, so long spokes are busy connections. Colour = SLA. Filled tip = this context sends, hollow = it receives.</p>'+
'<p>Structure has no spokes: it shrinks them to the grey stub so the curves get the room.</p>',
s:[go(S_?'Switch to Performance':'Back to Structure',()=>{setLens(S_?'p':'s');drawWhy(8)},1)]},

{g:'gap',t:'The gap at 12 o’clock',w:'Where the ring names are',
b:()=>'<p>Every ring stops just short of the top so its name fits in the gap: personas, channel apps, use cases, APIs, bounded contexts and the three connection rings. The centre is the system name.</p>',
s:[]}]}

function drawWhy(openIx){
const S=sections()
card.innerHTML='<h3>Why it looks like this</h3><p class="sub">Every mark on the map, outermost ring first. Numbers are live from this demo’s data. Lens now: <span class="lensnow">'+L()+'</span></p>'+
S.map((x,i)=>'<details data-i="'+i+'"'+(i===openIx?' open':'')+'><summary>'+G[x.g]()+'<div>'+x.t+'<span>'+x.w+'</span></div></summary><div class="bd">'+x.b()+'<div>'+x.s.map((s,j)=>'<button class="go" data-j="'+j+'">'+s.label+'</button>').join('')+'</div></div></details>').join('')+
'<p class="foot">All data is simulated. The “How to read this” link in the sidebar has the short legend.</p>'
card.querySelectorAll('details').forEach(d=>{const x=S[+d.dataset.i];d.ontoggle=()=>{if(d.open)lastIx=+d.dataset.i};d.querySelectorAll('.go').forEach(b=>b.onclick=()=>{const a=x.s[+b.dataset.j];lastIx=+d.dataset.i;if(!a.keep&&mode==='why')openCard('why');a.fn()})})
if(openIx!=null)card.querySelector('details[open]')?.scrollIntoView({block:'nearest'})}

/* ---------- change colour ---------- */
const PRESETS=[['#8673F2','DS accent'],['#A594FF','Lighter'],['#6C55E0','Deeper'],['#B47CFF','Violet'],['#5E8BFF','Blue'],['#E8E8EA','Near white']]
const EX=[['Channel app · Storefront',()=>appItem.Storefront],['Context · Shipping',()=>CTX.Shipping],['Use case · Track parcel',()=>UC('Track parcel')?.item],['Persona · Shopper',()=>perItem.Shopper]]
let ex=0
const rgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))}
const lum=h=>{let [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b}
const contrast=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const dist=(a,b)=>{let p=rgb(a),q=rgb(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])}
function clash(h){const R=[[C.ok,'the green health colour','“good”'],[C.warn,'the orange health colour','“warning”'],[C.bad,'the red health colour','“critical”'],[C.api,'API call cyan','an API call'],[C.evt,'event pink','an event'],[C.ptn,'partner silver','a partner API'],['#FFFFFF','white','“directly linked”'],[C.dim,'the unrelated grey','unrelated']]
let w=R.map(r=>[dist(h,r[0]),r]).sort((a,b)=>a[0]-b[0])[0];return w[0]<95?'Close to '+w[1][1]+', so a selection could read as '+w[1][2]+'.':''}
function apply(h){h=h.toUpperCase();C.sel=h;syncColours()
const t=card.querySelector('#gx7hex'),c=card.querySelector('#gx7pick');if(t&&document.activeElement!==t)t.value=h;if(c)c.value=h.toLowerCase()
const k=contrast(h,'#030304');card.querySelector('#gx7ct').innerHTML=k.toFixed(1)+':1 on the canvas<br>'+(k>=4.5?'readable as text':k>=3?'fine for lines, weak for text':'too dark to read')
card.querySelector('#gx7warn').textContent=clash(h)
card.querySelectorAll('.sws button').forEach(b=>b.classList.toggle('act',b.dataset.h===h))}
function showEx(){let it=EX[ex][1]();if(it)select(it)}
function drawCol(){
card.innerHTML='<h3>Change colour</h3><p class="sub">The selection colour, live on the map. The example stays selected while you change it. Kept until you reload.</p>'+
'<div class="chips">'+EX.map((e,i)=>'<button data-i="'+i+'"'+(i===ex?' class="act"':'')+'>'+e[0]+'</button>').join('')+'</div>'+
'<div class="pick"><input type="color" id="gx7pick" value="'+C.sel.toLowerCase()+'"><input type="text" id="gx7hex" value="'+C.sel+'" maxlength="7" spellcheck="false"><div class="ct" id="gx7ct"></div></div>'+
'<div class="sws">'+PRESETS.map(([h,n])=>'<button data-h="'+h+'"><i style="background:'+h+'"></i>'+n+'</button>').join('')+'</div>'+
'<div class="warn" id="gx7warn"></div>'+
'<div class="acts"><button id="gx7reset">Reset to #8673F2</button><button id="gx7copy">Copy hex</button></div>'
card.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{ex=+b.dataset.i;card.querySelectorAll('.chips button').forEach(x=>x.classList.toggle('act',x===b));showEx()})
card.querySelector('#gx7pick').oninput=e=>apply(e.target.value)
const hx=card.querySelector('#gx7hex');hx.oninput=()=>{let v=hx.value.trim();if(v[0]!=='#')v='#'+v;if(/^#[0-9a-f]{6}$/i.test(v))apply(v)};hx.onblur=()=>hx.value=C.sel
hx.onkeydown=e=>e.stopPropagation()
card.querySelectorAll('.sws button').forEach(b=>b.onclick=()=>apply(b.dataset.h))
card.querySelector('#gx7reset').onclick=()=>apply('#8673F2')
card.querySelector('#gx7copy').onclick=e=>{navigator.clipboard?.writeText(C.sel).catch(()=>{});e.target.textContent='Copied '+C.sel;setTimeout(()=>e.target.textContent='Copy hex',1400)}
apply(C.sel)
showEx()}
window.GX7GUIDE={open:openCard,apply}
})()
