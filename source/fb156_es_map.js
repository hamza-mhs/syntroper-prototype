/* FB156 · 15 Dec 2026 (Hamza): the organization IS the business system. No separate business system card: its facts
   (repositories, use cases, cloud, last sync, Open Galaxy) live in the Square card. The map is filled in: 15 people,
   3 teams (Checkout 6 and Platform 5 at the top, Payments 4 under Checkout), and each team has its people hanging under it. */
function mapNodes(){ const b=ST.bs, T=ST.set.teams, n=bsDone(), d=orgDone()+(b.ready?1:0), N=[], E=[], U=ST.ui, PP=people();
  const TR={org:{par:null,o:0}};   /* FB157: the tree the layout walks (parent, kind: top · m = people, straight below · sub = sub-team, curved to the side) */
  const st=(done)=>`<span class="st">${done?ic('check',10):''}</span>`;
  const SP=360;
  /* ---- columns: row 2 holds, per top-level team, its people then its sub-teams; parents sit over their children ---- */
  const tops=T.map((t,i)=>i).filter(i=>T[i].parent==null), kidsOf=i=>T.map((t,k)=>k).filter(k=>T[k].parent===i);
  const r2=[]; tops.forEach(i=>{ r2.push({k:'m',i}); kidsOf(i).forEach(c=>r2.push({k:'t',i:c})); });
  if(U.tnew) r2.push({k:'new'});
  const X2={}; r2.forEach((s,j)=>{ X2[s.k+(s.i==null?'':s.i)]=(j-(r2.length-1)/2)*SP; });
  const tX={}; tops.forEach(i=>{ const xs=[X2['m'+i]].concat(kidsOf(i).map(c=>X2['t'+c])); tX[i]=xs.reduce((a,x)=>a+x,0)/xs.length; });
  T.forEach((t,i)=>{ if(t.parent!=null) tX[i]=X2['t'+i]; });
  const r1=tops.map(i=>tX[i]); const pX=(r1.length?Math.min.apply(null,r1):0)-SP-40;
  const allX=[pX].concat(r1); const oX=(Math.min.apply(null,allX)+Math.max.apply(null,allX))/2;

  /* ---- Square: organization + business system in one card ---- */
  const sys = b.ready
    ? `<div class="osep">Business system</div><div class="rw"><span class="k">Repositories</span><span class="v">${b.repos.size}</span></div><div class="rw"><span class="k">Use cases</span><span class="v">46</span></div><div class="rw"><span class="k">Cloud</span><span class="v">${b.cloud==='aws'?'AWS':b.cloud==='azure'?'Azure':'Not connected'}</span></div><div class="rw"><span class="k">Last sync</span><span class="v">Today, 09:12</span></div>`
    : `<div class="osep">Business system</div>${BSTEPS.map(([t,dd,o],k)=>`<div class="rw ${b.done[k]?'done':k===bsCur()?'cur':''}"><span class="k">${st(b.done[k])}${t}</span>${o?'<span class="chip">Optional</span>':''}</div>`).join('')}`;
  const sysFt = b.ready ? `<div class="ft"><button class="btn primary" data-a="galaxy">${ic('galaxy',13)}Open Galaxy</button></div>`
    : `<div class="ft"><button class="btn primary" data-a="wiz">${n?'':ic('plus',13)}${n?'Resume':'Connect your code'}</button></div>`;
  N.push({id:'org',x:oX,row:0,cls:'root wide',tag:'Organization · business system',tagc:b.ready?'ok':'todo',html:`<div class="hdr">${logo(30,8)}<b>${E_(ST.org.name)}</b>${b.ready?'<span class="chip g">In sync</span>':''}${more}</div>
    <div class="rows"><div class="rw"><span class="k">Plan</span><span class="chip p">Business</span></div><div class="rw"><span class="k">Members</span><span class="v">${PP.length}</span></div><div class="rw"><span class="k">Teams</span><span class="v">${T.length}</span></div><div class="rw"><span class="k">You</span><span class="chip">Super admin</span></div>${sys}</div>${sysFt}
    <div class="addw ${U.plus?'open':''}"><button class="addt" data-a="plus" aria-expanded="${!!U.plus}" aria-label="Add to ${E_(ST.org.name)}" title="Add">${ic('plus',14)}</button><button class="addo r" data-a="tadd">${ic('team',13)}New team</button></div>`});

  /* ---- people in the org ---- */
  N.push({id:'people',x:pX,row:1,cls:U.inv&&!ST.mdl?'wide':'',tag:'People',tagc:'ok',html:`<div class="hdr"><span class="tile">${ic('mail',16)}</span><b>People</b><span class="chip">${PP.length}</span></div>
    <div class="rows plist">${PP.map(p=>`<div class="rw"><span class="k">${uav(p,22)}${E_(p.n)}</span><span class="chip ${p.inv?'':'p'}">${p.inv?(p.role==='Admin'?'Admin · invited':'Invited'):E_(p.role)}</span></div>`).join('')}</div>
    ${U.inv&&!ST.mdl?`<div class="xp" style="border-top:0;padding-top:0">${invHTML()}</div>`:`<div class="ft"><button class="btn" data-a="ivo">${ic('mail',13)}Invite people</button></div>`}`}); E.push(['org','people']); TR.people={par:'org',k:'top',o:0};

  /* ---- teams ---- */
  if(!T.length&&!U.tnew){ N.push({id:'tghost',x:oX,row:1,cls:'todo',tag:'Teams',html:`<div class="hdr"><span class="tile">${ic('team',16)}</span><b>No teams yet</b></div>
    <div class="rows"><div class="rw"><span class="k" style="white-space:normal">Hover ${E_(ST.org.name)} and press + to add one. Teams can wait.</span></div></div>
    <div class="ft"><button class="btn" data-a="tadd">${ic('plus',13)}Create a team</button></div>`}); E.push(['org','tghost']); TR.tghost={par:'org',k:'top',o:1}; }
  T.forEach((t,i)=>{ const sub=t.parent!=null, par=sub?T[t.parent]:null, lead=t.mem.find(m=>m[1]==='Team admin'), lp=lead&&pById(lead[0]);
    N.push({id:'t'+i,x:tX[i],row:sub?2:1,tag:sub?'Sub-team of '+par.n:'Team',cls:(ST.ui.justT===i?'nw':''),html:`<div class="hdr"><span class="tile" style="background:${t.c};color:#fff;font:700 12px/1 var(--font)">${E_(t.n[0])}</span><b>${E_(t.n)}</b><span class="chip">${t.mem.length}</span>${more}</div>
      <div class="rows"><div class="rw"><span class="k">Lead</span>${lp?`<span class="v tl">${uav(lp,18)}${E_(lp.n)}</span>`:'<span class="v" style="color:var(--text-3)">No lead yet</span>'}</div>
      <div class="rw"><span class="k">Owns</span><span class="v">${E_(t.owns||'Nothing yet')}</span></div>
      <div class="rw"><span class="k">${sub?'Part of':'Sub-teams'}</span><span class="v">${sub?E_(par.n):(kidsOf(i).map(k=>E_(T[k].n)).join(', ')||'None')}</span></div></div>`});
    E.push([sub?'t'+t.parent:'org','t'+i]); TR['t'+i]=sub?{par:'t'+t.parent,k:'sub',o:i}:{par:'org',k:'top',o:1+i};
    /* the team's people, stacked under it */
    const am=U.addm&&U.addm.ti===i;
    N.push({id:'m'+i,x:tX[i],row:sub?3:2,cls:'stk'+(am?' wide':''),tag:t.n+' · people',html:`<div class="hdr"><span class="avs">${t.mem.slice(0,5).map(([pid])=>{ const p=pById(pid); return p?uav(p,24):''; }).join('')}${t.mem.length>5?`<span class="more5">+${t.mem.length-5}</span>`:''}</span><b>${t.mem.length} ${t.mem.length===1?'person':'people'}</b>${am?'':`<button class="btn sm" data-a="addm" data-v="${i}">${ic('plus',12)}Add</button>`}</div>
      ${am?`<div class="xp" style="border-top:0;padding-top:0">${amHTML(i)}</div>`:''}
      <div class="mlist">${t.mem.map(([pid,r])=>{ const p=pById(pid); if(!p) return ''; return `<div class="mr">${uav(p)}<span class="nm">${E_(p.n)}<small>${p.inv?'Invited · '+E_(p.e):E_(p.e)}</small></span><label class="rsel"><select data-trole="${i}|${pid}" aria-label="Role of ${E_(p.n)} in ${E_(t.n)}">${TEAM_ROLES.map(x=>`<option ${x===r?'selected':''}>${x}</option>`).join('')}</select></label><button class="ib" data-a="rmm" data-v="${i}|${pid}" aria-label="Remove ${E_(p.n)} from ${E_(t.n)}">${ic('x',12)}</button></div>`; }).join('')}</div>`});
    E.push(['t'+i,'m'+i]); TR['m'+i]={par:'t'+i,k:'m',o:0}; });
  if(U.tnew){ N.push({id:'tnew',x:X2['new'],row:1,tag:'New team',tagc:'todo',cls:'wide nw',html:`<div class="hdr"><span class="tile" style="color:var(--accent-on);background:var(--selected)">${ic('team',16)}</span><b>New team</b></div>
    <div class="tnew" style="padding-top:2px"><label class="field"><input id="tnN" placeholder="Team name, e.g. Payments" autocomplete="off" aria-label="Team name"></label></div>
    <p class="hint" style="margin:-4px 14px 10px">It sits directly under ${E_(ST.org.name)}. You’ll be its Team admin.</p>
    <div class="ft"><button class="btn ghost" data-a="tnx">Cancel</button><button class="btn primary" data-a="tngo">Create team</button></div>`}); E.push(['org','tnew']); TR.tnew={par:'org',k:'top',o:999}; }
  window.MTREE=TR; return {N,E}; }
/* the filled-in map: 15 people, 3 teams (Payments sits under Checkout), Square already synced */
function seedMap(s){
  const P=[['p1','Sarah Reed','Admin'],['p2','Omar Haddad','Member'],['p3','Priya Nair','Member'],['p4','Liam Carter','Member'],['p5','Amy Nguyen','Member'],
    ['p6','Noah Brooks','Member'],['p7','Zoe Kim','Member'],['p8','Ryan Shah','Member'],['p9','Mia Lopez','Member'],['p10','Ethan Wu','Member'],
    ['p11','Hana Sato','Member'],['p12','Lucas Silva','Member'],['p13','Grace Obi','Admin'],['p14','Ben Ito','Member']];
  s.set.members=P.map(([id,n,role],k)=>({id,n,e:n.split(' ')[0].toLowerCase()+'@square.com',role,c:COLORS[(k+1)%COLORS.length]}));
  s.set.teams=[
    {n:'Checkout',c:'#0d9488',owns:'Cart, Orders',parent:null,mem:[['me','Team admin'],['p1','Architect'],['p2','Contributor'],['p3','Contributor'],['p4','Contributor'],['p5','Viewer']]},
    {n:'Platform',c:'#2563eb',owns:'Inventory, Customers',parent:null,mem:[['p13','Team admin'],['p6','Architect'],['p7','Contributor'],['p8','Contributor'],['p9','Viewer']]},
    {n:'Payments',c:'#db2777',owns:'Payments',parent:0,mem:[['p10','Team admin'],['p11','Contributor'],['p12','Contributor'],['p14','Viewer']]}];
  s.bs.done=[1,1,1,1]; s.bs.cloud='aws'; s.bs.name=s.org.name; s.bs.ready=true; s.set.shared=true;
  return s; }

/* FB157 · 15 Dec 2026 (Hamza): the map lays itself out as a tree, from the cards' real sizes, so nothing overlaps when teams,
   sub-teams or people are added. A team's people hang straight under it; its sub-teams sit to the right of that column on a
   curved wire, each with its own people under it, and so on down. The organization sits centred over everything. */
function treeLayout(){ const mw=$('#mw'); if(!mw) return; const T=window.MTREE||{}, el={};
  mw.querySelectorAll('.nd').forEach(n=>{ el[n.dataset.id]=n; });
  const W=id=>el[id]?el[id].offsetWidth:0, H=id=>el[id]?el[id].offsetHeight:0;
  const kids=(id,k)=>Object.keys(T).filter(c=>el[c]&&T[c].par===id&&(!k||T[c].k===k)).sort((a,b)=>T[a].o-T[b].o);
  const GX=56, GY=104, GS=64;
  const colW=id=>{ const m=kids(id,'m')[0]; return Math.max(W(id),m?W(m):0); };
  const tw=id=>colW(id)+kids(id,'sub').reduce((a,s)=>a+GX+tw(s),0);
  const pos=(id,cx,y)=>{ const n=el[id]; if(!n) return; n.style.left=Math.round(cx)+'px'; n.style.top=Math.round(y)+'px'; };
  function place(id,x0,y){ const c=colW(id), cx=x0+c/2; pos(id,cx,y); const yb=y+H(id)+GS; const m=kids(id,'m')[0]; if(m) pos(m,cx,yb);
    let x=x0+c+GX; kids(id,'sub').forEach(s=>{ place(s,x,yb); x+=tw(s)+GX; }); }
  pos('org',0,0); const tops=kids('org'); if(!tops.length) return;
  const total=tops.reduce((a,c)=>a+tw(c),0)+GX*(tops.length-1); let x=-total/2; const y=H('org')+GY;
  tops.forEach(c=>{ place(c,x,y); x+=tw(c)+GX; }); }
/* wires: team → its people is a straight drop; team → sub-team leaves the team's right side and curves down into the sub-team */
function wireFor(a,b,A,B){ const T=window.MTREE||{}, k=T[b]&&T[b].k;
  if(k==='sub'){ const x1=A.x+A.w, y1=A.y+Math.min(A.h/2,56), x2=B.x+B.w/2, y2=B.y;
    return [x1,y1,x2,y2,`M${x1} ${y1}C${x1+(x2-x1)*.75} ${y1} ${x2} ${y1+(y2-y1)*.25} ${x2} ${y2}`]; }
  const x1=A.x+A.w/2, y1=A.y+A.h, x2=B.x+B.w/2, y2=B.y;
  return [x1,y1,x2,y2,k==='m'?`M${x1} ${y1}L${x2} ${y2}`:curve(x1,y1,x2,y2)]; }
