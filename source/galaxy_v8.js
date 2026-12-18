/* Galaxy V8 · Sidebar — FB220 (18 Dec 2026, Hamza). Runs AFTER galaxy_v7.js in the same page and reuses its engine as is
   (data, render, degrees, lenses, camera, Shift peek). It only swaps the chrome:
   · the team's floating aside / right article / hover card / key / footer are hidden
   · Codona V2's frame goes round it: rail, crumb bar, zoom pill top right, chat bar bottom right
   · the left sidebar does everything the floating cards did, in Codona's three states:
       nav (groups of layers, lens, health) → list (rows of one layer, map filtered to it) → detail (selected item, tabs)
   · hover on the map = a one-line name chip + the V7 highlight, no card. Hovering a sidebar row lights it on the map.
   How it hooks in: V7's top-level function declarations (select, preview, locate, update, setLens, recolour) are global
   bindings, so assigning them here replaces them for the engine's own handlers too. `show` is a const and is only called. */
(function(){
const $$=id=>document.getElementById(id)
const SYS=document.querySelector('aside h1')?.textContent||'System'
/* ---------- geometry of the free canvas (right of the sidebar, under the crumb bar) ---------- */
const SB=()=>innerWidth<=950?0:432, TOP=56
const CX=()=>(SB()+innerWidth-12)/2, CY=()=>(TOP+innerHeight-12)/2
const B8=()=>Math.min(innerWidth-SB()-40,innerHeight-TOP-40)/1100
update=function(){scale=B8()*z
  $$('pan').setAttribute('transform','translate('+(CX()+x)+','+(CY()+y)+') scale('+scale+')');$$('fit').textContent=Math.round(z*100)+'%'
  clearTimeout(pinT);if(pinned)pinT=setTimeout(drawPin,120)}
onresize=()=>update()
locate=function(it,tz=zFor(it)){if(!it)return;if((it.layer===0||it.layer===6)&&tz<=LVZ[1])return fly(0,0,1)
  let [u,v]=pt(it.r,it.a),s=B8()*tz;fly(-u*s,-v*s,tz)}
svg.onwheel=e=>{last=null;hideChip();e.preventDefault()
  if(e.ctrlKey||e.metaKey){if(Math.abs(e.deltaY)<4||Date.now()-lastStep<420)return;lastStep=Date.now();dive(e.deltaY<0?1:-1);return}
  zoom(Math.exp(-e.deltaY*.0014),e.clientX-CX(),e.clientY-CY())}

/* ---------- icons (16px, stroke = currentColor) ---------- */
const I=d=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'
const IC={
  persona:I('<circle cx="8" cy="5.5" r="2.6"/><path d="M3 13.5c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/>'),
  app:I('<rect x="2" y="3" width="12" height="8.5" rx="1.6"/><path d="M6 14h4"/>'),
  uc:I('<ellipse cx="8" cy="8" rx="6" ry="4"/>'),
  api:I('<path d="M5.5 3C4 3 4 4 4 5.5S3.5 8 2.5 8C3.5 8 4 9 4 10.5S4 13 5.5 13M10.5 3C12 3 12 4 12 5.5S12.5 8 13.5 8c-1 0-1.5 1-1.5 2.5S12 13 10.5 13"/>'),
  ctx:I('<path d="M8 2l5.2 3v6L8 14l-5.2-3V5z"/>'),
  conn:I('<path d="M2.5 5.5h9M9 3l2.5 2.5L9 8M13.5 10.5h-9M7 8l-2.5 2.5L7 13"/>'),
  point:I('<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>'),
  book:I('<path d="M3 3.5h4a1.5 1.5 0 0 1 1 1.4V13a1.5 1.5 0 0 0-1-1H3zM13 3.5H9a1.5 1.5 0 0 0-1 1.4V13a1.5 1.5 0 0 1 1-1h4z"/>'),
  pal:I('<circle cx="5.5" cy="6" r="2.4"/><circle cx="10.5" cy="6" r="2.4"/><circle cx="8" cy="10.5" r="2.4"/>'),
  back:I('<path d="M13 8H3M7 4L3 8l4 4"/>'),
  chev:I('<path d="M4.5 6.5L8 10l3.5-3.5"/>'),
  search:I('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>'),
  side:I('<rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M6.5 2.5v11"/>'),
  plus:I('<path d="M8 3v10M3 8h10"/>'),
  bell:I('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14h3"/>'),
  edit:I('<path d="M10.5 2.5l3 3L6 13H3v-3z"/>'),
  send:I('<path d="M8 13V3M4 7l4-4 4 4"/>'),
  x:I('<path d="M4 4l8 8M12 4l-8 8"/>'),
  filter:I('<path d="M2.5 4h11M4.5 8h7M6.5 12h3"/>'),
}
const PIN8='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s-5-4.6-5-8.5a5 5 0 0 1 10 0C13 10.4 8 15 8 15z" fill="currentColor"/><circle cx="8" cy="6.5" r="1.9" fill="#131417"/></svg>'
const LAYER_IC=['app','uc','api','ctx','point','conn','persona']

/* ---------- chrome ---------- */
document.head.insertAdjacentHTML('beforeend','<style>'+
'aside,article,#tip,#key,footer{display:none!important}body{background:#000}'+
'#v8,#v8 *{box-sizing:border-box}#v8{font:14px/1.45 Inter,system-ui,sans-serif;color:#F5F5F5;letter-spacing:normal}'+
':where(#v8) svg{width:16px;height:16px;display:block;cursor:inherit;touch-action:auto;flex:none}'+
':where(#v8) button{all:unset;box-sizing:border-box;cursor:pointer;font:inherit}:where(#v8) button:focus-visible{outline:2px solid #8673F2;outline-offset:1px}'+
':where(#v8) input{all:unset;box-sizing:border-box;font:inherit;color:#F5F5F5;cursor:text}#v8 input::placeholder{color:#92959D}'+
'#v8 label:before{display:none!important}#v8 .v8req code{margin:8px 0 0}#v8frame{position:fixed;left:68px;top:12px;right:12px;bottom:12px;border-radius:16px;box-shadow:0 0 0 3000px #131417;pointer-events:none;z-index:8}'+
'#v8rail{position:fixed;left:0;top:0;bottom:0;width:64px;z-index:9;display:flex;flex-direction:column;align-items:center;padding:20px 0 16px;gap:12px}'+
'#v8rail .rb{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#B4B6BC;position:relative}#v8rail .rb:hover{background:#2B2D33;color:#fff}'+
'#v8rail .sys{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font:600 15px Inter,sans-serif;position:relative}'+
'#v8rail .sys.on:before{content:"";position:absolute;left:-12px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:#fff}'+
'#v8rail .sys.on{box-shadow:0 0 0 2px #000,0 0 0 3.5px #fff}#v8rail hr{width:32px;border:0;border-top:1px solid #24262A;margin:2px 0}'+
'#v8rail .av{width:32px;height:32px;border-radius:50%;background:#5B4BC4;display:grid;place-items:center;font:600 12px Inter,sans-serif}'+
'#v8rail .sp{flex:1}'+
'#v8crumb{position:fixed;left:80px;top:12px;height:44px;display:flex;align-items:center;gap:4px;z-index:9;font-size:13px;color:#B4B6BC;max-width:calc(100vw - 420px)}'+
'#v8crumb button{display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:8px;white-space:nowrap}#v8crumb button:hover{background:#1c1d21;color:#fff}'+
'#v8crumb .cur{color:#fff;font-weight:500}#v8crumb .sl{color:#56565c;padding:0 2px}#v8crumb svg{width:12px;height:12px}'+
'#v8crumb .lg8{width:18px;height:18px;border-radius:5px;background:#fff;color:#000;display:grid;place-items:center;font:700 10px Inter,sans-serif}'+
'nav{position:fixed!important;top:18px!important;right:24px!important;left:auto!important;z-index:9!important;background:#131417!important;border-radius:999px!important;padding:3px!important;box-shadow:0 0 0 1px #24262A}'+
'nav button{color:#B4B6BC!important;font-size:13px!important;padding:6px 10px!important;border-radius:999px!important}nav button:hover{background:#2B2D33!important;color:#fff!important}'+
'#v8l1,#v8l2{position:fixed;left:80px;width:340px;background:#131417;border-radius:16px;z-index:9}'+
'#v8l1{top:62px;height:88px;padding:12px 12px}#v8l1 .hd{display:flex;align-items:center;gap:8px;padding:0 5px 10px;height:30px}#v8l1 .hd b{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#v8l1 .hd .v8chip{margin-left:auto}'+
'.v8chip{font-size:11.5px;font-weight:500;border-radius:999px;padding:1px 8px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;background:#2B2D33;color:#E4E4E7}'+
'.v8chip.ok{background:#34C75929;color:#B3EFBD}.v8chip .d{width:6px;height:6px;border-radius:50%;background:currentColor}'+
'#v8q{display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;border-radius:10px;background:#1c1d21;color:#92959D}#v8q input{flex:1;min-width:0}#v8q .k{font-size:11px;color:#92959D;background:#2B2D33;border-radius:5px;padding:0 6px}'+
'#v8l2{top:158px;bottom:24px;display:flex;flex-direction:column;overflow:hidden}'+
'#v8b{flex:1;overflow:auto;scrollbar-width:thin;scrollbar-color:#34373E transparent;padding:8px 0 14px}'+
'.v8g{font-size:12px;font-weight:600;color:#B4B6BC;padding:14px 16px 6px}.v8g:first-child{padding-top:8px}'+
'.v8n{display:flex;align-items:center;gap:10px;width:100%;height:34px;padding:0 16px;color:#E4E4E7;position:relative}.v8n:hover{background:#1c1d21;color:#fff}'+
'.v8n .c{margin-left:auto;font-size:11.5px;color:#B4B6BC;background:#2B2D33;border-radius:6px;padding:0 6px;font-variant-numeric:tabular-nums}'+
'.v8n .dot,.v8r .dot{width:8px;height:8px;border-radius:50%;flex:none}.v8n.on{background:#2B2D33}.v8n.on:before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:2px;border-radius:2px;background:#fff}'+
'.v8seg{display:flex;margin:4px 16px 0;padding:3px;border-radius:999px;background:#1c1d21}.v8seg button{flex:1;text-align:center;font-size:12.5px!important;padding:5px 0!important;border-radius:999px;color:#B4B6BC}.v8seg button.on{background:#F5F5F5;color:#141414;font-weight:500}'+
'.v8key{padding:8px 16px 2px;font-size:11.5px;color:#92959D;line-height:1.5}.v8key span{display:flex;align-items:center;gap:8px;margin-top:3px}.v8key i{width:6px;height:6px;border-radius:50%;margin:0;flex:none}'+
'.v8sl{padding:6px 16px 2px;font-size:12px;color:#B4B6BC}.v8sl div{display:flex;justify-content:space-between}.v8sl input{width:100%!important;accent-color:#F5F5F5;cursor:pointer!important;height:18px}'+
'.v8help{padding:14px 16px 0;font-size:11px;color:#6f6f76;line-height:1.7}.v8help kbd{font:inherit;color:#B4B6BC;background:#1c1d21;border-radius:4px;padding:0 5px}'+
'.v8top{display:flex;align-items:center;gap:8px;padding:10px 16px 0;font-size:13px;color:#B4B6BC}.v8top .bk{display:flex;align-items:center;gap:6px;padding:3px 6px 3px 0;border-radius:6px;min-width:0}.v8top .bk:hover{color:#fff}.v8top .bk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.v8top .pin{margin-left:auto;width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:#8673F2}.v8top .pin:hover{background:#2B2D33}.v8top .pin svg{width:14px;height:14px}'+
'.v8h{display:flex;align-items:center;gap:8px;padding:10px 16px 0}.v8h h2{all:unset;font-size:18px;font-weight:600;line-height:24px;min-width:0;overflow-wrap:anywhere}'+
'.v8h .act{margin-left:auto;display:flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;box-shadow:inset 0 0 0 1px #34373E;font-size:12.5px;font-weight:500}.v8h .act:hover{background:#2B2D33}.v8h .act svg{width:14px;height:14px}'+
'.v8t{padding:2px 16px 0;font-size:12px;color:#92959D}'+
'.v8p{padding:8px 16px 0;color:#B4B6BC;font-size:13.5px;margin:0}'+
'#v8 .facts{margin:12px 16px 0;font-size:12.5px;gap:6px 14px}#v8 .facts dt{color:#92959D}#v8 .facts dd{color:#E4E4E7}'+
'#v8 .metrics{margin:14px 16px 0;background:#1c1d21;padding:10px 12px;border-radius:12px;display:flex;justify-content:space-between}#v8 .metrics span{color:#92959D;font-size:11.5px}#v8 .metrics strong{display:block;font-size:16px;font-weight:600;color:#fff}'+
'.v8sev{display:flex;gap:12px;padding:8px 16px 0;font-size:11.5px}'+
'.v8deg{display:flex;gap:14px;padding:12px 16px 0;font-size:11.5px;color:#92959D}.v8deg span{display:flex;align-items:center;gap:6px}.v8deg i{width:7px;height:7px;margin:0;border-radius:50%;background:#fff}'+
'.v8tabs{display:flex;gap:4px;margin:16px 16px 0;box-shadow:inset 0 -1px #24262A}.v8tabs button{padding:8px 8px!important;font-size:13px!important;color:#B4B6BC;display:flex;gap:6px;align-items:center}.v8tabs button.on{color:#fff;font-weight:500;box-shadow:inset 0 -2px #fff}.v8tabs .c{font-size:11.5px;color:#92959D}'+
'.v8f{display:flex;align-items:center;gap:8px;height:32px;margin:12px 16px 4px;padding:0 10px;border-radius:8px;background:#1c1d21;color:#92959D}.v8f input{flex:1;min-width:0;font-size:13px!important}.v8f svg{width:14px;height:14px}'+
'.v8r{display:block;width:100%;padding:10px 16px;position:relative}.v8r:hover{background:#1c1d21}.v8r .t{display:flex;align-items:center;gap:8px;font-weight:500;font-size:14px;color:#F5F5F5}.v8r .t b{font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.v8r .t .v8chip{margin-left:auto}.v8r .s{font-size:12px;color:#B4B6BC;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.v8r .m{font-size:11.5px;color:#92959D;margin-top:2px}'+
'.v8r.li{padding:6px 16px 6px 28px}.v8r.li:after{content:"";position:absolute;left:16px;top:8px;bottom:8px;width:2px;border-radius:2px;background:#8673F2;opacity:.55}.v8r.li .t{font-size:13.5px}'+
'.v8r[disabled]{cursor:default}.v8r[disabled]:hover{background:none}'+
'.v8sub{font-size:11.5px;font-weight:600;color:#92959D;padding:14px 16px 4px}'+
'#v8 code{display:block;margin:8px 16px 0;background:#000;color:#E4E4E7;font:12px/1.55 Inter,system-ui,sans-serif;padding:9px 11px;border-radius:9px;overflow-wrap:anywhere}'+
'.v8req{margin:12px 16px 0;padding:12px;border-radius:12px;background:#1c1d21}.v8req small{font:500 11.5px Inter,sans-serif!important;color:#92959D;letter-spacing:normal}.v8req .route{font-weight:600;margin:6px 0 2px;font-size:13.5px}.v8req p{margin:4px 0;color:#B4B6BC;font-size:13px}.v8req code{margin:8px 0 0}'+
'.v8req .cap{display:flex;justify-content:space-between;align-items:center}.v8req .state{font-size:11.5px}.v8req .state i{width:6px;height:6px;margin-right:5px}'+
'.v8empty{padding:18px 16px;color:#92959D;font-size:13px}'+
'#v8 .lgwrap{padding:6px 16px}#v8 .lgwrap .lg svg{width:40px;height:24px}'+
'#v8 .cols{padding:4px 8px}#v8 .cols label{display:flex;padding:0 8px;border-radius:8px;height:34px;margin:2px 0!important;align-items:center;gap:8px;margin:8px 0;font-size:13px}#v8 .cols label:before{display:none}#v8 .cols label:hover{background:#1c1d21}#v8 .cols code{display:inline;margin:0 0 0 auto;padding:1px 6px;background:#1c1d21}#v8 .cols input{width:30px!important;height:22px;cursor:pointer!important}'+
'.v8btn{display:flex!important;justify-content:center;height:32px;align-items:center;margin:10px 16px;border-radius:999px;box-shadow:inset 0 0 0 1px #34373E;font-size:13px;font-weight:500}.v8btn:hover{background:#2B2D33}'+
'#v8chat{position:fixed;right:28px;bottom:28px;width:400px;height:48px;border-radius:999px;background:#131417;box-shadow:0 0 0 1px #24262A;z-index:9;display:flex;align-items:center;gap:10px;padding:0 8px 0 18px;color:#92959D;font-size:14px}'+
'#v8chat .sp{flex:1}#v8chat .k{font-size:11px;background:#2B2D33;border-radius:5px;padding:0 6px}#v8chat .go{width:32px;height:32px;border-radius:50%;background:#2B2D33;display:grid;place-items:center;color:#fff}'+
'#v8chip{position:fixed;z-index:12;pointer-events:none;background:#2B2D33;color:#fff;border-radius:8px;padding:4px 9px;font:500 12px/1.4 Inter,sans-serif;white-space:nowrap;box-shadow:0 6px 18px #0008;display:none;align-items:center;gap:7px}'+
'#v8chip .d{width:7px;height:7px;border-radius:50%}#v8chip em{font:400 11.5px Inter,sans-serif!important;color:#B4B6BC;letter-spacing:normal}'+
'#v7toast{left:calc(50% + 216px)!important;z-index:12}'+
'@media(max-width:950px){#v8l1,#v8l2,#v8rail,#v8chat,#v8crumb{display:none}#v8frame{left:12px}}'+
'</style>')
const root=document.createElement('div');root.id='v8'
root.innerHTML='<div id="v8frame"></div>'+
'<div id="v8rail"><button class="rb" title="Hide sidebar">'+IC.side+'</button><hr>'+
'<button class="sys on" style="background:#fff;color:#000" title="'+esc(SYS)+'">C</button>'+
'<button class="sys" style="background:#FF6B2C;color:#fff" title="Zapier">Z</button>'+
'<button class="sys" style="background:#5E6AD2;color:#fff" title="Linear">L</button>'+
'<button class="sys" style="background:#fff;color:#000;font-family:Georgia,serif" title="Notion">N</button>'+
'<button class="rb" title="Add system">'+IC.plus+'</button><div class="sp"></div>'+
'<button class="rb" title="Notes">'+IC.edit+'</button><button class="rb" title="Notifications">'+IC.bell+'</button><div class="av">HM</div></div>'+
'<div id="v8crumb"></div>'+
'<div id="v8l1"><div class="hd"><b>'+esc(SYS)+'</b><span class="v8chip ok">Simulated · 15 min</span></div>'+
'<label id="v8q">'+IC.search+'<input id="v8qi" placeholder="Search business system" autocomplete="off"><span class="k">/</span></label></div>'+
'<div id="v8l2"><div id="v8b"></div></div>'+
'<div id="v8chat">Ask Syntroper anything…<span class="sp"></span><span class="k">/</span><span class="go">'+IC.send+'</span></div>'+
'<div id="v8chip"></div>'
document.body.append(root)
const B=$$('v8b'),crumbEl=$$('v8crumb'),chip=$$('v8chip'),qi=$$('v8qi')

/* ---------- what can be listed ---------- */
const L5=()=>items.filter(n=>n.layer===5)
const LISTS={
  persona:{t:'Actor personas',ic:'persona',layer:6,get:()=>PERSONAS.map(p=>perItem[p[0]]).filter(Boolean)},
  app:{t:'Channel apps',ic:'app',layer:0,get:()=>APPS.map(a=>appItem[a])},
  uc:{t:'Use cases',ic:'uc',layer:1,get:()=>UCS.map(u=>u.item),group:n=>n.uc.ctx},
  ctx:{t:BC+'s',ic:'ctx',layer:3,get:()=>items.filter(n=>n.layer===3)},
  api:{t:'APIs',ic:'api',layer:2,get:()=>UCS.map(u=>u.apiItem),group:n=>n.uc.ctx},
  conn:{t:'Integrations',ic:'conn',layer:5,get:L5},
  point:{t:'Integration points',ic:'point',layer:4,get:()=>items.filter(n=>n.layer===4),group:n=>n.name.split(' · ')[0]},
}
types.forEach((t,i)=>LISTS['type'+i]={t:t+'s',dot:()=>colors[i],type:i,get:()=>L5().filter(n=>n.links[0].type===i)})
;[0,1,2].forEach(i=>LISTS['h'+i]={health:i,t:()=>lens==='s'?S_STATES[i]+' contexts':states[i]+' connections',dot:()=>palette[i],
  get:()=>lens==='s'?items.filter(n=>n.layer===3&&tech(n.name)[0]===i):L5().filter(n=>n.links[0].level===i)})
const lt=k=>{let t=LISTS[k].t;return typeof t==='function'?t():t}

/* ---------- view state: nav · list · detail (= something pinned) · search · legend · colours ---------- */
let view={mode:'nav',list:null,q:'',tab:0,f:''}
const short=n=>n.layer===4?n.name.split(' · ').slice(0,2).join(' · '):n.layer===5?n.links[0].use:n.name
const chipFor=(l,ctx)=>{if(l<0)return '';let S=ctx&&lens==='p'?RUN:LSTATES();return '<span class="v8chip" style="color:'+palette[l]+'"><span class="d"></span>'+S[l]+'</span>'}
const dotFor=l=>l<0?'':'<span class="dot" style="background:'+palette[l]+'"></span>'
function applyMap(){ /* the map shows what the sidebar is about */
  if(pinned)return show(pinned)
  filter=-1;rank=-1
  if(view.mode==='list'){let L=LISTS[view.list];if(L.layer!=null)filter=L.layer;if(L.type!=null)filter=7+L.type;if(L.health!=null)rank=L.health}
  show()}
function crumbs(){
  let c='<button data-c="home"><span class="lg8">C</span>'+esc(SYS)+'</button>'
  const seg=(k,t,cur)=>c+='<span class="sl">/</span><button data-c="'+k+'" class="'+(cur?'cur':'')+'">'+esc(t)+IC.chev+'</button>'
  if(view.mode==='nav'&&!pinned)seg('home','Galaxy',true)
  if(view.list)seg('list',lt(view.list),!pinned&&view.mode==='list')
  if(view.mode==='search')seg('search','Search “'+view.q+'”',!pinned)
  if(view.mode==='legend')seg('legend','How to read this',true)
  if(view.mode==='colours')seg('colours','Colours',true)
  if(pinned)seg('item',short(pinned),true)
  crumbEl.innerHTML=c
  crumbEl.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{let k=b.dataset.c
    if(k==='home'){view={mode:'nav',list:null,q:'',tab:0,f:''};select()}
    else if(k==='list'){view.mode='list';select()}
    else if(k==='search'){view.mode='search';select()}})}
function draw(){
  if(pinned)detail(pinned);else if(view.mode==='list')listView();else if(view.mode==='search')searchView()
  else if(view.mode==='legend')legendView();else if(view.mode==='colours')coloursView();else nav()
  crumbs()}

/* ---- nav: Codona's grouped menu, one row per layer ---- */
function navRow(k,count,extra=''){let L=LISTS[k]
  return '<button class="v8n'+(view.list===k?' on':'')+'" data-l="'+k+'">'+(L.ic?IC[L.ic]:'<span class="dot" style="background:'+L.dot()+'"></span>')+'<span>'+lt(k)+'</span><span class="c">'+count+'</span>'+extra+'</button>'}
function nav(){
  let n=k=>LISTS[k].get().length,K=LENSKEY[lens]
  let h='<div class="v8g">Lens</div><div class="v8seg"><button data-lens="s" class="'+(lens==='s'?'on':'')+'">Structure</button><button data-lens="p" class="'+(lens==='p'?'on':'')+'">Performance</button></div>'+
  '<div class="v8key">'+K[0]+[1,2,3].map(i=>'<span><i style="background:'+palette[i-1]+'"></i>'+K[i]+'</span>').join('')+'</div>'+
  '<div class="v8g">Business domain</div>'+navRow('persona',n('persona'))+navRow('app',n('app'))+navRow('uc',n('uc'))+navRow('ctx',n('ctx'))+
  '<div class="v8g">Integrations</div>'+navRow('conn',n('conn'))+navRow('point',n('point'))+navRow('api',n('api'))+navRow('type0',n('type0'))+navRow('type1',n('type1'))+navRow('type2',n('type2'))+
  '<div class="v8g">Health · '+(lens==='s'?'Structure':'Performance')+'</div>'+navRow('h0',n('h0'))+navRow('h1',n('h1'))+navRow('h2',n('h2'))+
  '<div class="v8g">Map</div>'+(lens==='s'?'<div class="v8sl"><div><span>Bundling</span><b>'+beta.toFixed(2)+'</b></div><input type="range" min="0" max="1" step=".05" value="'+beta+'"></div>':'')+
  '<button class="v8n" data-v="legend">'+IC.book+'<span>How to read this</span></button><button class="v8n" data-v="colours">'+IC.pal+'<span>Colours</span></button>'+
  '<div class="v8help"><kbd>Shift</kbd> peek while selected · <kbd>Esc</kbd> back · <kbd>Ctrl</kbd>+scroll level · <kbd>/</kbd> search</div>'
  B.innerHTML=h
  B.querySelectorAll('[data-lens]').forEach(b=>b.onclick=()=>setLens(b.dataset.lens))
  B.querySelectorAll('[data-l]').forEach(b=>{b.onclick=()=>openList(b.dataset.l)
    b.onmouseenter=()=>{if(pinned)return;let L=LISTS[b.dataset.l];filter=L.layer!=null?L.layer:L.type!=null?7+L.type:-1;rank=L.health!=null?L.health:-1;show()}
    b.onmouseleave=()=>applyMap()})
  B.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{view.mode=b.dataset.v;draw();applyMap()})
  let r=B.querySelector('.v8sl input');if(r)r.oninput=e=>{beta=+e.target.value;B.querySelector('.v8sl b').textContent=beta.toFixed(2);show(pinned)}
}
function openList(k){view={mode:'list',list:k,q:'',tab:0,f:''};trail=[];if(pinned)select();else{draw();applyMap()};B.scrollTop=0}

/* ---- one row for any item ---- */
function rowHTML(n,cls=''){
  let s='',m='',right='',l=hl(n)
  if(n.layer===6){let u=ucsOf(n);s=u.length+' use cases · '+list(uniq(u.flatMap(v=>v.apps)));right=dotFor(l)}
  else if(n.layer===0){let u=ucsOf(n);s='Owned by '+APP_TEAM[n.name]+' · '+u.length+' use cases';right=dotFor(l)}
  else if(n.layer===3){let T=tech(n.name);s=(TEAM_OF[n.name]||'Unassigned')+' · '+T[1];m=ucsOf(n).length+' use cases · '+n.links.length+' connections';right=chipFor(l,true)}
  else if(n.layer===1){let u=n.uc;s=u.persona+' · '+list(u.apps);m=u.links.length?u.links.length+' connection'+(u.links.length>1?'s':''):'No integrations';right=dotFor(ucLv(u))}
  else if(n.layer===2){s=n.uc.name;right=dotFor(ucLv(n.uc))}
  else{let e=n.links[0];if(n.layer===4)s=e.use+' · '+(n.name.includes(' · Out · ')?'sends':'receives');else s=e.route
    m=types[e.type]+(lens==='p'?' · '+e.ms.toLocaleString()+' ms · '+e.errors+' failed of '+e.count.toLocaleString():'')
    right=lens==='p'?dotFor(e.level):'<span class="dot" style="background:'+colors[e.type]+'"></span>'}
  return '<button class="v8r '+cls+'" data-i="'+n.id+'"><div class="t"><b>'+esc(short(n))+'</b>'+right+'</div>'+(s?'<div class="s">'+esc(s)+'</div>':'')+(m?'<div class="m">'+esc(m)+'</div>':'')+'</button>'}
function wire(el){el.querySelectorAll('[data-i]').forEach(b=>{let n=items[+b.dataset.i]
  b.onclick=()=>pinned?go(n):select(n)
  b.onmouseenter=()=>show(n)   /* the sidebar is the hover now: rows light their item on the map */
  b.onmouseleave=()=>applyMap()})}
function rowsWithGroups(list,group,cls){let h='',g0=null
  for(let n of list){if(group){let g=group(n);if(g!==g0){h+='<div class="v8sub">'+esc(g)+'</div>';g0=g}}h+=rowHTML(n,cls)}return h}

/* ---- list ---- */
function listView(){let L=LISTS[view.list],all=L.get(),f=view.f.trim().toLowerCase()
  let rows=f?all.filter(n=>(n.name+' '+(n.links[0]?.route||'')+' '+(n.uc?.ctx||'')).toLowerCase().includes(f)):all
  B.innerHTML='<div class="v8top"><button class="bk" data-b>'+IC.back+'<span>Go back</span></button></div>'+
  '<div class="v8h"><h2>'+esc(lt(view.list))+'</h2><span class="v8chip">'+all.length+'</span></div>'+
  (L.health!=null?'<p class="v8p">'+(lens==='s'?'Structure lens · strategic health of the code':'Performance lens · simulated, last 15 min')+'</p>':'')+
  '<label class="v8f">'+IC.search+'<input placeholder="Filter '+esc(lt(view.list).toLowerCase())+'" value="'+esc(view.f)+'"></label>'+
  '<div class="v8rows">'+(rows.length?rowsWithGroups(rows,f?null:L.group):'<div class="v8empty">Nothing matches “'+esc(view.f)+'”.</div>')+'</div>'
  B.querySelector('[data-b]').onclick=()=>{view={mode:'nav',list:null,q:'',tab:0,f:''};draw();applyMap()}
  let inp=B.querySelector('.v8f input');inp.oninput=()=>{view.f=inp.value;let p=inp.selectionStart;listView();let i2=B.querySelector('.v8f input');i2.focus();i2.setSelectionRange(p,p)}
  wire(B)}

/* ---- search (top field) ---- */
function searchView(){let term=view.q.trim().toLowerCase()
  let L=items.filter(n=>(n.name+' '+(n.layer===5?n.links[0].route:'')).toLowerCase().includes(term)).sort((a,b)=>Number(b.name.toLowerCase()===term)-Number(a.name.toLowerCase()===term)||ORDER.indexOf(a.layer)-ORDER.indexOf(b.layer))
  let h='<div class="v8top"><button class="bk" data-b>'+IC.back+'<span>Go back</span></button></div><div class="v8h"><h2>Results</h2><span class="v8chip">'+L.length+'</span></div>'
  if(!L.length)h+='<div class="v8empty">No matches for “'+esc(view.q)+'”.</div>'
  let g0=null;for(let n of L.slice(0,200)){if(n.layer!==g0){h+='<div class="v8sub">'+plain[n.layer]+'s</div>';g0=n.layer}h+=rowHTML(n)}
  B.innerHTML=h;B.querySelector('[data-b]').onclick=()=>{qi.value='';view.q='';view.mode=view.list?'list':'nav';draw();applyMap()};wire(B)}
qi.oninput=()=>{view.q=qi.value;if(!qi.value.trim()){view.mode=view.list?'list':'nav'}else view.mode='search';if(pinned){trail=[];select()}else{draw();applyMap()}}
qi.onkeydown=e=>{if(e.key==='Enter')B.querySelector('[data-i]')?.click();if(e.key==='Escape'){qi.value='';qi.oninput();qi.blur()}}

/* ---- legend + colours (were floating panels) ---- */
function legendView(){B.innerHTML='<div class="v8top"><button class="bk" data-b>'+IC.back+'<span>Go back</span></button></div><div class="lgwrap">'+LEGEND+'</div>'
  B.querySelector('[data-b]').onclick=()=>{view.mode=view.list?'list':'nav';draw();applyMap()}}
const CN=[['sel','Selected'],['ok','Good'],['warn','Warning'],['bad','Critical'],['api','API call'],['evt','Event'],['ptn','Partner API'],['dim','Unrelated text']]
function coloursView(){B.innerHTML='<div class="v8top"><button class="bk" data-b>'+IC.back+'<span>Go back</span></button></div><div class="v8h"><h2>Colours</h2></div><p class="v8p">Hover or change a colour and the map shows where it’s used the most. Kept until you reload.</p>'+
  '<div class="cols">'+CN.map(([k,t])=>'<label data-k="'+k+'">'+t+'<code>'+C[k].toLowerCase()+'</code><input type="color" data-c="'+k+'" value="'+C[k].toLowerCase()+'"></label>').join('')+'</div><p class="v8p colWhere" style="font-size:12.5px;color:#92959D"></p><button class="v8btn" id="v8reset">Reset to defaults</button>'
  B.querySelector('[data-b]').onclick=()=>{colKey=null;let p=colPid;colPid=null;view.mode=view.list?'list':'nav';if(p!=null)select(items[p],false,'keep');else{draw();applyMap()}}
  wireColours(B)   /* galaxy_v7.js: hover / focus / change → colourContext(k) */
  $$('v8reset').onclick=()=>{Object.assign(C,DEF);recolour();colKey=null;coloursView();applyMap()}}
$$('cols').onclick=()=>{if(view.mode==='colours')return;colPid=pinned?pinned.id:null;colKey=null;if(pinned){trail=[];pinned=null}view.mode='colours';draw();applyMap()}

/* ---- detail: everything the hover card + right panel said, in Codona's detail layout ---- */
function detail(it){
  let L=it.links,e=it.ranked[0],broad=it.layer===0||it.layer===3||it.layer===6,l=hl(it)
  let backT=trail.length?short(trail.at(-1)):view.mode==='search'?'Results':view.list?lt(view.list):'Galaxy'
  let h='<div class="v8top"><button class="bk" data-b>'+IC.back+'<span>'+esc(backT)+'</span></button><button class="pin" data-pin title="Show it on the map">'+PIN8+'</button></div>'+
  '<div class="v8t" style="padding-top:12px">'+plain[it.layer]+'</div><div class="v8h" style="padding-top:2px"><h2>'+esc(short(it))+'</h2>'+chipFor(l,it.layer===3)+'</div>'
  let tabs=[]
  if(broad){let ucs=ucsOf(it),ctxs=uniq(ucs.map(u=>u.ctx)),pers=uniq(ucs.map(u=>u.persona)),apps=uniq(ucs.flatMap(u=>u.apps)),out=L.filter(x=>x.source===it.name).length
    let bc=BC.toLowerCase()+(ctxs.length>1?'s':'')
    h+='<p class="v8p">'+(it.layer===3?'Manages '+(roles[it.name]||it.name.toLowerCase())+'. '+out+' outgoing and '+(L.length-out)+' incoming connections.'
      :it.layer===0?'Used by '+list(pers)+'. Exposes '+ucs.length+' use cases from '+ctxs.length+' '+bc+'.'
      :'Performs '+ucs.length+' use cases across '+ctxs.length+' '+bc+', using '+list(apps)+'.')+'</p>'
    if(it.layer===3){let T=tech(it.name);h+=facts([['Owned by',TEAM_OF[it.name]||'Unassigned'],['Stack',T[1]],['Strategic','<span style="color:'+palette[T[0]]+'">'+S_STATES[T[0]]+'</span> · '+T[2]],['Runtime','<span style="color:'+palette[RUNLV[it.name]]+'">'+RUN[RUNLV[it.name]]+'</span>'],['Personas',list(pers)],['Channel apps',list(apps)]])}
    if(it.layer===0)h+=facts([['Owned by',APP_TEAM[it.name]],['Teams behind it',list(uniq(ctxs.map(c=>TEAM_OF[c])))]])
    if(it.layer===6)h+=facts([['Channel apps',list(apps)],['Teams serving them',list(uniq(ctxs.map(c=>TEAM_OF[c])))]])
    let total=L.reduce((s,x)=>s+x.count,0),bad=L.reduce((s,x)=>s+x.errors,0)
    h+=metrics([[ucs.length,'Use cases'],[L.length,'Connections'],[lens==='p'?pct(total,bad):ctxs.length,lens==='p'?'Success':'Contexts']])
    if(L.length&&lens==='p')h+='<div class="v8sev">'+states.map((v,i)=>'<span style="color:'+palette[i]+'">'+L.filter(x=>x.level===i).length+' '+v.replace(/^\w/,c=>c.toLowerCase())+'</span>').join('')+'</div>'
    tabs=[['Use cases',ucs.length,()=>rowsWithGroups(ucs.map(u=>u.item),it.layer===3?null:n=>n.uc.ctx,'li')],
          ['Connections',L.length,()=>L.length?it.ranked.map(x=>rowHTML(PTS.get(x).find(n=>n.layer===5))).join(''):'<div class="v8empty">No connections.</div>']]
  }else if(it.layer<=2){let u=it.uc,T=tech(u.ctx)
    h+='<p class="v8p">'+(it.layer===2?'Entry point for “'+esc(u.name)+'” in '+u.ctx+'.':u.persona+' does this in '+list(u.apps)+'.')+(u.links.length?'':' No integrations, it is served inside '+u.ctx+'.')+'</p>'
    h+=facts([it.layer===2?['Use case',u.name]:['API',u.api],['Actor persona',u.persona],['Channel apps',list(u.apps)],[BC,u.ctx],['Owned by',TEAM_OF[u.ctx]||'Unassigned'],lens==='s'&&['Stack',T[1]]])
    if(L.length&&lens==='p'){let total=L.reduce((s,x)=>s+x.count,0),bad=L.reduce((s,x)=>s+x.errors,0);h+=metrics([[total.toLocaleString(),'Attempts'],[bad,'Failures'],[pct(total,bad),'Success']])}
    let rel=[perItem[u.persona],...u.apps.map(a=>appItem[a]),CTX[u.ctx],it.layer===2?u.item:u.apiItem].filter(Boolean)
    tabs=[['Connections',L.length,()=>L.length?it.ranked.map(x=>rowHTML(PTS.get(x).find(n=>n.layer===5))).join(''):'<div class="v8empty">No integrations. This use case is served inside its own '+BC.toLowerCase()+'.</div>'],
          ['Related',rel.length,()=>rel.map(n=>rowHTML(n)).join('')]]
  }else{let src=e.source
    h+='<p class="v8p">'+(it.layer===4?'Where '+esc(it.name.split(' · ')[0])+(it.name.includes(' · Out · ')?' sends':' receives')+' “'+esc(e.use)+'”.':'Part of “'+esc(e.use)+'”.')+'</p>'
    h+=facts([['Type',types[e.type]],['Sender',src+' · '+(TEAM_OF[src]||'')],['Receivers',e.receivers.map(r=>r+(TEAM_OF[r]?' · '+TEAM_OF[r]:' · partner')).join('<br>')]])
    if(lens==='p')h+=metrics([[e.count.toLocaleString(),'Attempts'],[e.errors,'Failures'],[pct(e.count,e.errors),'Success']])
    h+='<div class="v8req">'+explain(e)+(lens==='p'?'<p style="color:#92959D;font-size:12px">Last '+(e.type===1?'delivery':'response')+' · '+e.ms.toLocaleString()+' ms · simulated</p>':'')+'</div>'
    let uc=UCS.find(u=>u.links.includes(e))
    tabs=[['Route',1+e.receivers.length,()=>[e.source,...e.receivers].map(name=>{let n=CTX[name]
        return '<button class="v8r li" '+(n?'data-i="'+n.id+'"':'disabled')+'><div class="t"><b>'+esc(name)+'</b><span class="v8chip">'+(name===e.source?'Sender':n?e.type===1?'Subscriber':'Receiver':'External partner')+'</span></div>'+(n?'<div class="s">'+esc(TEAM_OF[name]||'')+'</div>':'')+'</button>'}).join('')],
          ['Triggered by',uc?1:0,()=>uc?'<code>'+e.api+'</code>'+rowHTML(uc.item):'<div class="v8empty">No use case found.</div>']]
  }
  h+='<div class="v8deg"><span><i style="background:var(--sel)"></i>Selected</span><span><i></i>Direct</span><span><i style="opacity:.5"></i>Through integrations</span></div>'
  if(view.tab>=tabs.length)view.tab=0
  h+='<div class="v8tabs">'+tabs.map((t,i)=>'<button data-t="'+i+'" class="'+(i===view.tab?'on':'')+'">'+t[0]+'<span class="c">'+t[1]+'</span></button>').join('')+'</div><div class="v8tc">'+tabs[view.tab][2]()+'</div>'
  B.innerHTML=h
  B.querySelector('[data-b]').onclick=()=>trail.length?(view.tab=0,select(trail.pop(),true)):select()
  B.querySelector('[data-pin]').onclick=()=>locate(it)
  B.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{view.tab=+b.dataset.t;let st=B.scrollTop;detail(it);B.scrollTop=st})
  /* rows inside a detail: hover previews on the map, leave returns to the selection */
  B.querySelectorAll('.v8tc [data-i]').forEach(b=>{let n=items[+b.dataset.i];b.onclick=()=>{view.tab=0;go(n)};b.onmouseenter=()=>show(n);b.onmouseleave=()=>show(pinned)})
}

/* ---------- engine hooks ---------- */
select=function(it,keep=false,how){
  if(!keep)trail=[]
  if(it&&(!pinned||pinned.id!==it.id))view.tab=0
  rank=-1;last=null;hideChip();pinned=it||null;filter=-1
  if(!it){draw();applyMap();return}
  show(it);if(how!=='canvas'&&how!=='keep')locate(it)
  draw();B.scrollTop=0}
go=function(n){if(pinned)trail.push(pinned);select(n,true)}
const _setLens=setLens
setLens=function(v){_setLens(v);if(!pinned){draw();applyMap()}}
const _recolour=recolour
recolour=function(){_recolour();if(!pinned&&view.mode!=='colours')draw()}  /* redrawing the colours view would drop the open picker */
function hideChip(){chip.style.display='none';chip.dataset.id=''}
preview=function(it,e){
  if(pinned&&!shift){if(last!=null){last=null;show(pinned)}hideChip();return}
  if(it!==last){last=it;if(it)show(it);else applyMap()}
  if(!it||it===pinned){hideChip();return}
  if(chip.dataset.id!==String(it.id)){chip.dataset.id=it.id;let l=it.layer===1||it.layer===2?ucLv(it.uc):hl(it)
    chip.innerHTML=(l>=0?'<span class="d" style="background:'+palette[l]+'"></span>':'')+esc(short(it))+'<em>'+plain[it.layer]+(pinned?' · Shift peek':'')+'</em>'}
  chip.style.display='flex'
  let w=chip.offsetWidth;chip.style.left=Math.min(innerWidth-w-8,e.clientX+14)+'px';chip.style.top=(e.clientY+16)+'px'}
svg.onpointerleave=()=>{hideChip();last=null;lastEv=null;if(pinned)show(pinned);else applyMap()}
addEventListener('keyup',e=>{if(e.key==='Shift'){hideChip();if(!pinned)applyMap()}})
onkeydown=e=>{
  if(e.key==='Escape'){if(document.activeElement===qi)return;if(pinned){trail.length?select(trail.pop(),true):select()}else if(view.mode!=='nav'){view={mode:'nav',list:null,q:'',tab:0,f:''};qi.value='';draw();applyMap()}}
  if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')){e.preventDefault();qi.focus()}}
/* "Explore Messaging" style deep link for tests: #v8=<item name> */
window.V8={select:n=>select(items.find(i=>i.name===n||short(i)===n)),openList,view:()=>view}
draw();update();applyMap()
})()
