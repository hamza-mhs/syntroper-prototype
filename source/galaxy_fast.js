/* GX_FAST · speed layer for every Galaxy Explorer study (FB186, 16 Dec 2026, Hamza)
   Injected after each study's own scripts by build_galaxy_explorer.py. The studies' own code is not edited: this file
   wraps the two things that made them slow and leaves every other behaviour (cards, search, legend, health, pin) alone.

   1 · Camera. Writes to the camera attribute (#pan transform in V3–V5, svg#g viewBox in V1–V2) are caught. The visible
       move is a CSS transform on the <svg>, which sits on its own compositor layer, so dragging and wheeling don't repaint
       thousands of nodes. The real attribute is written once the gesture settles (140 ms), or straight away if the move
       gets big (so no blank edges show). getAttribute returns the requested value, getScreenCTM includes the CSS move.
   2 · Hover. Instead of fading thousands of elements one by one, the whole diagram fades with one CSS opacity on its own
       layer, and only the related items are copied onto a small overlay <svg> on top, with the rings/ticks kept bright.
       V3–V6: wraps show(it). V1–V2: wraps applyFocus(key). It runs the study's own highlight, reads what changed, puts the
       big diagram back in the same task (nothing painted) and draws the changed items on the overlay, so any highlight
       rule (one hop, three degrees, legend filters) comes out the same. Anything else falls back to the study's own way.
   Nothing runs while idle. window.GX_FAST.stats has counters for testing. */
(function(){
  if(window.GX_FAST) return;
  const NS='http://www.w3.org/2000/svg', set0=Element.prototype.setAttribute, get0=Element.prototype.getAttribute;
  const stats={commits:0,moves:0,hovers:0,fallbacks:0};
  window.GX_FAST={stats};

  function boot(){
    const pan=document.getElementById('pan'), radial=document.querySelector('svg#g');
    const svg=pan?pan.ownerSVGElement:radial; if(!svg) return;
    const team=!!pan, cam=team?pan:svg, ATTR=team?'transform':'viewBox';
    window.GX_FAST.engine=team?'team':'radial';

    /* ---------- overlay svg (hover copies + V3–V5 trace) ---------- */
    const over=document.createElementNS(NS,'svg'); over.id='gxfOver'; over.setAttribute('aria-hidden','true');
    if(!team) over.setAttribute('preserveAspectRatio',get0.call(svg,'preserveAspectRatio')||'xMidYMid meet');
    over.style.cssText='position:fixed;left:0;top:0;pointer-events:none;overflow:visible;transform-origin:0 0;';
    svg.after(over);
    const root=team?document.createElementNS(NS,'g'):over;
    if(team) over.appendChild(root);
    const st=document.createElementNS(NS,'g'), rel=document.createElementNS(NS,'g'); st.style.display='none';
    root.append(st,rel);
    const css=document.createElement('style');
    css.textContent='#'+(svg.id||'gxfBase')+'{will-change:transform,opacity;transform-origin:0 0;transition:opacity .12s linear}'+
      '#gxfOver,#gxfOver *{pointer-events:none!important}#gxfOver .gxf-hot text{fill:#fff}'; /* copies must never take the pointer */
    if(!svg.id) svg.id='gxfBase';
    document.head.appendChild(css);
    function place(){ const t=svg.style.transform; if(t) return; const r=svg.getBoundingClientRect();
      over.style.left=r.left+'px'; over.style.top=r.top+'px'; over.style.width=r.width+'px'; over.style.height=r.height+'px';
      over.setAttribute('width',r.width); over.setAttribute('height',r.height); }

    /* ---------- 1 · camera ---------- */
    let committed=get0.call(cam,ATTR), req=committed, raf=0, settle=0, dimmed=false, moved=false, follow=false;
    function map(v){
      if(team){ const m=/translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)\s*\)\s*scale\(\s*([-\d.e]+)/.exec(v||''); return m?{k:+m[3],tx:+m[1],ty:+m[2]}:null; }
      const b=String(v||'').trim().split(/[\s,]+/).map(Number); if(b.length!==4||!(b[2]>0)) return null;
      const W=svg.clientWidth, H=svg.clientHeight, s=Math.min(W/b[2],H/b[3]);
      return {k:s,tx:(W-b[2]*s)/2-b[0]*s,ty:(H-b[3]*s)/2-b[1]*s};
    }
    function syncOver(){ if(team) set0.call(root,'transform',committed||''); else set0.call(over,'viewBox',committed||''); }
    /* write the real camera (one repaint); the overlay only follows while it is showing something */
    function commit(){ clearTimeout(settle);
      if(committed!==req){ committed=req; set0.call(cam,ATTR,req); stats.commits++; }
      if(moved){ moved=false; svg.style.transform=''; over.style.transform=''; }
      if(dimmed||follow) syncOver(); }
    /* self-check (camera and hover): the first frames are timed both ways, input → next painted frame, and the faster
       way is kept (10% bias to the new way). On a GPU the compositor wins; with software compositing a light study
       (e.g. V2 Orbits) can be faster to simply repaint, and then it keeps doing that. */
    const med=a=>{ const b=a.slice().sort((x,y)=>x-y); return b[b.length>>1]||0; };
    function Trial(name,a,b,N=12){ const T={mode:a,done:false,s:{[a]:[],[b]:[]}};
      T.sample=()=>{ if(T.done) return; const m=T.mode, t0=performance.now();
        requestAnimationFrame(()=>setTimeout(()=>{ if(T.done) return; const L=T.s[m]; L.push(performance.now()-t0);
          if(T.s[a].length>=N&&T.s[b].length>=N){ T.done=true; T.mode=med(T.s[a])<=med(T.s[b])*1.1?a:b; stats[name]=[T.mode,+med(T.s[a]).toFixed(1),+med(T.s[b]).toFixed(1)]; }
          else if(L.length>=N&&T.mode===m) T.mode=m===a?b:a; },0)); };
      return T; }
    const camT=Trial('camera','css','direct');
    const idle=()=>{ clearTimeout(settle); settle=setTimeout(commit,140); };
    function apply(){ raf=0; camT.sample();
      if(camT.mode==='direct'){ commit(); idle(); return; }
      const c=map(committed), r=map(req); if(!c||!r||!(c.k>0)){ commit(); return; }
      const k=r.k/c.k, tx=r.tx-k*c.tx, ty=r.ty-k*c.ty, W=svg.clientWidth||innerWidth, H=svg.clientHeight||innerHeight;
      if(k<.5||k>2||Math.abs(tx+(k-1)*W/2)>W*.4||Math.abs(ty+(k-1)*H/2)>H*.4){ commit(); idle(); return; }
      const t=(k===1&&!tx&&!ty)?'':'translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+k.toFixed(5)+')';
      svg.style.transform=t; over.style.transform=t; moved=!!t; stats.moves++; idle(); }
    cam.setAttribute=function(n,v){ if(n!==ATTR) return set0.call(this,n,v); req=String(v); if(!raf) raf=requestAnimationFrame(apply); };
    cam.getAttribute=function(n){ return n===ATTR?req:get0.call(this,n); };
    addEventListener('resize',()=>{ moved=true; commit(); place(); syncOver(); });
    place(); syncOver();

    /* ---------- 2 · hover ---------- */
    const hovT=Trial('hover','overlay','study');
    function dim(op){ if(!dimmed){ dimmed=true; st.style.display=''; syncOver(); } svg.style.opacity=op; over.style.filter=svg.style.filter||''; stats.hovers++; }
    function undim(){ if(!dimmed) return; dimmed=false; svg.style.opacity=''; st.style.display='none'; rel.replaceChildren(); }
    const strip=n=>{ if(n.removeAttribute){ n.removeAttribute('id'); } return n; };

    /* Both wrappers are engine-agnostic: they run the study's own highlight code, read what it changed, put the big
       diagram back as it was (same task, so nothing is painted) and show the changed items on the overlay instead.
       Whatever rules the study uses (one hop, three degrees, filters) come out the same. If the result doesn't look like
       a "fade everything else" hover, the study's own result is kept (fallback). */
    if(team && typeof window.show==='function' && typeof nodes!=='undefined'){
      const map0=document.getElementById('map'), trace=document.getElementById('trace');
      if(trace&&trace.parentNode===cam){ root.appendChild(trace); follow=true; }   /* the study writes $('trace') by id; it draws on the overlay */
      let statKey='';
      function statics(){ const kids=[...map0.children].filter(n=>!(n.tagName==='g'&&n.hasAttribute('data')));
        const key=kids.length+'|'+map0.childElementCount; if(key===statKey) return; statKey=key;
        const f=document.createDocumentFragment(); kids.forEach(n=>f.appendChild(strip(n.cloneNode(true)))); st.replaceChildren(f); }
      const orig=window.show, clean=v=>v===''||v==='1';
      window.show=function(it){
        if(!it){ undim(); return orig.apply(this,arguments); }
        hovT.sample(); if(hovT.mode==='study'){ undim(); return orig.apply(this,arguments); }
        const prev=nodes.map(n=>n.style.opacity);
        const r=orig.apply(this,arguments);
        if(!prev.every(clean)){ undim(); stats.fallbacks++; return r; }      /* a filter fade was already on: study's way */
        const cur=nodes.map(n=>n.style.opacity), cnt=new Map();
        cur.forEach(v=>{ if(!clean(v)) cnt.set(v,(cnt.get(v)||0)+1); });
        let dv=null, best=0; cnt.forEach((c,v)=>{ if(c>best){ best=c; dv=v; } });
        if(!dv||best<nodes.length*.5){ undim(); stats.fallbacks++; return r; }
        nodes.forEach((n,i)=>{ if(cur[i]!==prev[i]) n.style.opacity=prev[i]; });
        statics();
        const f=document.createDocumentFragment(), hot=typeof items!=='undefined'?items.indexOf(it):-1;
        nodes.forEach((n,i)=>{ if(cur[i]===dv) return; const c=n.cloneNode(true); c.style.opacity=clean(cur[i])?'':cur[i]; c.style.transition='none';
          if(i===hot) c.classList.add('gxf-hot'); f.appendChild(c); });
        rel.replaceChildren(f); dim(dv); return r;
      };
    }

    if(!team && typeof window.applyFocus==='function' && typeof ELS!=='undefined'){
      let stale=true, dv=null;
      function statics(){ if(!stale) return; stale=false; const c=svg.cloneNode(true);
        c.querySelectorAll('[data-k],defs').forEach(n=>n.remove()); c.querySelectorAll('[id]').forEach(strip);
        const f=document.createDocumentFragment(); while(c.firstChild) f.appendChild(c.firstChild); st.replaceChildren(f); }
      const orig=window.applyFocus, setCls=(el,v)=>v==null?el.removeAttribute('class'):set0.call(el,'class',v);
      window.applyFocus=function(key){
        if(!key||key==='sys:1'){ undim(); return orig.apply(this,arguments); }
        hovT.sample(); if(hovT.mode==='study'){ undim(); return orig.apply(this,arguments); }
        const sc=get0.call(svg,'class');
        if(svg.classList.contains('focus')){ undim(); stats.fallbacks++; return orig.apply(this,arguments); }
        const els=ELS.map(e=>e[0]), prev=els.map(el=>el.getAttribute('class'));
        const r=orig.apply(this,arguments);
        const nc=get0.call(svg,'class'); if(!svg.classList.contains('focus')){ undim(); return r; }
        if(dv==null){ const i=els.findIndex((el,j)=>el.getAttribute('class')===prev[j]); dv=i<0?'.08':getComputedStyle(els[i]).opacity; }
        const ch=[]; els.forEach((el,i)=>{ const c=el.getAttribute('class'); if(c!==prev[i]){ ch.push([el,c]); setCls(el,prev[i]); } });
        setCls(svg,sc);
        statics();
        const f=document.createDocumentFragment(), inCh=new Set(ch.map(x=>x[0]));
        ch.forEach(([el,c])=>{ for(let p=el.parentNode;p&&p!==svg;p=p.parentNode){ if(inCh.has(p)) return; if(p.style&&p.style.display==='none') return; }
          const k=strip(el.cloneNode(true)); setCls(k,c);
          /* nested items keep the classes the study gave them */
          const sub=el.querySelectorAll('[data-k]'), ks=k.querySelectorAll('[data-k]');
          sub.forEach((d,j)=>{ const m=ch.find(x=>x[0]===d); if(m&&ks[j]) setCls(ks[j],m[1]); if(ks[j]) strip(ks[j]); });
          f.appendChild(k); });
        rel.replaceChildren(f); over.setAttribute('class',nc||'focus'); dim(dv); return r;
      };
      const r0=window.render; if(typeof r0==='function') window.render=function(){ stale=true; dv=null; undim(); const r=r0.apply(this,arguments); commit(); return r; };
      document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('#layers,#links,#cmode,#tabs,#ds')) stale=true; },true);
    }
  }
  boot();
})();
