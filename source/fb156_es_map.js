/* FB156 · 15 Dec 2026 (Hamza): the organization IS the business system. No separate business system card: its facts
   (repositories, use cases, cloud, last sync, Open Galaxy) live in the Square card. The map is filled in: 15 people,
   3 teams (Checkout 6 and Platform 5 at the top, Payments 4 under Checkout), and each team has its people hanging under it. */
function mapNodes(){ const b=ST.bs, T=ST.set.teams, n=bsDone(), d=orgDone()+(b.ready?1:0), N=[], E=[], U=ST.ui, PP=people();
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
    ${U.inv&&!ST.mdl?`<div class="xp" style="border-top:0;padding-top:0">${invHTML()}</div>`:`<div class="ft"><button class="btn" data-a="ivo">${ic('mail',13)}Invite people</button></div>`}`}); E.push(['org','people']);

  /* ---- teams ---- */
  if(!T.length&&!U.tnew){ N.push({id:'tghost',x:oX,row:1,cls:'todo',tag:'Teams',html:`<div class="hdr"><span class="tile">${ic('team',16)}</span><b>No teams yet</b></div>
    <div class="rows"><div class="rw"><span class="k" style="white-space:normal">Hover ${E_(ST.org.name)} and press + to add one. Teams can wait.</span></div></div>
    <div class="ft"><button class="btn" data-a="tadd">${ic('plus',13)}Create a team</button></div>`}); E.push(['org','tghost']); }
  T.forEach((t,i)=>{ const sub=t.parent!=null, par=sub?T[t.parent]:null, lead=t.mem.find(m=>m[1]==='Team admin'), lp=lead&&pById(lead[0]);
    N.push({id:'t'+i,x:tX[i],row:sub?2:1,tag:sub?'Sub-team of '+par.n:'Team',cls:(ST.ui.justT===i?'nw':''),html:`<div class="hdr"><span class="tile" style="background:${t.c};color:#fff;font:700 12px/1 var(--font)">${E_(t.n[0])}</span><b>${E_(t.n)}</b><span class="chip">${t.mem.length}</span>${more}</div>
      <div class="rows"><div class="rw"><span class="k">Lead</span>${lp?`<span class="v tl">${uav(lp,18)}${E_(lp.n)}</span>`:'<span class="v" style="color:var(--text-3)">No lead yet</span>'}</div>
      <div class="rw"><span class="k">Owns</span><span class="v">${E_(t.owns||'Nothing yet')}</span></div>
      <div class="rw"><span class="k">${sub?'Part of':'Sub-teams'}</span><span class="v">${sub?E_(par.n):(kidsOf(i).map(k=>E_(T[k].n)).join(', ')||'None')}</span></div></div>`});
    E.push([sub?'t'+t.parent:'org','t'+i]);
    /* the team's people, stacked under it */
    const am=U.addm&&U.addm.ti===i;
    N.push({id:'m'+i,x:tX[i],row:sub?3:2,cls:'stk'+(am?' wide':''),tag:t.n+' · people',html:`<div class="hdr"><span class="avs">${t.mem.slice(0,5).map(([pid])=>{ const p=pById(pid); return p?uav(p,24):''; }).join('')}${t.mem.length>5?`<span class="more5">+${t.mem.length-5}</span>`:''}</span><b>${t.mem.length} ${t.mem.length===1?'person':'people'}</b>${am?'':`<button class="btn sm" data-a="addm" data-v="${i}">${ic('plus',12)}Add</button>`}</div>
      ${am?`<div class="xp" style="border-top:0;padding-top:0">${amHTML(i)}</div>`:''}
      <div class="mlist">${t.mem.map(([pid,r])=>{ const p=pById(pid); if(!p) return ''; return `<div class="mr">${uav(p)}<span class="nm">${E_(p.n)}<small>${p.inv?'Invited · '+E_(p.e):E_(p.e)}</small></span><label class="rsel"><select data-trole="${i}|${pid}" aria-label="Role of ${E_(p.n)} in ${E_(t.n)}">${TEAM_ROLES.map(x=>`<option ${x===r?'selected':''}>${x}</option>`).join('')}</select></label><button class="ib" data-a="rmm" data-v="${i}|${pid}" aria-label="Remove ${E_(p.n)} from ${E_(t.n)}">${ic('x',12)}</button></div>`; }).join('')}</div>`});
    E.push(['t'+i,'m'+i]); });
  if(U.tnew){ N.push({id:'tnew',x:X2['new'],row:1,tag:'New team',tagc:'todo',cls:'wide nw',html:`<div class="hdr"><span class="tile" style="color:var(--accent-on);background:var(--selected)">${ic('team',16)}</span><b>New team</b></div>
    <div class="tnew" style="padding-top:2px"><label class="field"><input id="tnN" placeholder="Team name, e.g. Payments" autocomplete="off" aria-label="Team name"></label></div>
    <p class="hint" style="margin:-4px 14px 10px">It sits directly under ${E_(ST.org.name)}. You’ll be its Team admin.</p>
    <div class="ft"><button class="btn ghost" data-a="tnx">Cancel</button><button class="btn primary" data-a="tngo">Create team</button></div>`}); E.push(['org','tnew']); }
  return {N,E}; }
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
