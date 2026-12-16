"""FB182 → FB186 (16 Dec 2026, Hamza): the fast Galaxy is now THE Galaxy in Codona V2 (and its empty states + index tab).

Same diagram, data, colours, hover cards and camera as FB178 (V5 Slim), drawn a different way:
  - the galaxy is drawn on a <canvas> (one bitmap) instead of ~7,000 SVG nodes
  - shapes are batched into a few Path2D objects by stroke style, so a full redraw is a handful of draw calls + labels
  - hover dims the base canvas with ONE CSS opacity and draws only the related items on a small overlay canvas
  - hit testing is maths in polar coordinates (angle buckets + radius), no DOM hit testing
  - pointer moves are handled once per frame; the hover card moves with transform, its size is read only when it changes
  - pan redraws in requestAnimationFrame; wheel zoom scales the last bitmap and redraws sharp 140 ms after it stops
  - nothing runs while idle
Kept so other layers keep working: #fb178g, #fb178svg (empty, carries the camera for the FB164 dots), #fb178tip,
body.fb178-on, the fb178:render event, and #fb178map > g[data-l] stand-ins for the FB179 first-sync build-in
(fb163_es puts .es-hid on them; the canvas fades those items, 0.5 s, like the SVG did).
FB182.exportSVG() rebuilds the old SVG markup on demand (for Figma import).

Chain: build_fb178.py writes the SVG version to fb178_galaxy_svg.patch.html and then runs this file, which slices the
data + hover-card code out of it and writes the fast fb178_galaxy.patch.html (read by build_v2.py and build_index.py).
Run from source/:  python3 build_fb178.py   (or python3 build_fb182.py if only this file changed)
"""
from pathlib import Path

here = Path(__file__).resolve().parent
p178 = (here / 'fb178_galaxy_svg.patch.html').read_text(encoding='utf-8')
assert 'id="fb178js"' in p178, 'run build_fb178.py first'

def between(s, a, b):
    i = s.index(a); j = s.index(b, i)
    return s[i:j]

CSS178 = between(p178, '<style id="fb178">', '</style>') + '</style>'
DATA = between(p178, '/* ================= data', '/* ================= drawing')
CARDS = between(p178, '  function status(', '  function preview(')

CSS = '<!-- FB178 Galaxy, drawn fast (FB182/FB186, 16 Dec 2026, Hamza): canvas + overlay + polar hit testing · built by source/build_fb182.py -->\n' + CSS178 + r'''
<style id="fb182">
#fb178g canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
#fb182base{transition:opacity .1s linear}
#fb178g.fb182-dim #fb182base{opacity:.13}
#fb182wrap{position:absolute;inset:0;transform-origin:0 0}
#fb178svg{z-index:2}
#fb178svg.fb182-hot{cursor:pointer}
#fb178tip{will-change:transform}
</style>
'''

JS = r'''<script id="fb182js">
/* FB182 · fast Galaxy (canvas). See source/build_fb182.py for the why. */
(function(){
  if(!document.documentElement.classList.contains('cv2')||window.__fb178) return; window.__fb178=1;

  @@DATA@@
  /* ================= geometry · V5 shapes as primitives ================= */
  const R=Math.PI/180, pt=(r,a)=>[r*Math.cos(a*R),r*Math.sin(a*R)];
  const FONT='Inter,"SF Pro Text",system-ui,"Segoe UI",sans-serif';
  /* prim: {k:'arc',r,a,b,c,w,o} {k:'line',r,s,a,c,w,o} {k:'dot',r,a,d,c,f} {k:'text',r,a,t,size,c,rad,bold} */
  const arc=(r,a,b,c,w=1,o=1)=>({k:'arc',r,a,b,c,w,o});
  const line=(r,s,a,c,w=1,o=1)=>({k:'line',r,s,a,c,w,o});
  const dot=(r,a,d,c,f=c)=>({k:'dot',r,a,d,c,f});
  const label=(r,a,t,size,c,rad=false)=>({k:'text',r,a,t,size,c,rad,bold:!rad});
  const T='transparent';
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
  let items=[], statics=[], hub=null;
  /* hit shapes: {k:'band',r0,r1,a0,a1} {k:'seg',r0,r1,a,w} {k:'dot',r,a,d} */
  let buckets=[];
  function add(layer,name,a,r,links,prims,hits){
    const id=items.length; items.push({id,layer,name,a,r,links,prims:prims.filter(p=>p.c!==T||p.k==='dot'&&p.f!==T),hits});
  }
  function build(){
    items=[]; statics=[]; const step=360/groups.length;
    for(let e of connections){ e.from=undefined; e.to=undefined; }
    for(let r of [62,96,118,140,297,321]) statics.push({k:'arc',r,a:0,b:360,c:P.ring,w:.55,o:P.ringO,full:1});
    for(let j=0;j<360;j++) statics.push(line(301,j%5?305:310,j,P.tick,.8,j%5?.43:.9));
    let start=0;
    groups.forEach((g,i)=>{
      let a=-90+i*step,b=a+step,m=a+step/2,related=connections.filter(e=>e.source===g.name||e.receivers.includes(g.name));
      if(groups[i+1]?.app!==g.app){
        let l=-90+start*step;
        add(0,g.app,(b+l)/2,482,connections.filter(e=>groups.slice(start,i+1).some(h=>h.name===e.source)),
          [arc(464,l+1,b-1,P.appArc,.7),label(481,(l+b)/2,g.app,10.5,P.appLbl),line(458,470,l,P.appTick,.9)],
          [{k:'band',r0:453,r1:492,a0:l+1,a1:b-1}]);
        start=i+1}
      add(3,g.name,m,281,related,[arc(264,a+1,b-1,P.ctxArc,.55),label(280,m,g.name,8,P.ctxLbl),line(289,321,a,P.ctxTick,.65)],
        [{k:'band',r0:264.5,r1:295.5,a0:a+1,a1:b-1}]);
      g.cases.forEach((n,j)=>{
        let u=(step-2)/g.cases.length,t=a+1+u*(j+.5),links=related.filter(e=>e.source===g.name&&e.use===n);
        add(1,n,t,385,links,[line(326,337+links.length*3,t,P.ucLine,.65),label(343+links.length*3,t,n,7.6,P.ucLbl,true),line(438,438+links.length*5,t,P.ucLine,.7)],
          [{k:'seg',r0:328,r1:455,a:t,w:8}]);
        add(2,g.routes[j],t,315,links,[line(309,318,t,P.api,.8)],[{k:'band',r0:308.5,r1:321.5,a0:t-u*.45,a1:t+u*.45}]);
      });
      let ends=related.slice().sort((x,y)=>g.cases.indexOf(x.use)-g.cases.indexOf(y.use));
      ends.forEach((e,j)=>{
        let t=a+1+(step-2)*(j+.5)/ends.length,r=96+22*e.type,out=e.source===g.name,s=154+((i*37+j*53+j*j*11)%88),c=P.type[e.type];
        if(out){e.from=t;e.to??={}}else (e.to??={})[g.name]=t;
        add(4,g.name+' · '+(out?'Out':'In')+' · '+e.name,t,s,[e],
          [line(r,s,t,P.spoke,.58,P.spokeO[out?1:0]),line(s-7,s,t,c,1.05),dot(s,t,out?1.15:.85,c,out?c:P.hole),dot(r,t,.65,c)],
          [{k:'seg',r0:r-1.15,r1:s+1.15,a:t,w:2.3}]);
        if(out)add(5,e.name,t,r,[e],[dot(r,t,.6,P.spoke)],[{k:'dot',r,a:t,d:2.2}]);
      });
    });
    hub=label(0,-90,'Codona',9,P.hub); hub.rad=false; hub.bold=true;
    for(let n of items){n.level=Math.max(0,...n.links.map(e=>e.level));n.ranked=[...n.links].sort((a,b)=>b.level-a.level||b.ms-a.ms)}
    /* related sets once, so hover is a lookup */
    const byLink=new Map(); items.forEach(n=>n.links.forEach(e=>{ (byLink.get(e)||byLink.set(e,[]).get(e)).push(n); }));
    items.forEach(n=>{ const s=new Set([n]); n.links.forEach(e=>byLink.get(e).forEach(m=>s.add(m))); n.rel=[...s].sort((p,q)=>p.id-q.id); });
    /* angle buckets (1°) for hit testing */
    buckets=Array.from({length:360},()=>[]);
    const b=a=>((Math.floor(a)%360)+360)%360;
    items.forEach(n=>n.hits.forEach(h=>{
      if(h.k==='band'){ for(let d=Math.floor(h.a0);d<=Math.floor(h.a1);d++) buckets[b(d)].push([n,h]); }
      else buckets[b(h.a)].push([n,h]);
    }));
    batch();
    if(shim) fillShim();
    /* FB179: the first-sync build-in (fb163_es) re-applies its reveal after every redraw */
    try{ window.dispatchEvent(new Event('fb178:render')); }catch(e){}
  }

  /* ================= FB179 first-sync stand-ins ================= */
  /* fb163_es reveals the Galaxy by removing .es-hid from #fb178map > g[data-l=N] (draw order) and #fb178map > :not(g)
     (bare rings). Here those are empty, hidden stand-ins; the canvas reads their classes and fades each item over 0.5 s. */
  let shim=null, shimG=[], shimB=null, alpha=null, target=null, fadeT=0, lastF=0;
  function mkShim(){ shim=document.createElementNS(NS,'g'); shim.id='fb178map'; shim.setAttribute('display','none'); svg.appendChild(shim);
    new MutationObserver(onShim).observe(shim,{subtree:true,attributes:true,attributeFilter:['class']}); fillShim(); }
  function fillShim(){ const f=document.createDocumentFragment(); shimB=document.createElementNS(NS,'path'); f.appendChild(shimB);
    shimG=items.map(n=>{ const g=document.createElementNS(NS,'g'); g.setAttribute('data-l',n.layer); f.appendChild(g); return g; });
    shim.replaceChildren(f); alpha=null; target=null; }
  function onShim(){ if(!shimG.length) return;
    target=shimG.map(g=>g.classList.contains('es-hid')?0:1); target.b=shimB.classList.contains('es-hid')?0:1;
    if(!alpha){ alpha=target.slice(); alpha.b=target.b; } /* FB199: a new build-in starts from its targets (hidden = 0 at once, no flash of the full Galaxy) */
    if(!fadeT){ lastF=performance.now(); fadeT=requestAnimationFrame(fade); } }
  function fade(now){ fadeT=0; if(!alpha||!target) return; const d=Math.max(0,Math.min(64,now-lastF))/500; lastF=now; let moving=false, all=true;
    const step=(a,t)=>a===t?a:t>a?Math.min(t,a+d):Math.max(t,a-d);
    for(let i=0;i<alpha.length;i++){ const a=step(alpha[i],target[i]); alpha[i]=a; if(a!==target[i]) moving=true; if(a!==1) all=false; }
    alpha.b=step(alpha.b,target.b); if(alpha.b!==target.b) moving=true; if(alpha.b!==1) all=false;
    if(all&&!moving) alpha=null; /* FB199: was `if(all)`; a first frame with d=0 left every alpha at 1 and ended the fade before it began */
    if(on){ drawBase(); drawOver(); }
    if(moving) fadeT=requestAnimationFrame(fade); }

  /* ================= batching · one Path2D per stroke style ================= */
  let B=null;
  function key(c,w,o){ return c+'|'+w+'|'+o; }
  function pathOf(p,path){
    if(p.k==='arc'){ const [x,y]=pt(p.r,p.a); path.moveTo(x,y); if(p.full) path.arc(0,0,p.r,0,Math.PI*2); else path.arc(0,0,p.r,p.a*R,p.b*R,false); }
    else if(p.k==='line'){ const [x,y]=pt(p.r,p.a),[u,v]=pt(p.s,p.a); path.moveTo(x,y); path.lineTo(u,v); }
  }
  function batch(){
    const strokes=new Map(), dots=new Map(), texts=[];
    const put=(p)=>{
      if(p.k==='text'){ texts.push(p); return; }
      if(p.k==='dot'){ const [x,y]=pt(p.r,p.a);
        if(p.f!==T&&p.f!=='none'){ const k='f|'+p.f; let q=dots.get(k); if(!q) dots.set(k,q={fill:p.f,path:new Path2D()}); q.path.moveTo(x+p.d,y); q.path.arc(x,y,p.d,0,Math.PI*2); }
        if(p.c!==T&&p.c!=='none'){ const k=key(p.c,1,1); let q=strokes.get(k); if(!q) strokes.set(k,q={c:p.c,w:1,o:1,path:new Path2D()}); q.path.moveTo(x+p.d,y); q.path.arc(x,y,p.d,0,Math.PI*2); }
        return; }
      const k=key(p.c,p.w,p.o); let q=strokes.get(k); if(!q) strokes.set(k,q={c:p.c,w:p.w,o:p.o,path:new Path2D()}); pathOf(p,q.path);
    };
    statics.forEach(put); const sS=strokes.size;
    const st={strokes:[...strokes.values()]}; /* statics alone, for the overlay while something is highlighted */
    strokes.clear();
    statics.forEach(put); items.forEach(n=>n.prims.forEach(put)); texts.push(hub);
    B={statics:st.strokes,strokes:[...strokes.values()],dots:[...dots.values()],texts};
  }

  /* ================= drawing ================= */
  /* labels are set in screen pixels (not scaled world units) so small text keeps proper glyph spacing */
  function paintText(ctx,p,col){
    const [x,y]=pt(p.r,p.a), flip=p.rad?Math.cos(p.a*R)<0:Math.sin(p.a*R)>0, c=cam();
    ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.translate(c.tx+x*c.k,c.ty+y*c.k); ctx.rotate((p.a+(p.rad?0:90)+(flip?180:0))*R);
    ctx.font=(p.bold?'600 ':'400 ')+(p.size*c.k).toFixed(2)+'px '+FONT; ctx.fillStyle=col||p.c; ctx.globalAlpha=AM;
    ctx.textAlign=p.rad?(flip?'right':'left'):'center'; ctx.textBaseline='middle';
    ctx.fillText(p.t,0,0); ctx.restore();
  }
  let AM=1; /* alpha multiplier, only used while the first-sync build-in fades items */
  function drawBatches(ctx,list){ for(const q of list){ ctx.globalAlpha=q.o*AM; ctx.strokeStyle=q.c; ctx.lineWidth=q.w; ctx.stroke(q.path); } ctx.globalAlpha=1; }
  function drawPrim(ctx,p,hot){
    if(p.k==='text'){ paintText(ctx,p,hot?P.hot:null); return; }
    if(p.k==='dot'){ const [x,y]=pt(p.r,p.a); ctx.beginPath(); ctx.arc(x,y,p.d,0,Math.PI*2);
      ctx.globalAlpha=AM; if(p.f!==T&&p.f!=='none'){ ctx.fillStyle=p.f; ctx.fill(); } if(p.c!==T&&p.c!=='none'){ ctx.strokeStyle=p.c; ctx.lineWidth=1; ctx.stroke(); } ctx.globalAlpha=1; return; }
    const path=new Path2D(); pathOf(p,path); ctx.globalAlpha=p.o*AM; ctx.strokeStyle=p.c; ctx.lineWidth=p.w; ctx.stroke(path); ctx.globalAlpha=1;
  }
  let stage,root,wrap,base,over,bctx,octx,svg,tip,on=false,W=0,H=0,DPR=1;
  let z=1,x=0,y=0,scale=1,C={cx:0,cy:0,base:1,ok:false}, drawn=null, stats={base:0,over:0,frames:0};
  function size(){
    const r=stage.getBoundingClientRect(); DPR=Math.min(2,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(r.width)), h=Math.max(1,Math.round(r.height));
    if(w===W&&h===H&&base.width===Math.round(w*DPR)) return;
    W=w; H=h; for(const c of [base,over]){ c.width=Math.round(W*DPR); c.height=Math.round(H*DPR); }
  }
  function cam(){ return {tx:C.cx+x, ty:C.cy+y, k:C.base*z}; }
  function setXf(ctx,c){ ctx.setTransform(DPR*c.k,0,0,DPR*c.k,DPR*c.tx,DPR*c.ty); }
  function clear(ctx){ ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height); }
  function drawBase(){
    const t0=performance.now(), c=cam(); clear(bctx); setXf(bctx,c);
    if(alpha){ /* first-sync build-in: items one by one with their own fade */
      AM=alpha.b; if(AM>0){ drawBatches(bctx,B.statics); paintText(bctx,hub); }
      for(const n of items){ AM=alpha[n.id]; if(AM>.001) for(const p of n.prims) drawPrim(bctx,p); }
      AM=1;
    } else {
      drawBatches(bctx,B.strokes);
      for(const q of B.dots){ bctx.fillStyle=q.fill; bctx.fill(q.path); }
      for(const p of B.texts) paintText(bctx,p);
    }
    drawn=c; stats.base=performance.now()-t0; wrap.style.transform='';
  }
  let hl=null, hot=null;
  function drawOver(){
    const t0=performance.now(), c=cam(); clear(octx);
    root.classList.toggle('fb182-dim',!!hl);
    if(!hl){ stats.over=performance.now()-t0; return; }
    setXf(octx,c);
    drawBatches(octx,B.statics);
    for(const n of hl.rel) for(const p of n.prims) drawPrim(octx,p,n===hot);
    paintText(octx,hub);
    /* V5 trace: selection ring + route arcs on the connection rings */
    drawPrim(octx,dot(hl.r,hl.a,6,P.sel,'none'));
    if(hl.layer!==0&&hl.layer!==3) for(const e of new Set(hl.links)){
      const r=96+22*e.type,col=P.type[e.type]; if(e.from==null||!e.to) continue;
      for(const t of Object.values(e.to)){ const d=((t-e.from+540)%360)-180;
        drawPrim(octx,arc(r,e.from+Math.min(0,d),e.from+Math.max(0,d),col,2.6)); drawPrim(octx,dot(r,t,4,col,P.hole)); drawPrim(octx,dot(r,e.from,4,col)); } }
    stats.over=performance.now()-t0;
  }
  /* hovered text turns white in V5; with nothing pinned the hovered item is also the highlight */
  function show(it,h){ hl=it||null; hot=h||null; drawOver(); }

  /* ================= hit testing · polar ================= */
  /* exact V5 hit shapes win first (top-most = last drawn, like the SVG); if none, the nearest shape within 3 screen px,
     so thin spokes are easier to catch without stealing from their neighbours */
  function hit(cx,cy){
    const c=cam(), wx=(cx-c.tx)/c.k, wy=(cy-c.ty)/c.k, r=Math.hypot(wx,wy); if(r<80||r>505) return null;
    const a=Math.atan2(wy,wx)/R, tol=3/c.k;
    const k=Math.min(6,Math.ceil(Math.asin(Math.min(1,(tol+4)/r))/R)+1), a0=Math.floor(a);
    let exact=null, near=null, nd=Infinity;
    for(let d=a0-k; d<=a0+k; d++) for(const [n,h] of buckets[((d%360)+360)%360]){
      let gap=Infinity; /* distance outside the shape, world units (0 = inside) */
      if(h.k==='band'){ const x0=(a-h.a0+720)%360; if(x0<=h.a1-h.a0) gap=r<h.r0?h.r0-r:r>h.r1?r-h.r1:0; }
      else if(h.k==='seg'){ const da=((a-h.a+540)%360)-180; if(Math.abs(da)<90){ const along=r*Math.cos(da*R), perp=Math.abs(r*Math.sin(da*R)), hw=h.w/2;
          const out=along<h.r0?h.r0-along:along>h.r1?along-h.r1:0; gap=Math.hypot(out,Math.max(0,perp-hw)); } }
      else { const [px,py]=pt(h.r,h.a); gap=Math.max(0,Math.hypot(wx-px,wy-py)-h.d); }
      if(gap===0){ if(!exact||n.id>exact.id) exact=n; }
      else if(gap<=tol&&(gap<nd||gap===nd&&n.id>near.id)){ near=n; nd=gap; }
    }
    return exact||near;
  }

  @@CARDS@@
  /* ================= hover card ================= */
  let pinned=null,last=null,tw=0,th=0;
  function card(it){
    tip.innerHTML=it&&it!==pinned?summary(it)+'<div class="fb178-note">'+(pinned?'Click to highlight this instead':'Click to keep highlighted')+'</div>':'';
    tw=tip.offsetWidth; th=tip.offsetHeight;
  }
  function place(cx,cy){ if(!tw) return;
    const L=Math.max(8,cx+tw+24>innerWidth?cx-tw-15:cx+15), Tp=Math.max(6,Math.min(innerHeight-th-8,cy-th*.35));
    tip.style.transform='translate3d('+L.toFixed(0)+'px,'+Tp.toFixed(0)+'px,0)'; }
  function preview(it,cx,cy){
    if(it!==last){ last=it; show(it||pinned,it); card(it); svg.classList.toggle('fb182-hot',!!it); }
    place(cx,cy);
  }
  function clearTip(){ tip.replaceChildren(); tw=th=0; last=null; svg.classList.remove('fb182-hot'); }

  /* ================= mount ================= */
  const NS='http://www.w3.org/2000/svg';
  function mount(){
    stage=document.getElementById('cStage'); if(!stage) return false;
    root=document.createElement('div'); root.id='fb178g'; root.setAttribute('aria-label','Galaxy of Commerce platform');
    wrap=document.createElement('div'); wrap.id='fb182wrap';
    base=document.createElement('canvas'); base.id='fb182base'; over=document.createElement('canvas'); over.id='fb182over';
    wrap.append(base,over);
    /* empty svg on top: takes the pointer and carries the camera for the FB164 dots (el.__zoom) */
    svg=document.createElementNS(NS,'svg'); svg.id='fb178svg'; svg.setAttribute('role','img'); svg.setAttribute('aria-label','Galaxy. Hover any arc, label or spoke for details.');
    root.append(wrap,svg);
    const gx=document.getElementById('gxC'); if(gx&&gx.parentNode===stage) gx.after(root); else stage.prepend(root);
    tip=document.createElement('div'); tip.id='fb178tip'; tip.setAttribute('role','tooltip'); tip.style.left='0'; tip.style.top='0'; document.body.appendChild(tip);
    bctx=base.getContext('2d'); octx=over.getContext('2d');
    return true;
  }

  /* ================= camera · FB178's, drawn in a frame ================= */
  function area(){
    const r=stage.getBoundingClientRect(); if(r.width<50||r.height<50) return false;
    let L=0,T=0,Rr=0;
    const p=document.getElementById('cPanel');
    if(p&&!p.hidden){
      p.querySelectorAll('section').forEach(c=>{ if(!c.getClientRects().length) return; const q=c.getBoundingClientRect(); if(q.width<160||q.height<24) return; Rr=Math.max(Rr,q.right); });
      if(!Rr){ const q=p.getBoundingClientRect(), cs=getComputedStyle(p); if(q.width>40&&cs.visibility!=='hidden'&&cs.display!=='none') Rr=q.right; }
      if(Rr&&Rr-r.left<r.width*.6) L=Math.max(0,Rr-r.left+12);
    }
    const cb=document.getElementById('cCrumb');
    if(cb){ const q=cb.getBoundingClientRect(); if(q.height>0&&q.bottom>r.top&&q.bottom<r.top+r.height/3) T=q.bottom-r.top; }
    const w=Math.max(160,r.width-L-24), h=Math.max(160,r.height-T-24);
    C={cx:L+(r.width-L)/2, cy:T+(r.height-T)/2, base:Math.min(w,h)/1010, ok:true};
    size(); return true;
  }
  function setPct(){ if(!on) return; const p=document.querySelector('#cDock .pct'); if(p) p.textContent=Math.round(z*100)+'%'; }
  /* zooming changes every label's pixel size, so each wheel step would re-rasterise all glyphs: while the wheel is
     turning, the last bitmap is scaled by the compositor and the sharp redraw comes 140 ms after it stops */
  let raf=0, settle=0, SLOW=8, zooming=false;
  function frame(){
    raf=0; if(!on) return; stats.frames++;
    const c=cam(); svg.__zoom={x:c.tx,y:c.ty,k:c.k};
    if(!drawn||(!zooming&&stats.base<SLOW)){ drawBase(); drawOver(); }
    else { /* slow device: move the last bitmap with the compositor, redraw sharp when the gesture stops */
      const s=c.k/drawn.k; wrap.style.transform='translate('+(c.tx-drawn.tx*s).toFixed(2)+'px,'+(c.ty-drawn.ty*s).toFixed(2)+'px) scale('+s.toFixed(5)+')';
      clearTimeout(settle); settle=setTimeout(()=>{ zooming=false; drawBase(); drawOver(); },140); }
    setPct();
  }
  function update(){ if(!C.ok&&!area()) return; if(!raf) raf=requestAnimationFrame(frame); }
  function zoom(k,dx=0,dy=0,wheel){zooming=!!wheel;let next=Math.max(.6,Math.min(10,z*k));x=dx+(x-dx)*next/z;y=dy+(y-dy)*next/z;z=next;update()}
  function fit(){ x=y=0; z=1; area(); drawn=null; update(); }

  /* ================= events · one pointer update per frame ================= */
  let drag=null,moved=false,pend=null,praf=0;
  function onMove(){ praf=0; const e=pend; if(!e||!on) return;
    const r=svg.getBoundingClientRect(); preview(hit(e.clientX-r.left,e.clientY-r.top),e.clientX,e.clientY); }
  function bind(){
    svg.addEventListener('wheel',e=>{ e.preventDefault(); e.stopPropagation(); if(last){ clearTip(); show(pinned); }
      const r=stage.getBoundingClientRect(); zoom(Math.exp(-e.deltaY*(e.deltaMode===1?.05:.0014)),e.clientX-r.left-C.cx,e.clientY-r.top-C.cy,true); },{passive:false});
    svg.addEventListener('pointerdown',e=>{ if(e.button) return; drag=[e.clientX-x,e.clientY-y]; moved=false; });
    window.addEventListener('pointermove',e=>{
      if(drag){ if(moved||Math.hypot(e.clientX-drag[0]-x,e.clientY-drag[1]-y)>3){ if(!moved){ moved=true; svg.classList.add('fb178-drag'); clearTip(); show(pinned); }
          x=e.clientX-drag[0]; y=e.clientY-drag[1]; update(); } return; }
      if(!on) return;
      if(e.target===svg){ pend=e; if(!praf) praf=requestAnimationFrame(onMove); }
      else if(last||tw){ clearTip(); show(pinned); } },{passive:true});
    window.addEventListener('pointerup',()=>{ drag=null; svg.classList.remove('fb178-drag'); });
    svg.addEventListener('pointerleave',()=>{ if(drag) return; pend=null; clearTip(); show(pinned); });
    svg.addEventListener('click',e=>{ if(moved){ moved=false; return; } const r=svg.getBoundingClientRect(), it=hit(e.clientX-r.left,e.clientY-r.top);
      pinned=it&&it!==pinned?it:null; clearTip(); show(pinned); if(it&&pinned) preview(it,e.clientX,e.clientY); });
    window.addEventListener('keydown',e=>{ if(on&&e.key==='Escape'&&pinned){ pinned=null; clearTip(); show(null); } });
    window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#cDock [data-act="zoom"]'); if(!b||!on) return;
      e.stopPropagation(); e.preventDefault(); const a=b.getAttribute('data-arg'); if(a==='fit') fit(); else zoom(a==='in'?1.25:.8); },true);
    try{ const cp=window.currentPct; if(typeof cp==='function') window.currentPct=function(){ return on?Math.round(z*100):cp.apply(this,arguments); }; }catch(e){}
    const re=()=>{ if(on){ area(); drawn=null; update(); } };
    addEventListener('resize',re);
    if(window.ResizeObserver){ const ro=new ResizeObserver(re); ro.observe(stage); const p=document.getElementById('cPanel'); if(p) ro.observe(p); }
  }

  /* ================= visibility · follows svg#gxC (as FB178) ================= */
  let fitted=false;
  function sync(){
    const g=document.getElementById('gxC');
    const want=!!g&&g.style.display!=='none';
    if(want===on) return;
    on=want; document.body.classList.toggle('fb178-on',on);
    if(on) requestAnimationFrame(()=>{ if(!fitted){ fitted=area(); x=y=0; z=1; } else area(); drawn=null; update(); });
    else { drag=null; clearTip(); }
  }
  function theme(){ pickTheme(); P.hot=isLight()?'#000000':'#ffffff'; }
  function watch(){
    const g=document.getElementById('gxC'), w=document.getElementById('wStage');
    const mo=new MutationObserver(sync);
    if(g) mo.observe(g,{attributes:true,attributeFilter:['style']});
    if(w) mo.observe(w,{attributes:true,attributeFilter:['hidden']});
    let wasLight=isLight();
    new MutationObserver(()=>{ const l=isLight(); if(l===wasLight) return; wasLight=l; theme(); build(); pinned=null; clearTip(); hl=null; drawn=null; update(); })
      .observe(document.body,{attributes:true,attributeFilter:['class']});
    sync();
  }

  /* ================= SVG export (for Figma import) · rebuilds V5-style markup from the same primitives ================= */
  function svgOf(p){
    const f=v=>+v.toFixed(3);
    if(p.k==='arc'){ if(p.full) return '<circle r="'+p.r+'" stroke="'+p.c+'" stroke-opacity="'+p.o+'" fill="none" stroke-width="'+p.w+'"/>';
      const [x0,y0]=pt(p.r,p.a),[x1,y1]=pt(p.r,p.b); return '<path fill="none" stroke="'+p.c+'" stroke-width="'+p.w+'" opacity="'+p.o+'" d="M'+f(x0)+','+f(y0)+' A'+p.r+' '+p.r+' 0 '+(p.b-p.a>180?1:0)+' 1 '+f(x1)+','+f(y1)+'"/>'; }
    if(p.k==='line'){ const [x0,y0]=pt(p.r,p.a),[x1,y1]=pt(p.s,p.a); return '<path stroke="'+p.c+'" stroke-width="'+p.w+'" opacity="'+p.o+'" d="M'+f(x0)+','+f(y0)+' L'+f(x1)+','+f(y1)+'"/>'; }
    if(p.k==='dot'){ const [x0,y0]=pt(p.r,p.a); return '<circle cx="'+f(x0)+'" cy="'+f(y0)+'" r="'+p.d+'" stroke="'+p.c+'" fill="'+p.f+'"/>'; }
    const [x0,y0]=pt(p.r,p.a), flip=p.rad?Math.cos(p.a*R)<0:Math.sin(p.a*R)>0;
    return '<text transform="translate('+f(x0)+','+f(y0)+') rotate('+f(p.a+(p.rad?0:90)+(flip?180:0))+')" dy=".34em" font-family="Inter" font-size="'+p.size+'" text-anchor="'+(p.rad?(flip?'end':'start'):'middle')+'" fill="'+p.c+'"'+(p.bold?' font-weight="600"':'')+'>'+String(p.t).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
  }
  function exportSVG(){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-510 -510 1020 1020" width="1020" height="1020"><g>'+statics.map(svgOf).join('')+
      items.map(n=>'<g data-l="'+n.layer+'">'+n.prims.map(svgOf).join('')+'</g>').join('')+svgOf(hub)+'</g></svg>';
  }

  function boot(){
    if(!mount()) return;
    theme(); build(); mkShim(); bind(); watch();
    window.FB182={get items(){return items},hit,show,stats,cam,exportSVG,redraw(){drawn=null;update()},get on(){return on}};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
</script>
'''

JS = JS.replace('@@DATA@@', DATA).replace('@@CARDS@@', CARDS)
out = CSS + JS
assert '@@' not in out and out.count('</script>') == 1 and 'id="fb178"' in out
(here / 'fb178_galaxy.patch.html').write_text(out, encoding='utf-8')
print('wrote fb178_galaxy.patch.html (fast Galaxy)', len(out.encode()), 'bytes')
