/* Galaxy G8 · Codona V2 embed — FB226 (18 Dec 2026, Hamza). Runs AFTER galaxy_v7.js, like galaxy_v8.js, but draws no chrome
   at all: the page is only the diagram, transparent, inside an iframe on the Codona V2 canvas (source/fb226.src.html).
   Codona V2's own sidebar shows the lists and details. This file works out what they say (the same data and rules as V8)
   and hands the parent ready HTML that uses Codona V2's own classes (.ch, .back, .grp-h, .row, .count …).
   Parent → here: window.G8 (open lists, select, hover, back, tabs, filters, zoom). Here → parent: parent.G8P.changed()/cam().
   Changes from V8 (Hamza 18 Dec): Structure lens only, no search/filter field, dots first then icons, no repeated type text,
   no metric cards (facts list instead), DS chips without dots, routes as "Sender ▸ Receivers" on the right. */
(function(){
const $$=id=>document.getElementById(id), P=window.parent
const tell=k=>{try{P.G8P&&P.G8P[k]&&P.G8P[k]()}catch(e){}}
/* ---------- geometry: free canvas = right of the V2 sidebar, under the crumb bar (the parent sends the insets) ---------- */
let IL=0,IT=56
const CX=()=>(IL+innerWidth)/2, CY=()=>(IT+innerHeight)/2
const B8=()=>Math.max(160,Math.min(innerWidth-IL-48,innerHeight-IT-48))/1100
update=function(){scale=B8()*z
  $$('pan').setAttribute('transform','translate('+(CX()+x)+','+(CY()+y)+') scale('+scale+')')
  clearTimeout(pinT);if(pinned)pinT=setTimeout(drawPin,120);tell('cam')}
onresize=()=>update()
locate=function(it,tz=zFor(it)){if(!it)return;if((it.layer===0||it.layer===6)&&tz<=LVZ[1])return fly(0,0,1)
  let [u,v]=pt(it.r,it.a),s=B8()*tz;fly(-u*s,-v*s,tz)}
svg.onwheel=e=>{last=null;hideChip();e.preventDefault()
  if(e.ctrlKey||e.metaKey){if(Math.abs(e.deltaY)<4||Date.now()-lastStep<420)return;lastStep=Date.now();dive(e.deltaY<0?1:-1);return}
  zoom(Math.exp(-e.deltaY*.0014),e.clientX-CX(),e.clientY-CY())}

/* ---------- speed: highlights go through SHOW, one per frame (see preview). Tried 18 Dec: exposing show to galaxy_fast.js's
   overlay hover; the overlay lost the dim + purple selection in this page and pointer moves were no faster, so it stays off. ---------- */
const SHOW=it=>show(it)
/* ---------- chrome off: only the map ---------- */
document.head.insertAdjacentHTML('beforeend','<style>'+
'aside,article,#tip,#key,footer,nav,#v7toast,#howto{display:none!important}'+
'html,body{background:transparent!important;background-image:none!important}'+
'#g8chip{position:fixed;z-index:12;pointer-events:none;background:#2B2D33;color:#fff;border-radius:8px;padding:4px 9px;font:500 12px/1.4 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 18px #0008;display:none;align-items:center;gap:7px}'+
'#g8chip .d{width:7px;height:7px;border-radius:50%}#g8chip em{font:400 11.5px Inter,system-ui,sans-serif;font-style:normal;color:#B4B6BC}'+
'</style>')
const chip=document.createElement('div');chip.id='g8chip';document.body.append(chip)
function hideChip(){chip.style.display='none';chip.dataset.id=''}
if(lens!=='s')setLens('s')   /* Structure only (Hamza 18 Dec: no Structure / Performance toggle) */
/* the centre says the business system's name */
try{const nm=window.G8_SYS;if(nm)document.querySelectorAll('#map text').forEach(t=>{if(t.textContent==='Commerce Platform')t.textContent=nm})}catch(e){}

/* ---------- small pieces of HTML (Codona V2 classes; icons drawn like V2's: 24 box, stroke 1.5) ---------- */
const SV=(d,s=16)=>'<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke-width="1.5" aria-hidden="true">'+d+'</svg>'
const ICB={back:SV('<path d="M19 12H5M12 19l-7-7 7-7"/>'),chev:SV('<path d="m6 9 6 6 6-6"/>',14),
  filter:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path transform="translate(3 6)" d="M 3 6 L 15 6 M 0 0 L 18 0 M 6 12 L 12 12"/></svg>',
  pin:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s-5-4.6-5-8.5a5 5 0 0 1 10 0C13 10.4 8 15 8 15z" fill="currentColor"/><circle cx="8" cy="6.5" r="1.9" fill="var(--v2-panel,#131417)"/></svg>',
  coll:SV('<path d="m7 15 5-5 5 5M7 9l5-5 5 5" transform="translate(0 3)"/>')}
/* the small arrow between sender and receivers: a filled triangle with rounded corners, no line */
const AR='<svg class="g8ar" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M2.3 1.5 6.2 3.6a.45.45 0 0 1 0 .8L2.3 6.5a.45.45 0 0 1-.66-.4V1.9a.45.45 0 0 1 .66-.4z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>'
const DOT=c=>'<span class="st hd g8d"><i style="background:'+c+'"></i></span>'
const HC=['ok','warn','bad']
const CHIP=l=>l<0?'':'<span class="g8chip g8-'+HC[l]+'">'+S_STATES[l]+'</span>'
const routeOf=e=>'<span class="g8rt">'+esc(e.source)+AR+esc(e.receivers.join(', '))+'</span>'
const n_=(v,one,many)=>v+' '+(v===1?one:many)

/* ---------- what can be listed (as V8). "Use\u00a0cases" has a no-break space: FB172 renames every "Use cases" in the V2 sidebar to "Use case specs" ---------- */
const L5=()=>items.filter(n=>n.layer===5)
const LISTS={
  persona:{t:'Actor personas',layer:6,get:()=>PERSONAS.map(p=>perItem[p[0]]).filter(Boolean)},
  app:{t:'Channel apps',layer:0,get:()=>APPS.map(a=>appItem[a])},
  uc:{t:'Use\u00a0cases',layer:1,get:()=>UCS.map(u=>u.item),group:n=>n.uc.ctx},
  ctx:{t:'Bounded contexts',layer:3,get:()=>items.filter(n=>n.layer===3),ctx:1},
  conn:{t:'Integrations',layer:5,get:L5,types:1},
  point:{t:'Integration points',layer:4,get:()=>items.filter(n=>n.layer===4),group:n=>n.name.split(' · ')[0],types:1},
  api:{t:'APIs',layer:2,get:()=>UCS.map(u=>u.apiItem),group:n=>n.uc.ctx},
}
;['API calls','Events','Partner APIs'].forEach((t,i)=>LISTS['type'+i]={t,type:i,get:()=>L5().filter(n=>n.links[0].type===i)})
;['Modern contexts','Obsolete contexts','Critical risk contexts'].forEach((t,i)=>LISTS['h'+i]={t,health:i,ctx:1,get:()=>items.filter(n=>n.layer===3&&tech(n.name)[0]===i)})

/* ---------- view state ---------- */
const fresh=k=>({mode:k?'list':'nav',list:k||null,tab:0,f:{},grp:true,shut:{}})
let view=fresh()
const short=n=>n.layer===4||n.layer===5?n.links[0].use:n.name
const lvOf=n=>n.layer===1||n.layer===2?ucLv(n.uc):hl(n)
/* FB233 (18 Dec, Hamza): every list has its own filters, as Codona V2 old had (per-layer sections, checkboxes, counts).
   Several ticks in one section = any of them (OR); ticks in different sections must all hold (AND). */
const ctxsOf=n=>n.layer===1||n.layer===2?[n.uc.ctx]:n.layer===3?[n.name]:n.layer===4?[n.name.split(' · ')[0]]:n.layer===5?[n.links[0].source,...n.links[0].receivers]:uniq(ucsOf(n).map(u=>u.ctx))
const FX={
  health:{t:'Health',v:n=>[lvOf(n)].filter(l=>l>=0),all:()=>[0,1,2],lbl:i=>S_STATES[i],c:i=>palette[i]},
  type:{t:'Integration type',v:n=>[n.links[0]&&n.links[0].type],all:()=>[0,1,2],lbl:i=>types[i],c:i=>colors[i]},
  method:{t:'HTTP method',v:n=>[n.uc.api.split(' ')[0]]},
  owner:{t:'Owner',v:n=>n.layer===0?[APP_TEAM[n.name]]:uniq(ctxsOf(n).map(c=>TEAM_OF[c]||'Unassigned'))},
  persona:{t:'Actor persona',v:n=>n.layer===1||n.layer===2?[n.uc.persona]:uniq(ucsOf(n).map(u=>u.persona))},
  app:{t:'Channel app',v:n=>n.layer===1||n.layer===2?n.uc.apps:uniq(ucsOf(n).flatMap(u=>u.apps))},
  ctx:{t:'Bounded context',v:ctxsOf},
  stack:{t:'Stack',v:n=>[tech(n.name)[1]]},
  ints:{t:'Integrations',v:n=>[n.uc.links.length?'Has integrations':'No integrations'],all:()=>['Has integrations','No integrations']},
  sender:{t:'Sender',v:n=>[n.links[0].source]},
  recv:{t:'Receiver',v:n=>n.links[0].receivers},
}
const FSETS={persona:['app','ctx','health'],app:['owner','persona','health'],uc:['owner','persona','app','ctx','ints','health'],ctx:['owner','stack','health'],
  conn:['type','sender','recv','health'],point:['type','ctx','health'],api:['method','ctx','owner','health'],type0:['sender','recv','health'],type1:['sender','recv','health'],type2:['sender','recv','health'],
  h0:['owner','stack'],h1:['owner','stack'],h2:['owner','stack']}
const fv=(k,n)=>FX[k].v(n).filter(x=>x!=null&&x!=='').map(String)
const fOk=(n,skip)=>Object.entries(view.f).every(([k,a])=>k===skip||!a.length||fv(k,n).some(v=>a.includes(v)))
const fN=()=>Object.values(view.f).reduce((a,x)=>a+x.length,0)
const filtered=()=>{let L=LISTS[view.list],all=L.get()
  return all.filter(n=>fOk(n))}
function applyMap(){if(pinned)return SHOW(pinned)
  filter=-1;rank=-1
  if(view.mode==='list'){let L=LISTS[view.list];if(L.layer!=null)filter=L.layer;if(L.type!=null)filter=7+L.type;if(L.health!=null)rank=L.health}
  SHOW()}

/* ---------- one row for any item: dot first, then the name, then what's new about it on the right ---------- */
function rowHTML(n,inDetail){
  let l=lvOf(n),right='',dot='',cls='row g8r'
  if(n.layer===3){let u=ucsOf(n).length,c=n.links.length
    return '<button class="row bcc g8c" data-g8i="'+n.id+'"><span class="bcc-b"><span class="bcc-t"><span class="nm">'+esc(n.name)+'</span>'+CHIP(l)+'</span>'+
      '<span class="bcc-d">'+n_(u,'use case','use cases')+' · '+n_(c,'connection','connections')+'</span></span></button>'}
  if(n.layer>=4&&n.layer<=5){let e=n.links[0];dot=DOT(colors[e.type]);right=routeOf(e)}
  else{dot=l>=0?DOT(palette[l]):''
    if(n.layer===6||n.layer===0)right='<span class="g8m">'+n_(ucsOf(n).length,'use case','use cases')+'</span>'
    else if(n.layer===1)right='<span class="g8m">'+(n.uc.links.length?n_(n.uc.links.length,'connection','connections'):'No integrations')+'</span>'
    else if(n.layer===2)right='<span class="g8m">'+esc(n.uc.name)+'</span>'}
  return '<button class="'+cls+(inDetail?' li':'')+'" data-g8i="'+n.id+'">'+dot+'<span class="nm" title="'+esc(short(n))+'">'+esc(short(n))+'</span>'+right+'</button>'}
function grouped(list,group,key,inDetail){
  if(!group)return list.map(n=>rowHTML(n,inDetail)).join('')
  let G=new Map();list.forEach(n=>{let g=group(n);(G.get(g)||G.set(g,[]).get(g)).push(n)})
  let h='';G.forEach((ns,g)=>{let k=key+'::'+g,shut=!!view.shut[k]
    h+='<div class="grp"><button class="grp-h cx-gh g8gh" data-g8g="'+esc(k)+'" aria-expanded="'+!shut+'">'+esc(g)+'<span class="count">'+ns.length+'</span><span class="r">'+ICB.chev+'</span></button>'+
      (shut?'':ns.map(n=>rowHTML(n,inDetail)).join(''))+'</div>'})
  return h}
const head=(back,title,tools)=>'<div class="ch"><button class="back g8back" data-g8b>'+ICB.back+esc(back)+'</button><div class="ch-row"><h2>'+title+'</h2>'+(tools||'')+'</div></div>'

/* ---------- list ---------- */
function listHTML(){let L=LISTS[view.list],rows=filtered(),all=L.get().length,f=fN()
  let tools='<button class="ib cx-ibtn fbtn'+(f?' on':'')+'" data-g8f aria-label="Filter '+esc(L.t)+'" title="Filter">'+ICB.filter+(f?'<i class="g8fn">'+f+'</i>':'')+'</button>'
  if(L.group&&view.grp)tools+='<button class="ib cx-ibtn" data-g8all aria-label="Collapse all groups" title="Collapse all">'+ICB.coll+'</button>'
  return head('Go back',esc(L.t)+' ('+(rows.length===all?all:rows.length+' of '+all)+')',tools)+
    '<div class="scroll g8s">'+(rows.length?grouped(rows,view.grp?L.group:null,view.list):'<div class="g8e">Nothing matches these filters. <button data-g8clr>Clear filters</button></div>')+'</div>'}

/* ---------- detail ---------- */
const facts=r=>'<dl class="g8facts">'+r.filter(Boolean).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
function detailHTML(it){
  let L=it.links,e=it.ranked[0],broad=it.layer===0||it.layer===3||it.layer===6,l=lvOf(it)
  let backT=trail.length?short(trail.at(-1)):view.list?LISTS[view.list].t:'Galaxy'
  let h='<div class="ch"><div class="g8top"><button class="back g8back" data-g8b>'+ICB.back+esc(backT)+'</button><button class="ib g8pin" data-g8pin aria-label="Show it on the map" title="Show it on the map">'+ICB.pin+'</button></div>'+
    '<div class="ch-row"><h2>'+esc(short(it))+'</h2>'+CHIP(l)+'</div></div><div class="scroll g8s g8det">'
  let tabs=[]
  if(broad){let ucs=ucsOf(it),ctxs=uniq(ucs.map(u=>u.ctx)),pers=uniq(ucs.map(u=>u.persona)),apps=uniq(ucs.flatMap(u=>u.apps)),out=L.filter(x=>x.source===it.name).length
    let bc='bounded context'+(ctxs.length>1?'s':'')
    h+='<p class="g8p">'+(it.layer===3?'Manages '+esc(roles[it.name]||it.name.toLowerCase())+'. '+out+' outgoing and '+(L.length-out)+' incoming connections.'
      :it.layer===0?'Used by '+list(pers)+'. Exposes '+ucs.length+' use cases from '+ctxs.length+' '+bc+'.'
      :'Performs '+ucs.length+' use cases across '+ctxs.length+' '+bc+', using '+list(apps)+'.')+'</p>'
    let F=[]
    if(it.layer===3){let T=tech(it.name);F=[['Owned by',TEAM_OF[it.name]||'Unassigned'],['Stack',T[1]],['Why',T[2]],['Personas',list(pers)],['Channel apps',list(apps)]]}
    if(it.layer===0)F=[['Owned by',APP_TEAM[it.name]],['Teams behind it',list(uniq(ctxs.map(c=>TEAM_OF[c])))]]
    if(it.layer===6)F=[['Channel apps',list(apps)],['Teams serving them',list(uniq(ctxs.map(c=>TEAM_OF[c])))]]
    F.push(['Use\u00a0cases',ucs.length],['Connections',L.length]);if(it.layer!==3)F.push(['Bounded contexts',ctxs.length])
    h+=facts(F)
    tabs=[['Use\u00a0cases',ucs.length,()=>grouped(ucs.map(u=>u.item),it.layer===3?null:n=>n.uc.ctx,'d'+it.id,true)],
          ['Connections',L.length,()=>L.length?it.ranked.map(x=>rowHTML(PTS.get(x).find(n=>n.layer===5),true)).join(''):'<div class="g8e">No connections.</div>']]
  }else if(it.layer<=2){let u=it.uc,T=tech(u.ctx)
    h+='<p class="g8p">'+(it.layer===2?'Entry point for “'+esc(u.name)+'” in '+esc(u.ctx)+'.':esc(u.persona)+' does this in '+list(u.apps)+'.')+(u.links.length?'':' No integrations, it is served inside '+esc(u.ctx)+'.')+'</p>'
    h+=facts([it.layer===2?['Use case',esc(u.name)]:['API',esc(u.api)],['Actor persona',esc(u.persona)],['Channel apps',list(u.apps)],['Bounded context',esc(u.ctx)],['Owned by',TEAM_OF[u.ctx]||'Unassigned'],['Stack',T[1]],it.layer===1?['Chat room',roomFact(u)]:null])
    if(it.layer===1)h+=ucExtras(u)   /* FB231: chat room, Explore implementation / Show evidence, Steps summary (from Codona V2 old) */
    let rel=[perItem[u.persona],...u.apps.map(a=>appItem[a]),CTX[u.ctx],it.layer===2?u.item:u.apiItem].filter(Boolean)
    tabs=[['Connections',L.length,()=>L.length?it.ranked.map(x=>rowHTML(PTS.get(x).find(n=>n.layer===5),true)).join(''):'<div class="g8e">No integrations. This use case is served inside its own bounded context.</div>'],
          ['Related',rel.length,()=>rel.map(n=>rowHTML(n,true)).join('')]]
  }else{let src=e.source
    h+='<p class="g8p">'+esc(e.why||'')+'</p>'
    h+=facts([['Type',types[e.type]],['Sender',esc(src)+(TEAM_OF[src]?' · '+TEAM_OF[src]:'')],['Receivers',e.receivers.map(r=>esc(r)+(TEAM_OF[r]?' · '+TEAM_OF[r]:' · partner')).join('<br>')]])
    h+='<code class="g8code">'+e.request+'<br><span>↳ '+e.reply+'</span></code>'
    let uc=UCS.find(u=>u.links.includes(e))
    tabs=[['Route',1+e.receivers.length,()=>[e.source,...e.receivers].map(name=>{let n=CTX[name]
        return '<button class="row g8r li" '+(n?'data-g8i="'+n.id+'"':'disabled')+'><span class="nm">'+esc(name)+'</span><span class="g8m">'+(name===e.source?'Sender':n?e.type===1?'Subscriber':'Receiver':'External partner')+'</span></button>'}).join('')],
          ['Triggered by',uc?1:0,()=>uc?rowHTML(uc.item,true):'<div class="g8e">No use case found.</div>']]
  }
  if(view.tab>=tabs.length)view.tab=0
  h+='<div class="g8tabs" role="tablist">'+tabs.map((t,i)=>'<button role="tab" data-g8t="'+i+'" aria-selected="'+(i===view.tab)+'" class="'+(i===view.tab?'on':'')+'">'+t[0]+'<span class="count">'+t[1]+'</span></button>').join('')+'</div><div class="g8tc">'+tabs[view.tab][2]()+'</div></div>'
  return h}

/* ---------- FB231 (18 Dec, Hamza): the use case extras Codona V2 old had. Test data = Complete Checkout (its room, levels,
   evidence file), so the buttons use the V2 shell's own actions (data-act) and work the same for every use case ---------- */
const SPK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="g8spk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><path fill="url(#g8spk)" d="M10 2.5l1.9 5.1 5.1 1.9-5.1 1.9L10 16.5l-1.9-5.1L3 9.5l5.1-1.9zM18 13l.95 2.55L21.5 16.5l-2.55.95L18 20l-.95-2.55L14.5 16.5l2.55-.95zM18.5 2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>'
const USERS='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V21M9 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-1.5a4 4 0 0 0-3-3.87M16 3.63a4 4 0 0 1 0 7.75"/></svg>'
const CHEVR='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>'
const chipS=t=>'<span class="g8sc">'+esc(t)+'</span>'
function stepsSummary(u){let L=u.links,ctxs=uniq(L.flatMap(e=>[e.source,...e.receivers]).filter(c=>c!==u.ctx))
  let s=esc(u.persona)+' starts “'+esc(u.name)+'” in '+list(u.apps)+'. '+esc(u.ctx)+' handles it through '+chipS(u.api)
  if(L.length){let ev=L.filter(e=>e.type===1).length,pa=L.filter(e=>e.type===2).length
    s+=', which reaches '+ctxs.slice(0,3).map(chipS).join(' ')+(ctxs.length>3?' and '+(ctxs.length-3)+' more':'')+'. '+n_(L.length,'integration','integrations')+(ev?', '+n_(ev,'event','events'):'')+(pa?', '+n_(pa,'partner call','partner calls'):'')+'.'}
  else s+='. It stays inside '+esc(u.ctx)+'.'
  return s}
/* FB233 (18 Dec, Hamza): the chat room is one row of the facts list (4 people + "+3 new messages" DS tag); the big room card is gone */
function roomFact(u){
  return '<button class="g8rf" data-g8room aria-label="Open the chat room for '+esc(u.name)+', 4 people, 3 new messages"><span class="g8avs">'+
    [['HM','#624ed5'],['OF','#8a5a1f'],['SR','#7a2f6b'],['LC','#1f6f8a']].map(([t,c])=>'<span class="g8av" style="background:'+c+'">'+t+'</span>').join('')+'</span><span class="g8tag">+3 new messages</span></button>'}
function ucExtras(u){
  return '<div class="g8acts"><button class="btn primary" data-act="explore">Explore implementation</button><button class="btn" data-act="evidence">Show evidence</button></div>'+
    '<div class="aisum g8sum"><div><small>'+SPK+'Steps summary</small><button class="btn primary aisb" data-g8lv="4">Open sequence steps</button><p>'+stepsSummary(u)+'</p></div></div>'}
const isUc=()=>!!pinned&&(pinned.layer===1||pinned.layer===2)

/* ---------- engine hooks (as V8) ---------- */
select=function(it,keep=false,how){
  if(!keep)trail=[]
  if(it&&(!pinned||pinned.id!==it.id))view.tab=0
  rank=-1;last=null;hideChip();pinned=it||null;filter=-1
  if(!it){applyMap();tell('changed');return}
  SHOW(it);if(how!=='canvas'&&how!=='keep')locate(it)
  tell('changed')}
go=function(n){if(pinned)trail.push(pinned);select(n,true)}
let hovRaf=0,hovIt=null
const hov=it=>{hovIt=it;if(hovRaf)return;hovRaf=requestAnimationFrame(()=>{hovRaf=0;if(hovIt!==last)return;if(hovIt)SHOW(hovIt);else applyMap()})}
preview=function(it,e){
  if(pinned&&!shift){if(last!=null){last=null;SHOW(pinned)}hideChip();return}
  if(it!==last){last=it;hov(it)}   /* one highlight per frame, however fast the pointer moves */
  if(!it||it===pinned){hideChip();return}
  if(chip.dataset.id!==String(it.id)){chip.dataset.id=it.id;let l=lvOf(it)
    chip.innerHTML=(l>=0?'<span class="d" style="background:'+(it.layer>=4&&it.layer<=5?colors[it.links[0].type]:palette[l])+'"></span>':'')+esc(short(it))+'<em>'+plain[it.layer]+'</em>'}
  chip.style.display='flex'
  let w=chip.offsetWidth;chip.style.left=Math.min(innerWidth-w-8,e.clientX+14)+'px';chip.style.top=(e.clientY+16)+'px'}
svg.onpointerleave=()=>{hideChip();last=null;lastEv=null;if(pinned)SHOW(pinned);else applyMap()}
addEventListener('keyup',e=>{if(e.key==='Shift'){hideChip();if(!pinned)applyMap()}})
const overview=()=>{if(Math.abs(z-1)>.02||Math.abs(x)+Math.abs(y)>2)fly(0,0,1)}   /* leaving a detail = see the whole map again */
function back(){if(pinned){if(trail.length){view.tab=0;select(trail.pop(),true)}else{select();overview()}}else if(view.mode!=='nav'){view=fresh();applyMap();overview();tell('changed')}}
onkeydown=e=>{if(e.key==='Escape')back()}

/* ---------- the parent's handle ---------- */
const byId=i=>items[+i]
window.G8={
  ready:true,
  inset(l,t){if(l===IL&&t===IT)return;IL=l;IT=t;update()},
  cam:()=>({x:CX()+x,y:CY()+y,k:scale,z}),
  counts:()=>Object.fromEntries(Object.keys(LISTS).map(k=>[k,LISTS[k].get().length])),
  mode:()=>pinned?'detail':view.mode,
  isUc,
  list:()=>view.list,
  html(){return pinned?detailHTML(pinned):view.mode==='list'?listHTML():''},
  /* FB232: Galaxy / list / every item you followed / the current one. Nothing is replaced */
  crumbs(){let c=[{k:'home',t:'Galaxy'}];if(view.list)c.push({k:'list',t:LISTS[view.list].t});if(pinned){trail.forEach((n,i)=>c.push({k:'trail',i,t:short(n)}));c.push({k:'item',t:short(pinned)})}return c},
  toTrail(i){i=+i;let n=trail[i];if(!n)return;trail=trail.slice(0,i);view.tab=0;select(n,true)},
  openList(k){view=fresh(k);trail=[];if(pinned){pinned=null}applyMap();overview();tell('changed')},
  home(quiet){let was=pinned||view.mode!=='nav';view=fresh();trail=[];pinned=null;applyMap();if(was&&!quiet)overview();tell('changed')},
  toList(){if(!view.list)return this.home();trail=[];pinned=null;view.mode='list';applyMap();overview();tell('changed')},
  click(i){let n=byId(i);if(!n)return;if(pinned){view.tab=0;go(n)}else select(n)},
  hover(i){let n=byId(i);if(n)SHOW(n)},
  unhover(){if(pinned)SHOW(pinned);else applyMap()},
  hoverList(k){if(pinned)return;let L=LISTS[k];if(!L)return;filter=L.layer!=null?L.layer:L.type!=null?7+L.type:-1;rank=L.health!=null?L.health:-1;SHOW()},
  back,
  tab(i){view.tab=+i;tell('changed')},
  locate(){if(pinned)locate(pinned)},
  toggleGroup(k){view.shut[k]=!view.shut[k];tell('changed')},
  collapseAll(){let L=LISTS[view.list];if(!L||!L.group)return;let gs=uniq(filtered().map(L.group)),all=gs.every(g=>view.shut[view.list+'::'+g]);gs.forEach(g=>view.shut[view.list+'::'+g]=!all);tell('changed')},
  /* FB233: [{t, items:[{k, v, t, c, n, on}]}]; n = how many rows you'd see with this tick, given the other sections */
  filters(){let L=LISTS[view.list];if(!L)return [];let all=L.get(),S=[]
    ;(FSETS[view.list]||[]).forEach(k=>{let F=FX[k],sel=view.f[k]||[],base=all.filter(n=>fOk(n,k))
      let vals=F.all?F.all().map(String):uniq(all.flatMap(n=>fv(k,n))).sort((a,b)=>a.localeCompare(b))
      let its=vals.map(v=>({k,v,t:F.lbl?F.lbl(+v):v,c:F.c?F.c(+v):null,n:base.filter(n=>fv(k,n).includes(v)).length,on:sel.includes(v)})).filter(i=>i.n||i.on)
      if(its.length>1||sel.length)S.push({t:F.t,items:its})})
    if(L.group)S.push({t:'Group',items:[{k:'g',v:'1',t:'Group by bounded context',on:view.grp}]})
    return S},
  nFilters:fN,
  toggleFilter(k,v){v=String(v);if(k==='g')view.grp=!view.grp;else{let a=view.f[k]||(view.f[k]=[]),i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}tell('changed')},
  clearFilters(){view.f={};tell('changed')},
  zoomBy(k){zoom(k)},fit(){fly(0,0,1)},pct:()=>Math.round(z*100),
}
update();applyMap();tell('ready')
})()
