"""Build source/fb178_galaxy.patch.html: the team's V5 Slim galaxy (diagram + hover + hover cards) for Codona V2.

Source: source/ref_Galaxy-Explorer_V3-V5.html, page 3 of `const pages=[...]` (V5 Slim).
Taken verbatim from V5: the `groups` dataset, `roles`, `details`, the connection builder and the simulated health
numbers. Re-written from V5 (same geometry): pt/arc/line/dot/label/add/render, show(), status/metrics/explain/summary,
preview(). Left out on purpose: search, legend/key, health mode, side article, nav buttons, mono toggle, page chrome.
Changes for V2: Inter only, no all-caps, transparent so the V2 dots show, own pan + wheel zoom centred right of the
sidebar, V2 zoom pill hooked, light mode (black and white, type colours darkened, no shadows).

Run from source/:  python3 build_fb178.py   (writes fb178_galaxy_svg.patch.html, then build_fb182.py → fast fb178_galaxy.patch.html)
"""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
ref = (here / 'ref_Galaxy-Explorer_V3-V5.html').read_text(encoding='utf-8')
i = ref.index('[', ref.index('const pages='))
pages, _ = json.JSONDecoder().raw_decode(ref[i:])
v5 = pages[2]
assert 'Commerce Platform' in v5 and 'id="pan"' in v5, 'V5 Slim page not found'

def cut(a, b, s=v5):
    i = s.index(a) + len(a)
    return s[i:s.index(b, i)]

GROUPS = cut('const groups=`', '`.split')
ROLES = cut('const roles=', '\n')
DETAILS = '{' + cut('const details={', '}\nconst hash') + '}'
for name, part in (('groups', GROUPS), ('roles', ROLES), ('details', DETAILS)):
    assert '</' not in part and '`' not in part, name

CSS = r'''<!-- FB178 (16 Dec 2026, Hamza): Galaxy = team's V5 Slim diagram (hover + hover cards), dark + light -->
<style id="fb178">
#fb178g{position:absolute;inset:0;z-index:1;background:transparent;display:none}
html.cv2 body.fb178-on #fb178g{display:block}
html.cv2 body.fb178-on #gxC{visibility:hidden!important;pointer-events:none!important}
html.cv2 body.fb178-on #cStage>.fbleg{display:none!important}
body.p171-on #fb178g,body.p171-on #fb178tip{visibility:hidden!important;pointer-events:none!important}
#fb178svg{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;background:transparent;overflow:hidden}
#fb178svg.fb178-drag{cursor:grabbing}
#fb178svg text{font-family:Inter,"SF Pro Text",system-ui,"Segoe UI",sans-serif;letter-spacing:normal;text-transform:none}
#fb178map>g[data-fb178]{cursor:pointer;transition:opacity .1s}
#fb178map>g[data-fb178]:hover text{fill:#fff}
body.light #fb178map>g[data-fb178]:hover text{fill:#000}
#fb178map>circle,#fb178map>path{pointer-events:none}

/* hover card: V5 look on the V2 float surface */
#fb178tip{position:fixed;left:0;top:0;z-index:75;pointer-events:none;box-sizing:border-box;width:min(334px,calc(100vw - 20px));max-height:95vh;overflow:hidden;
  padding:18px;border-radius:18px;background:var(--v2-float,#131417);color:var(--v2-text,#F5F5F5);
  box-shadow:0 14px 60px rgba(0,0,0,.72),0 0 0 1px rgba(255,255,255,.06);
  font:12px/1.48 Inter,"SF Pro Text",system-ui,"Segoe UI",sans-serif;letter-spacing:normal;text-transform:none;overflow-wrap:anywhere;text-align:left;transition:opacity .12s}
#fb178tip:empty{display:none}
#fb178tip *{box-sizing:border-box;font-family:inherit;letter-spacing:normal;text-transform:none}
#fb178tip h2{font-size:18px;line-height:1.2;margin:12px 0 6px;letter-spacing:-.4px;font-weight:550;color:var(--v2-text,#F5F5F5)}
#fb178tip p{color:var(--v2-text-2,#B4B6BC);margin:6px 0 9px;font-size:12px;line-height:1.48}
#fb178tip .fb178-cap,#fb178tip .fb178-row,#fb178tip .fb178-metrics{display:flex;align-items:center;justify-content:space-between;gap:6px}
#fb178tip .fb178-cap{margin-top:12px}
#fb178tip .fb178-cap.fb178-first{margin:0}
#fb178tip .fb178-row{margin-top:7px}
#fb178tip .fb178-k{font-size:11px;color:var(--v2-text-2,#B4B6BC);font-weight:500}
#fb178tip .fb178-state{font-size:11px;white-space:nowrap;display:inline-flex;align-items:center}
#fb178tip .fb178-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;background:currentColor}
#fb178tip .fb178-metrics{margin:13px 0;background:rgba(255,255,255,.06);padding:10px 12px;border-radius:12px}
#fb178tip .fb178-metrics span{color:var(--v2-text-2,#B4B6BC);font-size:11px}
#fb178tip .fb178-metrics strong{display:block;font-weight:500;font-size:15px;color:var(--v2-text,#F5F5F5);font-variant-numeric:tabular-nums}
#fb178tip .fb178-code{display:block;color:var(--v2-text,#F5F5F5);background:rgba(0,0,0,.45);font-size:11.5px;line-height:1.5;padding:9px 10px;border-radius:9px;margin:7px 0}
#fb178tip .fb178-muted{color:var(--v2-text-2,#B4B6BC);font-size:11px}
#fb178tip .fb178-route{font-weight:550;color:var(--v2-text,#F5F5F5);margin:8px 0 4px}
#fb178tip .fb178-note{margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.08);color:var(--v2-text-2,#B4B6BC);font-size:11px}

/* light: black and white, no shadows */
body.light #fb178tip{background:#fff;color:#0a0a0a;box-shadow:none;border:1px solid #E3E3E3}
body.light #fb178tip h2,body.light #fb178tip .fb178-route,body.light #fb178tip .fb178-metrics strong,body.light #fb178tip .fb178-code{color:#141414}
body.light #fb178tip p,body.light #fb178tip .fb178-k,body.light #fb178tip .fb178-muted,body.light #fb178tip .fb178-metrics span,body.light #fb178tip .fb178-note{color:#52525B}
body.light #fb178tip .fb178-metrics,body.light #fb178tip .fb178-code{background:#F4F4F5}
body.light #fb178tip .fb178-note{border-top-color:#E3E3E3}
body.light #fb178svg,body.light #fb178svg *{filter:none!important}
</style>
'''

JS = r'''<script id="fb178js">
/* FB178 · Galaxy in Codona V2 = the team's V5 Slim radial (Galaxy Explorer, tab V5). Diagram, hover dimming, route
   arcs and hover cards only. The old galaxy (svg#gxC) stays in the DOM and keeps working underneath (gC.fit etc.);
   it is only hidden while this one is showing. Pan by dragging, wheel to zoom, V2 zoom pill drives this diagram. */
(function(){
  if(!document.documentElement.classList.contains('cv2')||window.__fb178) return; window.__fb178=1;

  /* ================= data · V5 verbatim ================= */
  const groups=`@@GROUPS@@`.split('\n').map(row=>{let [app,name,...cases]=row.split('|');return {app,name,cases}});
  const types=['API call','Event','Partner API'];
  const connections=[];
  const slug=s=>s.toLowerCase().replaceAll(' ','-');
  const context=s=>groups.find(g=>g.name.toLowerCase()===s).name;
  for(let g of groups){
    g.routes=[];
    g.cases=g.cases.map(entry=>{
      let [name,spec]=entry.split(':'),[internal,vendor]=spec.split('!'),[calls,event]=internal.split('+');
      let method=/^(Get|List|Check|Read|View|Track|Find|Search|Browse|Compare|Suggest|Look|Download|Export|Measure|Audit|Review|Filter|Sort) /.test(name)?'GET':/^(Edit|Update|Change|Set|Adjust) /.test(name)?'PATCH':/^(Delete|Remove|Clear) /.test(name)?'DELETE':'POST';
      let api=method+' /v1/'+slug(g.name)+'/'+slug(name);
      g.routes.push(api);
      function link(type,receivers,title){connections.push({source:g.name,use:name,type,receivers,name:title,api})}
      if(calls)for(let target of calls.split(','))link(0,[context(target)],name==='Complete Checkout'?(target==='payments'?'Authorize payment':'Reserve stock'):context(target)+' · '+name);
      if(event)link(1,event.split(',').map(context),name==='Complete Checkout'?'checkout.completed':slug(g.name)+'.'+slug(name).replaceAll('-','.'));
      if(vendor)link(2,[vendor],vendor+' · '+name);
      return name});
  }
  const states=['Healthy','Slow','Failing'];
  const plain=['Channel app','Use case','API','Bounded context','Integration point','Integration'];
  const roles=@@ROLES@@;
  const details=@@DETAILS@@;
  const hash=s=>Array.from(s).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
  for(let e of connections){
    let to=e.receivers[0],h=hash(e.source+e.use+e.type+to),key=[e.source,to,e.use].join('|'),async=e.type===1;
    e.level=key==='Accounts|Messaging|Reset password'||key==='Messaging|SendGrid|Send receipt'||e.use==='Print return label'&&e.type===0?2:key==='Messaging|Accounts|Verify opt-in'||key==='Checkout|Payments|Complete Checkout'||h%43===1?1:0;
    if(e.use==='Send SMS'&&to==='Accounts')e.level=0;
    e.count=100+h%4801;e.errors=e.level===2?Math.ceil(e.count*.184):e.level===1?Math.ceil(e.count*.012):h%2;
    e.ms=e.level===2?3000:e.level===1?820+h%570:24+h%181;
    let route=slug(to),read=/^(Get|View|Read|Check|Track|List|Find|Search|Browse|Verify|Compare|Review|Audit|Look) /.test(e.use);
    let d=details[key]||[(read?'GET':'POST')+' /v1/'+route+'/'+slug(e.use),e.source+' '+(read?'requests information from ':'sends a request to ')+to+' for “'+e.use+'”.',read?'200 OK · Requested data returned':'200 OK · Request processed','“'+e.use+'” may be delayed until '+to+' responds.'];
    if(async)d=['Event · '+e.name,e.use==='Complete Checkout'?'Checkout announces that an order is complete. Orders saves it, Messaging queues a receipt and '+e.receivers.filter(n=>!['Orders','Messaging'].includes(n))[0]+' receives the update.':e.source+' announces “'+e.use+'” so '+e.receivers.join(' and ')+' can react without making the customer wait.',e.receivers.length+' of '+e.receivers.length+' subscribers acknowledged delivery','The update is waiting for another delivery attempt.'];
    if(key==='Messaging|Accounts|Verify email')d=['GET /v1/accounts/ac_2048/email','Messaging checks the address before sending a verification link.','200 OK · Address found','Verification is delayed.'];
    e.request=d[0];e.why=d[1];e.reply=e.level===2?'504 Gateway Timeout · No reply in 3 s':d[2];e.impact=e.level===2?d[3]:e.level===1?'The latest request succeeded but took longer than usual.':'';
    e.route=e.source+' → '+e.receivers.join(', ');
  }

  /* ================= palettes ================= */
  /* dark = V5's own colours. light = black and white; colour only where it means something (type / health) */
  const TH={
    dark:{type:['#71deff','#ff778d','#ffce73'],health:['#b6fa59','#ffbf55','#ff585f'],
      ring:'#ffffff',ringO:.16,tick:'#aaaaaa',appArc:'#999999',appLbl:'#eeeeee',appTick:'#eeeeee',ctxArc:'#777777',ctxLbl:'#ffffff',ctxTick:'#cccccc',
      ucLine:'#aaaaaa',ucLbl:'#eeeeee',api:'#ffffff',spoke:'#dddddd',spokeO:[.31,.68],hub:'#aaaaaa',sel:'#ffffff',hole:'#000000'},
    light:{type:['#0891B2','#DB2777','#D97706'],health:['#65A30D','#D97706','#DC2626'],
      ring:'#000000',ringO:.14,tick:'#71717A',appArc:'#71717A',appLbl:'#141414',appTick:'#141414',ctxArc:'#A1A1AA',ctxLbl:'#141414',ctxTick:'#3A3D46',
      ucLine:'#71717A',ucLbl:'#3A3D46',api:'#141414',spoke:'#3A3D46',spokeO:[.24,.5],hub:'#71717A',sel:'#141414',hole:'#EEEEEE'}
  };
  const isLight=()=>document.body.classList.contains('light');
  let P=TH.dark;
  function pickTheme(){ P=Object.assign({},isLight()?TH.light:TH.dark);
    try{ const c=getComputedStyle(document.body).getPropertyValue('--v2-canvas').trim(); if(c) P.hole=c; }catch(e){} }

  /* ================= drawing · V5 geometry ================= */
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const pt=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)];
  function arc(r,a,b,c,w=1,o=1){return '<path fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+pt(r,b)+'"/>'}
  function line(r,s,a,c,w=1,o=1){return '<path stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' L'+pt(s,a)+'"/>'}
  function dot(r,a,d,c,fill=c){let [x,y]=pt(r,a);return '<circle cx="'+x+'" cy="'+y+'" r="'+d+'" stroke="'+c+'" fill="'+fill+'"/>'}
  function label(r,a,t,size,c,rad=false){let flip=rad?Math.cos(a*Math.PI/180)<0:Math.sin(a*Math.PI/180)>0;
    return '<text transform="translate('+pt(r,a)+') rotate('+(a+(rad?0:90)+(flip?180:0))+')" dy=".34em" font-size="'+size+'" text-anchor="'+(rad?(flip?'end':'start'):'middle')+'" fill="'+c+'"'+(rad?'':' font-weight="600"')+'>'+esc(t)+'</text>'}
  let items=[],html='',nodes=[];
  function add(layer,name,a,r,links,shape){let id=items.length;items.push({id,layer,name,a,r,links});html+='<g data-fb178="'+id+'" data-l="'+layer+'">'+shape+'</g>'}
  function render(){
    items=[];html='';const step=360/groups.length;
    for(let e of connections){ e.from=undefined; e.to=undefined; }
    for(let r of [62,96,118,140,297,321])html+='<circle r="'+r+'" stroke="'+P.ring+'" stroke-opacity="'+P.ringO+'" fill="none" stroke-width=".55"/>';
    for(let j=0;j<360;j++)html+=line(301,j%5?305:310,j,P.tick,.8,j%5?.43:.9);
    let start=0;
    groups.forEach((g,i)=>{
      let a=-90+i*step,b=a+step,m=a+step/2,related=connections.filter(e=>e.source===g.name||e.receivers.includes(g.name));
      if(groups[i+1]?.app!==g.app){
        let l=-90+start*step;
        add(0,g.app,(b+l)/2,482,connections.filter(e=>groups.slice(start,i+1).some(h=>h.name===e.source)),arc(464,l+1,b-1,P.appArc,.7)+arc(464,l+1,b-1,'transparent',22)+label(481,(l+b)/2,g.app,10.5,P.appLbl)+line(458,470,l,P.appTick,.9));
        start=i+1}
      add(3,g.name,m,281,related,arc(264,a+1,b-1,P.ctxArc,.55)+arc(280,a+1,b-1,'transparent',31)+label(280,m,g.name,8,P.ctxLbl)+line(289,321,a,P.ctxTick,.65));
      g.cases.forEach((n,j)=>{
        let u=(step-2)/g.cases.length,t=a+1+u*(j+.5),links=related.filter(e=>e.source===g.name&&e.use===n);
        add(1,n,t,385,links,line(328,455,t,'transparent',8)+line(326,337+links.length*3,t,P.ucLine,.65)+label(343+links.length*3,t,n,7.6,P.ucLbl,true)+line(438,438+links.length*5,t,P.ucLine,.7));
        add(2,g.routes[j],t,315,links,line(309,318,t,P.api,.8)+arc(315,t-u*.45,t+u*.45,'transparent',13));
      });
      let ends=related.slice().sort((x,y)=>g.cases.indexOf(x.use)-g.cases.indexOf(y.use));
      ends.forEach((e,j)=>{
        let t=a+1+(step-2)*(j+.5)/ends.length,r=96+22*e.type,out=e.source===g.name,s=154+((i*37+j*53+j*j*11)%88),c=P.type[e.type];
        if(out){e.from=t;e.to??={}}else (e.to??={})[g.name]=t;
        add(4,g.name+' · '+(out?'Out':'In')+' · '+e.name,t,s,[e],line(r,s,t,P.spoke,.58,P.spokeO[out?1:0])+line(s-7,s,t,c,1.05)+line(r,s,t,'transparent',1.8)+dot(s,t,out?1.15:.85,c,out?c:P.hole)+dot(r,t,.65,c));
        if(out)add(5,e.name,t,r,[e],dot(r,t,.6,P.spoke)+dot(r,t,1.7,'transparent'));
      });
    });
    map.innerHTML=html+label(0,-90,'Codona',9,P.hub);
    nodes=[...map.querySelectorAll(':scope > g[data-fb178]')];
    /* FB179: the first-sync build-in (fb163_es) reveals layers in order; it re-applies after every redraw */
    try{ window.dispatchEvent(new Event('fb178:render')); }catch(e){}
    for(let n of items){n.level=Math.max(0,...n.links.map(e=>e.level));n.ranked=[...n.links].sort((a,b)=>b.level-a.level||b.ms-a.ms)}
  }

  /* ================= hover · V5 show / preview ================= */
  let pinned=null,last=null;
  function show(it){
    let set=new Set(it?.links||[]);
    nodes.forEach((el,i)=>{let n=items[i];el.style.opacity=it?(n===it||n.links.some(e=>set.has(e))?1:.13):1});
    let paths='';
    if(it){
      paths+=dot(it.r,it.a,6,P.sel,'none');
      if(it.layer!==0&&it.layer!==3)for(let e of set){
        let r=96+22*e.type,c=P.type[e.type];
        if(e.from==null||!e.to) continue;
        for(let t of Object.values(e.to)){
          let d=((t-e.from+540)%360)-180;
          paths+=arc(r,e.from+Math.min(0,d),e.from+Math.max(0,d),c,2.6)+dot(r,t,4,c,P.hole)+dot(r,e.from,4,c);
        }}}
    trace.innerHTML=paths}
  function status(l,group=false){return '<span class="fb178-state" style="color:'+P.health[l]+'"><span class="fb178-dot"></span>'+(group&&l?l===2?'Failures detected':'Slow requests':states[l])+'</span>'}
  function metrics(values){return '<div class="fb178-metrics">'+values.map(([v,k])=>'<span><strong>'+v+'</strong>'+k+'</span>').join('')+'</div>'}
  function explain(e){
    return '<div class="fb178-cap"><span class="fb178-k">'+types[e.type]+'</span>'+status(e.level)+'</div><div class="fb178-route">'+esc(e.route)+'</div><p>'+esc(e.why)+'</p><div class="fb178-code">'+esc(e.request)+'<br><span style="color:'+P.health[e.level]+'">↳ '+esc(e.reply)+'</span></div>'+(e.impact?'<p style="color:'+P.health[e.level]+'">'+esc(e.impact)+'</p>':'')}
  function summary(n){
    let L=n.links,e=n.ranked[0],broad=n.layer===0||n.layer===3,total=L.reduce((s,l)=>s+l.count,0),bad=L.reduce((s,l)=>s+l.errors,0),out=L.filter(l=>l.source===n.name).length;
    if(!e) return '';
    let title=n.layer===4?n.name.split(' · ').slice(0,2).join(' · '):n.layer===5?e.use:n.name;
    let s='<div class="fb178-cap fb178-first"><span class="fb178-k">'+plain[n.layer]+'</span>'+status(n.level,broad||L.length>1)+'</div><h2>'+esc(title)+'</h2>';
    if(broad){
      let gs=groups.filter(g=>n.layer===0?g.app===n.name:g.name===n.name),count=gs.reduce((s,g)=>s+g.cases.length,0);
      s+='<p>'+(n.layer===3?'Manages '+roles[n.name]+'. '+out+' outgoing and '+(L.length-out)+' incoming connections.':'Gives users access to '+gs.map(g=>g.name).join(', ')+'.')+'</p>'+metrics([[count,'Use cases'],[L.length,'Connections'],[((total-bad)*100/total).toFixed(2)+'%','Success']]);
      s+='<div class="fb178-row">'+states.map((v,i)=>'<span style="color:'+P.health[i]+'">'+L.filter(l=>l.level===i).length+' '+v.toLowerCase()+'</span>').join('')+'</div><div class="fb178-note">'+(n.level?'Needs attention':'Example connection')+' · '+esc(e.use)+'</div>';
    }else{
      if(n.layer<=2)s+='<p>'+esc(e.source)+' · '+esc(n.layer===2?e.use:e.api)+'</p>';
      s+=metrics([[total.toLocaleString(),'Attempts'],[bad,'Failures'],[((total-bad)*100/total).toFixed(2)+'%','Success']]);
      if(L.length>1)s+='<span class="fb178-muted">'+L.length+' connections · '+(n.level?'most affected':'slowest')+' shown</span>';
    }
    return s+explain(e)+'<div class="fb178-row fb178-muted"><span>Last '+(e.type===1?'delivery':'response')+' · '+e.ms.toLocaleString()+' ms</span><span>Simulated · 15 min</span></div>'}
  function preview(it,e){
    if(it!==last){last=it;show(it||pinned);tip.innerHTML=it&&it!==pinned?summary(it)+'<div class="fb178-note">'+(pinned?'Click to highlight this instead':'Click to keep highlighted')+'</div>':''}
    if(!tip.textContent)return;
    let w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(8,e.clientX+w+24>innerWidth?e.clientX-w-15:e.clientX+15)+'px';
    tip.style.top=Math.max(6,Math.min(innerHeight-h-8,e.clientY-h*.35))+'px'}
  const target=e=>{const g=e.target.closest&&e.target.closest('#fb178map > g[data-fb178]');return g?items[+g.getAttribute('data-fb178')]:null};
  function clearTip(){tip.replaceChildren();last=null}

  /* ================= mount ================= */
  let stage,root,svg,pan,map,trace,tip,on=false;
  const NS='http://www.w3.org/2000/svg';
  function mount(){
    stage=document.getElementById('cStage'); if(!stage) return false;
    root=document.createElement('div'); root.id='fb178g'; root.setAttribute('aria-label','Galaxy of Commerce platform');
    svg=document.createElementNS(NS,'svg'); svg.id='fb178svg'; svg.setAttribute('role','img'); svg.setAttribute('aria-label','Galaxy. Hover any arc, label or spoke for details.');
    pan=document.createElementNS(NS,'g'); pan.id='fb178pan';
    map=document.createElementNS(NS,'g'); map.id='fb178map';
    trace=document.createElementNS(NS,'g'); trace.id='fb178trace'; trace.setAttribute('pointer-events','none');
    pan.appendChild(map); pan.appendChild(trace); svg.appendChild(pan); root.appendChild(svg);
    const gx=document.getElementById('gxC'); if(gx&&gx.parentNode===stage) gx.after(root); else stage.prepend(root);
    tip=document.createElement('div'); tip.id='fb178tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip);
    return true;
  }

  /* ================= camera · own pan + zoom, centred right of the sidebar ================= */
  let z=1,x=0,y=0,scale=1,C={cx:0,cy:0,base:1,ok:false};
  function area(){
    const r=stage.getBoundingClientRect(); if(r.width<50||r.height<50) return false;
    let L=0,T=0,R=0;
    const p=document.getElementById('cPanel');
    if(p&&!p.hidden){
      p.querySelectorAll('section').forEach(c=>{ if(!c.getClientRects().length) return; const q=c.getBoundingClientRect(); if(q.width<160||q.height<24) return; R=Math.max(R,q.right); });
      if(!R){ const q=p.getBoundingClientRect(), cs=getComputedStyle(p); if(q.width>40&&cs.visibility!=='hidden'&&cs.display!=='none') R=q.right; }
      if(R&&R-r.left<r.width*.6) L=Math.max(0,R-r.left+12);
    }
    const cb=document.getElementById('cCrumb');
    if(cb){ const q=cb.getBoundingClientRect(); if(q.height>0&&q.bottom>r.top&&q.bottom<r.top+r.height/3) T=q.bottom-r.top; }
    const w=Math.max(160,r.width-L-24), h=Math.max(160,r.height-T-24);
    C={cx:L+(r.width-L)/2, cy:T+(r.height-T)/2, base:Math.min(w,h)/1010, ok:true};
    return true;
  }
  function setPct(){ if(!on) return; const p=document.querySelector('#cDock .pct'); if(p) p.textContent=Math.round(z*100)+'%'; }
  function update(){
    if(!C.ok&&!area()) return;
    scale=C.base*z; const tx=C.cx+x, ty=C.cy+y;
    pan.setAttribute('transform','translate('+tx.toFixed(2)+','+ty.toFixed(2)+') scale('+scale.toFixed(5)+')');
    /* FB164 dots read d3-style cameras from el.__zoom (svg: CTM + transform): the dots follow this diagram */
    svg.__zoom={x:tx,y:ty,k:scale};
    setPct();
  }
  function zoom(k,dx=0,dy=0){let next=Math.max(.6,Math.min(10,z*k));x=dx+(x-dx)*next/z;y=dy+(y-dy)*next/z;z=next;update()}
  function fit(){ x=y=0; z=1; area(); update(); }

  /* ================= events ================= */
  let drag=null,moved=false;
  function bind(){
    svg.addEventListener('wheel',e=>{ e.preventDefault(); e.stopPropagation(); clearTip(); show(pinned);
      const r=stage.getBoundingClientRect(); zoom(Math.exp(-e.deltaY*(e.deltaMode===1?.05:.0014)),e.clientX-r.left-C.cx,e.clientY-r.top-C.cy); },{passive:false});
    svg.addEventListener('pointerdown',e=>{ if(e.button) return; drag=[e.clientX-x,e.clientY-y]; moved=false; });
    window.addEventListener('pointermove',e=>{
      if(drag){ if(moved||Math.hypot(e.clientX-drag[0]-x,e.clientY-drag[1]-y)>3){ if(!moved){ moved=true; svg.classList.add('fb178-drag'); clearTip(); show(pinned); }
          x=e.clientX-drag[0]; y=e.clientY-drag[1]; update(); } return; }
      if(!on) return;
      if(svg.contains(e.target)) preview(target(e),e); else if(last||tip.textContent){ clearTip(); show(pinned); } });
    window.addEventListener('pointerup',()=>{ drag=null; svg.classList.remove('fb178-drag'); });
    svg.addEventListener('pointerleave',()=>{ if(drag) return; clearTip(); show(pinned); });
    svg.addEventListener('click',e=>{ if(moved){ moved=false; return; } const it=target(e); pinned=it&&it!==pinned?it:null; clearTip(); show(pinned); if(it&&pinned) preview(it,e); });
    window.addEventListener('keydown',e=>{ if(on&&e.key==='Escape'&&pinned){ pinned=null; clearTip(); show(null); } });
    /* V2 zoom pill (#cDock): while this galaxy is showing it zooms this diagram */
    window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#cDock [data-act="zoom"]'); if(!b||!on) return;
      e.stopPropagation(); e.preventDefault(); const a=b.getAttribute('data-arg'); if(a==='fit') fit(); else zoom(a==='in'?1.25:.8); },true);
    try{ const cp=window.currentPct; if(typeof cp==='function') window.currentPct=function(){ return on?Math.round(z*100):cp.apply(this,arguments); }; }catch(e){}
    addEventListener('resize',()=>{ if(on){ area(); update(); } });
    if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ if(on){ area(); update(); } }); ro.observe(stage); const p=document.getElementById('cPanel'); if(p) ro.observe(p); }
  }

  /* ================= visibility · follows svg#gxC ================= */
  let fitted=false;
  function sync(){
    const g=document.getElementById('gxC');
    const want=!!g&&g.style.display!=='none';
    if(want===on) return;
    on=want; document.body.classList.toggle('fb178-on',on);
    if(on) requestAnimationFrame(()=>{ if(!fitted){ fitted=area(); x=y=0; z=1; } else area(); update(); });
    else { drag=null; clearTip(); }
  }
  function watch(){
    const g=document.getElementById('gxC'), w=document.getElementById('wStage');
    const mo=new MutationObserver(sync);
    if(g) mo.observe(g,{attributes:true,attributeFilter:['style']});
    if(w) mo.observe(w,{attributes:true,attributeFilter:['hidden']});
    let wasLight=isLight();
    new MutationObserver(()=>{ const l=isLight(); if(l===wasLight) return; wasLight=l; pickTheme(); render(); clearTip(); show(pinned=null); })
      .observe(document.body,{attributes:true,attributeFilter:['class']});
    sync();
  }

  function boot(){
    if(!mount()) return;
    pickTheme(); render(); show(null); bind(); watch();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
</script>
'''

out = CSS + JS.replace('@@GROUPS@@', GROUPS).replace('@@ROLES@@', ROLES).replace('@@DETAILS@@', DETAILS)
assert out.count('</script>') == 1 and '@@' not in out
# FB186 (16 Dec 2026, Hamza): this SVG build is kept as the reference/source; the Galaxy that ships is the fast canvas
# version that build_fb182.py makes from it (same data, cards and camera) into fb178_galaxy.patch.html.
(here / 'fb178_galaxy_svg.patch.html').write_text(out, encoding='utf-8')
print('wrote fb178_galaxy_svg.patch.html (SVG reference)', len(out.encode('utf-8')), 'bytes')
import runpy; runpy.run_path(str(here / 'build_fb182.py'), run_name='__main__')
