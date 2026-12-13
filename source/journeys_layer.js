

/* JR2 · 10 Dec 2026 (Hamza): the journeys now run on the real Codona prototype. The rail, business system tiles,
   profile button and profile popup are Codona's own (railMine / meMenu); this layer only swaps the top logo for the
   context icon, filters the tiles to the current workspace or organization, and rewrites the org rows (plan vs team).
   Sign-in, org setup, the empty state and the New business system modal sit on top in #jr. */
(function(){
'use strict';
const MODE=(()=>{ const m=window.JR_MODE||new URLSearchParams(location.search).get('j')||'free'; return ['free','paid','inv','teams'].includes(m)?m:'free'; })();
const ME={name:'John Carter',email:'john@syntroper.ai',ini:'JC'};

/* ---------- icons (24px grid, Codona stroke style) ---------- */
const P={
  plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>', check:'<path d="M20 6 9 17l-5-5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', ext:'<path d="M7 17 17 7M8 7h9v9"/>', left:'<path d="M15 18l-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>',
  sel:'<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>', search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 12 0v1"/>',
  org:'<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
  apps:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/>', out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  sync:'<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2M21 4v5h-5M3 20v-5h5"/>', side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  q:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>', spec:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  galaxy:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" opacity=".55"/><circle cx="19" cy="7" r="1.5"/>',
  story:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>', chan:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  uc:'<ellipse cx="12" cy="12" rx="9" ry="6"/>', bc:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/>',
  ctr:'<path d="M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2"/>',
  cons:'<path d="M4 12h12M12 6l6 6-6 6M20 5v14"/>', conn:'<path d="M9 15 15 9M10 6l1-1a4 4 0 0 1 6 6l-1 1M14 18l-1 1a4 4 0 0 1-6-6l1-1"/>',
  repo:'<path d="M5 4a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2zM5 20a2 2 0 0 0 2 2h12v-4"/>', pkg:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  cloud:'<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>', zin:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6M11 8v6"/>',
  zout:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>', fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', warn:'<path d="M12 3 2 21h20zM12 10v5M12 18h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>', card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  img:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>', team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1a5.5 5.5 0 0 1 11 0v1M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20v-1a5.5 5.5 0 0 0-4-5.3"/>'
};
const ic=(k,s=16)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GH='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3"/></svg>';
const gh=s=>GH.replace('<svg',`<svg width="${s}" height="${s}"`);

/* ---------- logos ---------- */
const LOGO={
  ws:s=>`<span class="lg ws" style="width:${s}px;height:${s}px">${ic('user',Math.round(s*.5))}</span>`,
  acme:s=>`<span class="lg" style="width:${s}px;height:${s}px"><svg viewBox="0 0 32 32"><rect width="32" height="32" fill="#FF6B35"/><path d="M16 6.5 26 25h-5.6L16 16.2 11.6 25H6z" fill="#fff"/><circle cx="16" cy="22.6" r="2.4" fill="#fff"/></svg></span>`,
  notion:s=>`<span class="lg" style="width:${s}px;height:${s}px;background:#fff;color:#000;font:700 ${Math.round(s*.55)}px/1 Georgia,serif">N</span>`,
  square:s=>`<span class="lg" style="width:${s}px;height:${s}px;background:#fff"><svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3" fill="none" stroke="#000" stroke-width="2.2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="#000"/></svg></span>`,
  syn:s=>`<span class="lg" style="width:${s}px;height:${s}px;background:#624ed5;color:#fff;font-size:${Math.round(s*.42)}px">S</span>`
};
const logo=(c,s)=>(LOGO[c.logo]||LOGO.ws)(s);
const bsLogo=(b,s)=>`<span class="lg bs" style="width:${s}px;height:${s}px;background:${b.c};font-size:${Math.round(s*.34)}px">${E(b.ini)}</span>`;
const ini=s=>s.split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();

/* ---------- people, places, plans ---------- */
const WS=()=>({id:'ws',kind:'ws',name:'John’s workspace',logo:'ws',role:'owner',plan:'Free',bs:[]});
const readyBS=(name,c,n)=>({id:'commerce',name,ini:ini(name),c,repos:3,state:'ready',pct:100,q:n||0});
const ORGS={
  notion:()=>({id:'notion',kind:'org',name:'Notion',logo:'notion',role:'member',team:'Payments team',teamRole:'Contributor',members:12,invitedBy:'Sarah K.',bs:[readyBS('Commerce platform','#5b4fd6',2)]}),
  square:()=>({id:'square',kind:'org',name:'Square',logo:'square',role:'member',team:'Platform team',teamRole:'Architect',members:8,invitedBy:'Ben R.',bs:[readyBS('Commerce platform','#5b4fd6',1)]}),
  syn:()=>({id:'syn',kind:'org',name:'Syntroper’s Org',logo:'syn',role:'owner',plan:'Business',bs:[readyBS('Commerce platform','#5b4fd6',0)]})
};
const PLANS=[['Founding Live Context','Small team, early access','$249/mo'],['Business','Named teams and members','$89/mo'],['Enterprise','Custom volume and SLA','Talk to us']];
const REPOS=[['medusajs/medusa','TypeScript, pushed 2 h ago',true],['medusajs/nextjs-starter-medusa','TypeScript, pushed 5 h ago',true],['acme/shipping-rates','Go, pushed 1 d ago',true],['acme/fulfillment-worker','Go, pushed 3 d ago',false],['acme/marketing-site','Astro, pushed 2 w ago',false]];
const SCAN=[['Retrieving source','Cloning the repositories read-only and pinning their commits','Pinned to medusa a1b2c3d, storefront 3e9a7b2 and shipping-rates 5d01c9e'],
  ['Discovering interfaces','Reading routes, workflows and contracts','18 routes and 9 workflows across 3 repositories'],
  ['Mapping dependencies','Resolving calls, events and config references, including between repositories','2 calls between repositories found'],
  ['Inferring use cases','Grouping entry points into business goals','6 use cases in 3 bounded contexts'],['Ready','Saving the snapshot','']];
/* the small Galaxy inside a new business system */
const BCX=[{id:'cart',n:'Cart',c:'#a8daff',a0:-150,a1:-40},{id:'checkout',n:'Checkout',c:'#d3bdff',a0:-25,a1:90},{id:'products',n:'Products',c:'#99f6e4',a0:105,a1:205}];
const UCS=[{id:'u1',n:'Add item to cart',bc:'cart',a:-120,apis:3},{id:'u2',n:'Apply promo code',bc:'cart',a:-70,apis:1},
  {id:'u3',n:'Place order',bc:'checkout',a:5,apis:4},{id:'u4',n:'Pay with card',bc:'checkout',a:60,apis:2},
  {id:'u5',n:'Browse products',bc:'products',a:130,apis:2},{id:'u6',n:'Update stock',bc:'products',a:180,apis:1}];
const LINKS=[['u1','u3'],['u2','u3'],['u3','u6'],['u4','stripe'],['u5','u1'],['u6','ship']];

/* ---------- state ---------- */
function fresh(){
  const s={scr:'signed',ctxs:[WS()],cur:'ws',pending:MODE==='paid'?'Business':null,inBS:null,menu:null,mod:null,
    bs:null,setup:null,toast:'',nav:'menu',uc:null,seen:{},orgName:'Acme',plan:1};
  if(MODE==='inv'){ s.ctxs.push(ORGS.notion(),ORGS.square()); }
  if(MODE==='teams'){ s.ctxs.push(ORGS.syn(),ORGS.notion(),ORGS.square()); s.scr='app'; s.cur='notion'; s.inBS='commerce'; s.menu='me'; }
  return s; }
let J=fresh();
const cur=()=>J.ctxs.find(c=>c.id===J.cur)||J.ctxs[0];
const curBS=()=>cur().bs.find(b=>b.id===J.inBS);
const admin=c=>c.kind==='ws'||c.role==='owner'||c.role==='admin';
/* the rule Hamza asked for: owners and admins see the plan, members see their team */
const subOf=c=>c.kind==='ws'?'Free plan':admin(c)?`${c.plan} plan`:c.team;
const roleOf=c=>c.kind==='ws'?'Only you':admin(c)?(c.role==='owner'?'Super admin':'Admin'):`${c.team} · ${c.teamRole}`;
/* ================= screens ================= */
const $=s=>document.querySelector(s);
const orgs=()=>J.ctxs.filter(c=>c.kind==='org');
const avs=n=>`<span class="avs">${['#ff8b4d','#a8daff','#99f6e4'].slice(0,n).map(c=>`<i style="background:${c}"></i>`).join('')}</span>`;
const foot='<div class="foot">Terms of Service and Privacy Policy</div>';

function mail(){
  return `<div class="mail"><div class="mailw"><div class="top"><div class="in">
    ${LOGO.notion(64)}
    <h3>Sarah invited you to join Notion’s Organization</h3>
    <p>You’ve been added to the <b style="color:#fff">Payments team</b> as a Contributor. You’ll see the business systems that team works on. Notion pays for this; you don’t.</p>
    <button class="abtn primary" data-a="accept">Accept Invite</button>
    <div class="exp">This invite expires in 48 hours</div>
  </div></div><div class="bot">${LOGO.syn(22)} Syntroper</div></div></div>`;
}

function signed(){
  const os=orgs();
  const head=`<h2>You’re signed in as ${E(ME.email)}</h2>`;
  if(os.length){
    return `<div class="auth"><div class="signed">${head}
      <p>These organizations are linked to this email. Select one to continue.</p>
      <div class="orgl">${os.map(o=>`<button class="orgr" data-a="pick" data-v="${o.id}">${logo(o,36)}
        <span class="tx"><b>${E(o.name)}</b><small>${avs(3)} ${o.members||1} members · <span style="color:${admin(o)?'var(--l2)':'var(--l3)'}">${E(subOf(o))}</span></small></span>
        <span class="go">${ic('arrow')}</span></button>`).join('')}
        <button class="orgr" data-a="cont_ws">${LOGO.ws(36)}<span class="tx"><b>John’s workspace</b><small>Free plan · only you</small></span><span class="go">${ic('arrow')}</span></button>
      </div>
      <div class="stack"><button class="abtn" data-a="new_org">${ic('plus',14)} Create new Organization</button></div>
      <div class="or">OR</div>
      <span style="color:var(--text-2);font-size:13px">Looking for a different org? </span><button class="lnk" data-a="other">Sign in with another email</button>
    </div>${foot}</div>`;
  }
  if(J.pending){
    return `<div class="auth"><div class="signed">${head}
      <p>This email has no pending invitations from any organization.</p>
      <div class="plannote"><span class="pill paid">${E(J.pending)} plan</span> picked on syntroper.ai/pricing · not charged yet</div>
      <div class="stack">
        <button class="abtn primary" data-a="setup">Set up your organization</button>
        <button class="abtn" data-a="cont_ws">Continue to Free Workspace</button>
      </div>
      <div class="or">OR</div>
      <button class="lnk" data-a="other">Sign in with another email</button>
    </div>${foot}</div>`;
  }
  return `<div class="auth"><div class="signed">${head}
    <p>This email has no pending invitations from any organization.</p>
    <div class="stack">
      <button class="abtn primary" data-a="cont_ws">Continue to Free Workspace</button>
      <button class="abtn" data-a="new_org">${ic('plus',14)} Create new Organization</button>
    </div>
    <div class="or">OR</div>
    <button class="lnk" data-a="other">Sign in with another email</button>
  </div>${foot}</div>`;
}

function setup(){
  const st=J.setup.step, pl=PLANS[J.plan], ws=J.ctxs[0];
  const crumbs=`<div class="crumbs">${['Organization','Plan','Payment'].map((n,i)=>`<span class="${i===st?'on':i<st?'dn':''}">${i+1}. ${n}</span>`).join('')}</div>`;
  let body='';
  if(st===0){
    body=`<h2>Set up your organization</h2>
      <p>An organization holds business systems, teams and one plan. You become its Super admin.</p>
      <div class="logo">${LOGO.acme(48)}<button class="btn">${ic('img',14)} Upload logo</button></div>
      <div class="fld"><label class="lbl">Organization name</label><div class="field"><input data-in="orgName" value="${E(J.orgName)}"></div></div>
      <div class="fld"><label class="lbl">Organization URL</label><div class="field"><input value="${E(J.orgName.toLowerCase().replace(/[^a-z0-9]+/g,'-'))}"><span class="suf">.codona.app</span></div></div>
      ${ws.bs.length?`<button class="row" data-a="s_move" style="padding:8px 0;min-height:0"><span class="cb ${J.setup.move?'on':''}">${J.setup.move?ic('check',12):''}</span><span class="nm" style="font-size:13px">Move <b>${E(ws.bs[0].name)}</b> from your free workspace into this organization<small>Proposal · you can also leave it where it is</small></span></button>`:''}
      <div class="ft"><button class="btn" data-a="s_cancel">Cancel</button><span class="sp"></span><button class="btn primary" data-a="s_next" ${J.orgName.trim()?'':'disabled'}>Continue</button></div>`;
  }else if(st===1){
    body=`<h2>Choose a plan for ${E(J.orgName)}</h2>
      <p>The plan belongs to the organization, not to you. People you invite never pay.</p>
      ${J.pending?`<div class="note info" style="margin:0 0 14px">${ic('info')}<span>You picked <b>${E(J.pending)}</b> on syntroper.ai. You can still change it here.</span></div>`:''}
      ${PLANS.map((p,i)=>`<button class="pl ${i===J.plan?'on':''}" data-a="s_plan" data-v="${i}"><span class="rd"></span><span class="tx"><b>${p[0]}</b><small>${p[1]}</small></span><span class="pr">${p[2]}</span></button>`).join('')}
      <div class="ft"><button class="btn" data-a="s_back">Back</button><span class="sp"></span><button class="btn primary" data-a="s_next">Continue</button></div>`;
  }else{
    const ent=J.plan===2;
    body=`<h2>${ent?'Talk to us about Enterprise':'Payment'}</h2>
      <p>${ent?'We create the organization now and a person from Syntroper gets in touch about volume and SLA.':'Nothing is charged until you press pay. Cancel any time from Organization settings.'}</p>
      <div class="plan-sum">${LOGO.acme(32)}<span class="tx"><b>${E(J.orgName)} · ${pl[0]}</b><small>${pl[1]}</small></span><b>${pl[2]}</b></div>
      ${ent?'':`<div class="fld" style="margin-top:16px"><label class="lbl">Card</label><div class="field">${ic('card')}<input value="4242 4242 4242 4242" readonly><span class="suf">12 / 28</span></div></div>`}
      <div class="ft"><button class="btn" data-a="s_back">Back</button><span class="sp"></span><button class="btn primary" data-a="s_pay">${ent?'Create organization':`Pay ${pl[2].replace('/mo','')} and create ${E(J.orgName)}`}</button></div>`;
  }
  return `<div class="setup"><div class="sc">${crumbs}${body}</div></div>`;
}

const ART=(()=>{ const pts=[[120,90],[230,40],[330,110],[440,55],[520,130],[200,160],[390,170],[90,175],[560,60]];
  const ed=[[0,1],[1,2],[2,3],[3,4],[1,5],[2,6],[5,6],[0,7],[5,7],[4,8],[3,8],[6,4]];
  return `<svg class="art" viewBox="0 0 640 210">${ed.map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#2f3341" stroke-width="1.2"/>`).join('')}
   ${pts.map((p,i)=>`<g><rect x="${p[0]-18}" y="${p[1]-18}" width="36" height="36" rx="10" fill="#131620" stroke="${i===2?'#8673f2':'#2f3341'}"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${['#a8daff','#d3bdff','#8673f2','#99f6e4','#ffa3e3','#ff8b4d','#a3a7b5','#a8daff','#d3bdff'][i]}" opacity=".85"/></g>`).join('')}</svg>`; })();

function emptyCv(){
  const c=cur(), scan=c.bs.find(b=>b.state==='scan');
  const banner=(J.pending&&c.kind==='ws')?`<div class="banner"><span class="ic2">${ic('org',16)}</span><span class="tx"><b>Your ${E(J.pending)} plan is waiting for an organization</b><small>You skipped setup. Nothing is charged until you create it.</small></span><button class="btn primary" data-a="setup">Set up organization</button></div>`:'';
  if(scan) return `${banner}<div class="empty">${ART}<h2>Scanning ${E(scan.name)}</h2><p>${E(SCAN[J.bs?J.bs.step:0][0])}… You can keep working; the tile on the rail turns ready when it’s done.</p><div class="acts"><button class="btn" data-a="reopen">Show progress</button></div></div>`;
  if(!admin(c)) return `<div class="empty">${ART}<h2>No business systems shared with ${E(c.team)} yet</h2><p>An admin of ${E(c.name)} adds business systems and decides which teams can open them.</p></div>`;
  return `${banner}<div class="empty">${ART}
    <h2>Create your first business system</h2>
    <p>A business system is the set of repositories that runs one part of your business. Codona scans them together into one Galaxy, so you can see how they connect and who owns what.</p>
    <div class="acts"><button class="btn primary" data-a="nbs">${ic('plus',14)} Create business system</button><button class="btn" data-a="demo">Explore the demo</button></div>
    <div class="own">${logo(c,16)} In <b style="color:var(--text)">${E(c.name)}</b> · ${E(subOf(c))}${c.kind==='ws'?' · only you':''}</div>
  </div>`;
}

/* ---------- modals ---------- */
function steps(i,p){ return `<div class="steps">${['Connect GitHub','Select repositories','Scan'].map((n,k)=>`<span class="${k<i?'dn':k===i?'on':''}" style="--p:${k<i?100:k===i?p:0}%"><i>${k<i?ic('check',14):'<span class="o"></span>'} ${n}</i></span>`).join('')}</div>`; }
function modal(){
  const m=J.mod; if(!m) return '';
  const x=`<button class="x" data-a="close" aria-label="Close">${ic('x')}</button>`;
  if(m.k==='paid'){
    const T={org:['Organizations are a paid feature','Your free workspace is just for you. An organization adds people, teams and shared business systems, and it has its own plan.','See plans'],
      bs2:['Your free workspace holds one business system','To add another business system, create an organization. Its plan covers more business systems and the people you share them with.','Create organization'],
      invite:['Sharing needs an organization','In the free workspace only you can see your business system. Create an organization to invite people and sort them into teams.','Create organization']}[m.r];
    return `<div class="scrim" data-a="scrim"><div class="mod" style="width:480px">
      <div class="mh"><div class="tx"><h3>${T[0]} <span class="pill paid">Paid</span></h3><p>${T[1]}</p></div>${x}</div>
      <div class="mb"><ul class="bul">
        <li>${ic('check')}Invite people and sort them into teams</li>
        <li>${ic('check')}Share business systems with the teams that work on them</li>
        <li>${ic('check')}Roles: Super admin, Admin and Member, plus a role on each team</li>
        <li class="no">${ic('lock')}Your free workspace stays free and stays yours</li></ul></div>
      <div class="mf"><button class="btn" data-a="close">Not now</button><button class="btn primary" data-a="upgrade">${T[2]}</button></div></div></div>`;
  }
  const B=J.bs;
  if(m.k==='nbs1') return `<div class="scrim" data-a="scrim"><div class="mod">
    <div class="mh"><div class="tx"><h3>New business system</h3><p>Step 1 of 3</p></div>${x}</div>
    <div class="mb">${steps(0,50)}
      <div class="ghc"><span class="gh">${gh(20)}</span><span class="tx"><b>Install the Syntroper GitHub App</b><small>Codona needs read access to the repositories you choose</small></span></div>
      <ul class="chk"><li>${ic('check')}<span>Reads code and metadata. It never writes, pushes or opens pull requests.</span></li>
        <li>${ic('check')}<span>You choose which repositories it can see, on the next screen in GitHub.</span></li>
        <li>${ic('check')}<span>People only see repositories GitHub already lets them see.</span></li></ul>
      <div class="ask">${ic('info',14)}<span>Not a GitHub org owner? Installing may need an owner’s approval.</span><span class="sp"></span><button class="btn ghost" data-a="soon">Ask an owner</button></div>
    </div>
    <div class="mf"><button class="btn" data-a="close">Cancel</button><button class="btn primary" data-a="g_install">Install on GitHub ${ic('ext',14)}</button></div></div></div>`;
  if(m.k==='nbs2'){ const n=B.sel.size;
    return `<div class="scrim" data-a="scrim"><div class="mod">
    <div class="mh"><div class="tx"><h3>New business system</h3><p>Step 2 of 3</p></div>${x}</div>
    <div class="mb">${steps(1,50)}
      <div class="ghx"><div class="ghc">${LOGO.acme(36)}<span class="tx"><b>acme</b><small>GitHub organization</small></span><span class="pill ok">${ic('check',12)} Connected</span></div>
        <div class="fe"><span>Fetched <b>24 repositories</b></span><span class="sp"></span><button class="lnk" style="font-size:12px;color:var(--accent-on)" data-a="soon">Change access in GitHub</button></div></div>
      <div class="fld" style="margin-bottom:16px"><label class="lbl">Business system name</label><div class="field"><input data-in="bsName" value="${E(B.name)}"></div>
        <p class="hint">You become the owner. ${cur().kind==='org'?`It lives in ${E(cur().name)}; you choose which teams can open it later.`:'It lives in your free workspace; only you can see it.'}</p></div>
      <label class="lbl">Repositories</label>
      <div class="field" style="margin-bottom:4px">${ic('search',14)}<input placeholder="Search repositories"></div>
      <div class="sugl"><span class="pill sug">Suggested</span> These three call each other</div>
      <div class="repos">${REPOS.map((r,i)=>`<button class="rp ${B.sel.has(i)?'on':''}" data-a="repo" data-v="${i}"><span class="cb ${B.sel.has(i)?'on':''}">${B.sel.has(i)?ic('check',12):''}</span><span class="tx"><b>${r[0]}</b><small>${r[1]}</small></span>${r[2]?'<span class="sg">Suggested</span>':''}</button>`).join('')}</div>
    </div>
    <div class="mf"><button class="btn" data-a="g_back">Back</button><span class="sp"></span><button class="btn primary" data-a="g_import" ${n&&B.name.trim()?'':'disabled'}>Import ${n} repositor${n===1?'y':'ies'}</button></div></div></div>`; }
  if(m.k==='nbs3') return `<div class="scrim" data-a="scrim"><div class="mod">
    <div class="mh"><div class="tx"><h3>Scanning ${E(B.name)}</h3><p>Step 3 of 3 · about a minute for ${B.sel.size} repositories</p></div>${x}</div>
    <div class="mb">${steps(2,Math.round((B.step*100+B.pct)/4))}
      <ul class="tl">${SCAN.map((s,i)=>`<li class="${i<B.step?'d':i===B.step?'c':''}"><span class="o">${i<B.step?ic('check',12):''}</span><span class="tx"><b>${s[0]}</b><small>${s[1]}</small>
        ${i===B.step&&i<4?`<div class="pb"><i style="width:${B.pct}%"></i></div>`:''}${i<B.step&&s[2]?`<em>${s[2]}</em>`:''}</span></li>`).join('')}</ul>
    </div>
    <div class="mf"><button class="btn" data-a="g_cancel">Cancel scan</button><span class="sp"></span><button class="btn" data-a="g_bg">Run in background</button></div></div></div>`;
  if(m.k==='nbs4'){ const c=cur();
    return `<div class="scrim" data-a="scrim"><div class="mod">
    <div class="mh"><div class="tx"><h3>${E(B.name)} is ready <span class="pill ok">${ic('check',12)} Analysis complete</span></h3><p>Scanned ${B.sel.size} repositories in 58 seconds</p></div>${x}</div>
    <div class="mb">
      <div class="stats"><div><b>6</b><small>Use cases</small></div><div><b>3</b><small>Contexts</small></div><div><b>${B.sel.size}</b><small>Repositories</small></div><div><b>2</b><small>Integrations</small></div></div>
      <div class="kv"><span>Lives in</span><b style="font-weight:500">${E(c.name)}</b><span>Owner</span><b style="font-weight:500">${E(ME.name)} (you)</b>
        <span>Who can open it</span><b style="font-weight:500">${c.kind==='ws'?'Only you':'You. Share it with teams from the business system card.'}</b><span>Snapshot</span><b style="font-weight:500">Today, pinned commits</b></div>
      <div class="note">${ic('warn')}<span><b>Partial coverage.</b> 2 calls go to repositories that are not in this business system. Add them later to close the gaps.</span></div>
    </div>
    <div class="mf"><button class="btn primary" data-a="g_open">${ic('galaxy',14)} Open Galaxy</button></div></div></div>`; }
  return '';
}

function tour(k,force){ if(!force&&J.seen[k]) return; J.seen[k]=1; J.tour={k,i:0}; }
const val=v=>{ try{ return typeof v==='function'?v():v; }catch(e){ return ''; } };
function paintTour(){
  let t=$('#jr #tour'); if(t) t.remove();
  if(!J.tour||J.mod||J.menu||J.scr!=='app') return;
  const S=TOURS[J.tour.k]; const find=s=>{ for(const q of [].concat(s)){ const e=document.querySelector(q); if(e&&e.getBoundingClientRect().width) return e; } return null; };
  let st=S[J.tour.i], el=st&&find(st.s);
  while(st&&!el){ J.tour.i++; st=S[J.tour.i]; el=st&&find(st.s); }
  if(!st){ J.tour=null; return; }
  const r=el.getBoundingClientRect(), pd=6, x1=r.left-pd,y1=r.top-pd,x2=r.right+pd,y2=r.bottom+pd, W=innerWidth,H=innerHeight, last=J.tour.i===S.length-1;
  t=document.createElement('div'); t.id='tour';
  t.innerHTML=`<div class="veil" style="clip-path:polygon(evenodd,0 0,${W}px 0,${W}px ${H}px,0 ${H}px,0 0,${x1}px ${y1}px,${x1}px ${y2}px,${x2}px ${y2}px,${x2}px ${y1}px,${x1}px ${y1}px)"></div>
    <div class="ring" style="left:${x1}px;top:${y1}px;width:${x2-x1}px;height:${y2-y1}px"></div>
    <div class="tip"><div class="n">${J.tour.i+1} of ${S.length}</div><h4>${E(val(st.t))}</h4><p>${E(val(st.d))}</p>
      <div class="tf"><button class="skip" data-a="t_skip">Skip tour</button><span class="sp"></span><span class="dots">${S.map((_,i)=>`<i class="${i===J.tour.i?'on':''}"></i>`).join('')}</span>
      ${J.tour.i?'<button class="btn" data-a="t_prev">Back</button>':''}<button class="btn primary" data-a="t_next">${last?'Done':'Next'}</button></div></div>`;
  $('#jr').appendChild(t);
  const tip=t.querySelector('.tip'), th=tip.offsetHeight; let L,T;
  const side=st.side||'right';
  if(side==='bottom'){L=r.left+r.width/2-150;T=y2+14;}
  else if(side==='in'){L=r.left+r.width/2-150;T=r.top+40;}
  else if(side==='right-up'){L=x2+14;T=y2-th;}
  else {L=x2+14;T=r.top;}
  tip.style.left=Math.max(12,Math.min(W-312,L))+'px'; tip.style.top=Math.max(12,Math.min(H-th-12,T))+'px';
}

/* ================= Codona rail integration ================= */
/* JR3 · 13 Dec: Codona declares S and ACT with const, so they are not on window. JR2 read window.S, got nothing, and never rewrote the rail. */
const NVv=()=>{ try{ return S.nv; }catch(e){ return null; } };
const ready=c=>c.bs.find(b=>b.state==='ready');
const showCv=()=>J.scr==='app'&&!(J.inBS&&ready(cur()));
const lg40=c=>logo(c,40).replace('class="lg','class="lg jr-lg40');
function orgRow(c){
  const on=c.id===J.cur, mem=c.kind==='org'&&!admin(c);
  return `<button class="tb-org" data-jr="ctx" data-v="${c.id}" role="menuitem">${logo(c,28)}<span class="tx">${E(c.name)}<small class="${mem?'jr-tm':''}">${E(subOf(c))}</small></span>${on?`<span class="ck">${ic('check',16)}</span>`:''}</button>`;
}
function pendingRow(){
  return (J.pending&&!orgs().some(admin))?`<button class="tb-org" data-jr="setup" role="menuitem"><span class="lg jr-dash" style="width:28px;height:28px">${ic('plus',14)}</span><span class="tx">Set up your organization<small class="jr-pl">${E(J.pending)} plan · not paid yet</small></span></button>`:'';
}
function cxMenu(){
  return `<div class="tb-menu fnr-menu jr-cx" role="menu"><div class="tb-ph">Switch to</div>${J.ctxs.map(orgRow).join('')}${pendingRow()}<div class="tb-dv"></div>
    <button data-jr="new_org" role="menuitem">${ic('org',18)}Create organization${MODE==='free'&&!J.paidOK?'<span class="sp"></span><span class="jr-paid">Paid</span>':''}</button></div>`;
}
function jrRail(h){
  const t=document.createElement('template'); t.innerHTML=h; const R=t.content, c=cur(), b=c.bs[0];
  /* 1 · context icon replaces the Syntroper logo at the top */
  const top=R.querySelector('.fnr-logo');
  if(top){ const x=document.createElement('template');
    x.innerHTML=`<button class="nvp-t jr-ctx ${J.menu==='cx'?'jr-open':''}" data-jr="cx" aria-label="Switch workspace or organization" aria-expanded="${J.menu==='cx'}">${lg40(c)}<span class="tipx"><b>${E(c.name)}</b><small>${E(subOf(c))} · click to switch</small></span></button>`;
    top.replaceWith(x.content); }
  /* 2 · Codona's pink review-guide button is not part of these journeys */
  R.querySelectorAll('.fnr.rv').forEach(r=>{ const n=r.nextElementSibling; if(n&&n.classList.contains('sep')) n.remove(); r.remove(); });
  /* 3 · only the business system of this workspace or organization */
  R.querySelectorAll('.nvp-t[data-nvp="open"]').forEach(el=>{
    if(!b||el.dataset.a!=='commerce'){ el.remove(); return; }
    const tb=el.querySelector('.tipx b'), ts=el.querySelector('.tipx small'); if(tb) tb.textContent=b.name;
    if(b.state==='scan'){ el.dataset.jr='reopen'; el.classList.remove('on'); el.insertAdjacentHTML('beforeend','<span class="jr-spin"></span>'); if(ts) ts.textContent='Scanning…'; const q=el.querySelector('.bdg'); if(q) q.remove(); }
    else { el.dataset.jr='bs'; el.dataset.jrPass='1'; if(!J.inBS) el.classList.remove('on'); if(!b.q){ const q=el.querySelector('.bdg'); if(q) q.remove(); } }
  });
  const add=R.querySelector('.nvp-t.add');
  if(add){ if(!admin(c)) add.remove(); else { add.dataset.jr='nbs'; const s=add.querySelector('.tipx small'); if(s) s.textContent=c.kind==='ws'?'Free workspace: 1 business system':`In ${c.name}`; } }
  /* 4 · the person is John */
  R.querySelectorAll('.fnr.me .cx-av,.tb-who .cx-av').forEach(a=>{ a.textContent=ME.ini; a.style.background='#2f7a4f'; });
  const mt=R.querySelector('.fnr.me .tipx b'); if(mt) mt.textContent=ME.name;
  /* JR3 · the workspace icon or organization logo floats on the avatar's corner (FB142's badge, with the journey's place) */
  const meb=R.querySelector('.fnr.me');
  if(meb){ meb.querySelectorAll('.me-ctx').forEach(x=>x.remove()); const tp=meb.querySelector('.tipx');
    const bx=document.createElement('span'); bx.className='me-ctx'; bx.setAttribute('aria-hidden','true'); bx.innerHTML=logo(c,18);
    meb.insertBefore(bx,tp||null); const ts=meb.querySelector('.tipx small'); if(ts) ts.textContent=`In ${c.name} · profile and organizations`; }
  /* 5 · profile popup: Codona's menu, our organizations (plan for owners and admins, team for members) */
  const m=R.querySelector('.fnr-menu');
  if(m){ const wb=m.querySelector('.tb-who b'), ws=m.querySelector('.tb-who small'); if(wb) wb.textContent=ME.name; if(ws) ws.textContent=ME.email;
    m.querySelectorAll('.tb-org').forEach(o=>o.remove());
    const ph=m.querySelector('.tb-ph'); if(ph) ph.insertAdjacentHTML('afterend',J.ctxs.map(orgRow).join('')+pendingRow());
    const ob=m.querySelector('[data-nvp="org"]');
    if(ob){ if(c.kind==='ws'){ ob.dataset.jr='new_org'; ob.innerHTML=`${ic('org',18)}Create organization${MODE==='free'&&!J.paidOK?'<span class="sp"></span><span class="jr-paid">Paid</span>':''}`; } else if(!admin(c)) ob.dataset.jr='orgset'; }
    const so=m.querySelector('.bad'); if(so) so.dataset.jr='signout';
  }
  let out=t.innerHTML; if(J.menu==='cx') out+=cxMenu(); return out;
}
if(typeof railHTML==='function'){ const _rh=railHTML; railHTML=function(){ const h=_rh.apply(this,arguments); if(J.scr!=='app'||!(NVv()&&NVv().on)) return h; try{ return jrRail(h); }catch(e){ console.error('JR rail',e); return h; } }; }
const shell=()=>{ try{ if(typeof renderShell==='function') renderShell(); }catch(e){ console.error(e); } };
const full=()=>{ try{ if(typeof render==='function') render(); else shell(); }catch(e){ console.error(e); shell(); } };
const codonaHome=()=>{ try{ const nv=NVv(); if(nv){ nv.cur='commerce'; nv.page=null; } S.tab='codona'; if(typeof ACT!=='undefined'&&ACT.home) ACT.home(); }catch(e){} };
const setMe=v=>{ try{ S.nav.me=v; }catch(e){} };
const meOpen=()=>{ try{ return !!S.nav.me; }catch(e){ return false; } };

/* ================= tours (Codona selectors) ================= */
const TOURS={
  ws:[{s:'#rail .jr-ctx',t:'This is your free workspace',d:'The icon at the top of the rail shows where you are. John’s workspace is free and only you can see it. Click it to switch.'},
      {s:'#jr .empty .btn.primary',t:'Create your first business system',d:'Connect GitHub, pick the repositories that run one part of your business, and Codona scans them into one Galaxy.',side:'bottom'},
      {s:'#rail .nvp-t.add',t:'Business systems sit on the rail',d:'Each business system gets its own tile here. The free workspace holds one.'},
      {s:'#rail .fnr.me',t:'You and your organizations',d:'Your profile lists every organization this email belongs to. Creating one is a paid feature.',side:'right-up'}],
  org:[{s:'#rail .jr-ctx',t:()=>`You’re in ${cur().name}`,d:()=>`You own ${cur().name} on the ${cur().plan} plan, so you’re its Super admin. Your free workspace is one click away here.`},
       {s:'#jr .empty .btn.primary',t:'Start with one business system',d:'Business systems in an organization can be shared with teams. You decide which team opens which one.',side:'bottom'},
       {s:'#rail .fnr.me',t:'Plan for owners, team for members',d:'In your profile you see the plan name for organizations you own or run, and your team name where you’re a member.',side:'right-up'}],
  inv:[{s:'#rail .jr-ctx',t:()=>`You’re in ${cur().name}`,d:()=>`${cur().invitedBy} added you to the ${cur().team} as ${cur().teamRole}. ${cur().name} pays for this; you don’t.`},
       {s:'#rail .nvp-t[data-nvp="open"]',t:'What your team can open',d:'The rail only shows business systems shared with your team. Members can’t add new ones, so there is no + here.'},
       {s:'#rail .fnr.me',t:'All your organizations',d:'Members see their team name instead of a plan. Your free workspace is always here too.',side:'right-up'}],
  bs:[{s:'#rail .nvp-t[data-nvp="open"]',t:()=>`${(ready(cur())||{}).name||'Your business system'} has its own tile`,d:'Open it from the rail any time. While a scan runs the tile shows a spinner.'},
      {s:['#fnav .fnv-hd','#cPanel .sys','#fnav'],t:'The business system card',d:'Name, repositories and last sync, with the menu of what Codona found under it.',side:'right'},
      {s:['#gxC','#cStage'],t:'The Galaxy',d:'Use cases sit on the ring, grouped by bounded context. Lines are calls between them.',side:'in'}]
};
/* ================= notes for the "Which team am I in" tab ================= */
function paintAnn(){
  document.querySelectorAll('#jr .ann').forEach(n=>n.remove());
  if(MODE!=='teams'||!J.annOn||J.scr!=='app') return;
  const host=$('#jr');
  const put=(el,html,left,up)=>{ if(!el) return; const r=el.getBoundingClientRect(); if(!r.width) return; const a=document.createElement('div'); a.className='ann'+(up?' up':''); a.innerHTML=html;
    a.style.left=(left!=null?left:r.right+14)+'px'; a.style.top=(up?r.top+r.height/2+22:r.top+r.height/2-20)+'px'; host.appendChild(a); };
  /* JR3: the two notes sit on neighbouring rows, so the first one opens upwards and they no longer overlap */
  const m=$('#rail .fnr-menu:not(.jr-cx)');
  if(m){ const L=m.getBoundingClientRect().right+14;
    put(m.querySelector('[data-v="syn"]'),'<b>Owner or admin → plan name</b>You own Syntroper’s Org, so the row says “Business plan”.',L,true);
    put(m.querySelector('[data-v="notion"]'),'<b>Member → team name</b>You were invited to Notion, so the row says your team: “Payments team”. Square says “Platform team”.',L);
  } else put($('#rail .jr-ctx'),'<b>Where am I?</b>The icon at the top is the organization you’re in. Hover it for your team; open the profile to see every organization.');
}

/* ================= review switch (pink, prototype only) ================= */
function paintRev(){
  const r=$('#jr #rev'); const c=J.scr==='app'?cur():null;
  const tk=c?(J.inBS&&ready(c)?(admin(c)?'bs':'inv'):c.kind==='ws'?'ws':admin(c)?'org':'inv'):null;
  r.innerHTML=`<span class="l">Prototype</span>
    ${MODE==='teams'?`<span class="sg"><button data-a="r_ann" aria-pressed="${!!J.annOn}">Notes</button></span>`:''}
    ${MODE==='inv'?`<button data-a="r_mail">Invite email</button>`:''}
    ${c&&admin(c)&&!c.bs.length?`<button data-a="r_skip">Skip to ready</button>`:''}
    ${tk?`<button data-a="r_tour" data-v="${tk}">Replay tour</button>`:''}
    <button data-a="r_reset">Start over</button>`;
}

/* ================= paint ================= */
function paint(){
  const scr=$('#jr #jrScr'), cv=$('#jr #jrCv'), mod=$('#jr #jrMod');
  scr.hidden=J.scr==='app';
  scr.innerHTML=J.scr==='mail'?mail():J.scr==='signed'?signed():J.scr==='setup'?setup():'';
  const sc=showCv(); cv.hidden=!sc; cv.innerHTML=sc?emptyCv():'';
  document.documentElement.classList.toggle('jr-cv',sc);
  mod.innerHTML=modal();
  const t=$('#jr #jrToast'); t.hidden=!J.toast; t.innerHTML=J.toast?`${ic('check')}${E(J.toast)}`:'';
  if(J.scr==='app') shell();
  paintRev(); paintTour(); paintAnn();
}
let tt; function toast(m){ J.toast=m; clearTimeout(tt); tt=setTimeout(()=>{J.toast='';paint();},2600); }

/* ---------- scan engine ---------- */
let timer;
function startScan(){
  const c=cur(), B=J.bs, b={id:'commerce',name:B.name.trim(),ini:ini(B.name),c:'#5b4fd6',repos:B.sel.size,state:'scan',q:0};
  B.id=b.id; B.ctx=c.id; B.step=0; B.pct=0; c.bs=[b];
  clearInterval(timer);
  timer=setInterval(()=>{ B.pct+=9; if(B.pct>=100){B.step++;B.pct=0;}
    if(B.step>=4){ clearInterval(timer); B.step=5; const ctx=J.ctxs.find(x=>x.id===B.ctx), bb=ctx&&ctx.bs.find(x=>x.id===B.id); if(bb) bb.state='ready';
      if(J.mod&&J.mod.k==='nbs3') J.mod={k:'nbs4'}; else toast(`${B.name} is ready. Open it from the rail.`); }
    if((J.mod&&J.mod.k==='nbs3')||J.scr==='app') paint(); },160);
}
const nameBS=()=>{ const b=ready(cur()); try{ const s=(window.SYS_LIST||[]).find(x=>x.id==='commerce'); if(s&&b) s.name=b.name; }catch(e){} };

/* ================= actions ================= */
const enterCtx=id=>{ J.tour=null; J.cur=id; const c=cur(); J.inBS=ready(c)?'commerce':null; J.menu=null; setMe(false); J.scr='app';
  if(J.inBS){ nameBS(); codonaHome(); }
  if(J.inBS&&!admin(c)) tour('inv'); else if(J.inBS) tour('bs'); else tour(c.kind==='ws'?'ws':'org');
  full(); };
const startSetup=from=>{ J.setup={step:0,from:from||J.scr,move:false}; J.plan=J.pending?PLANS.findIndex(p=>p[0]===J.pending):1; J.mod=null; J.menu=null; setMe(false); J.scr='setup'; };
const A={
  accept(){ J.scr='signed'; },
  other(){ toast('This signs you out and goes back to sign in.'); },
  cont_ws(){ enterCtx('ws'); },
  pick(v){ enterCtx(v); },
  new_org(){ J.menu=null; setMe(false); if(MODE==='free'&&!J.paidOK) J.mod={k:'paid',r:'org'}; else startSetup(); },
  setup(){ startSetup(); },
  upgrade(){ J.paidOK=true; startSetup(); },
  s_move(){ J.setup.move=!J.setup.move; },
  s_next(){ J.setup.step++; }, s_back(){ J.setup.step--; },
  s_plan(v){ J.plan=+v; },
  s_cancel(){ J.scr=J.setup.from==='app'?'app':'signed'; J.setup=null; },
  s_pay(){ const p=PLANS[J.plan][0].replace('Founding Live Context','Founding'), name=J.orgName.trim()||'Acme';
    const o={id:'acme',kind:'org',name,logo:'acme',role:'owner',plan:p,members:1,bs:[]};
    if(J.setup.move&&J.ctxs[0].bs.length) o.bs=J.ctxs[0].bs.splice(0,1);
    J.ctxs=J.ctxs.filter(c=>c.id!=='acme'); J.ctxs.splice(1,0,o); J.pending=null; J.setup=null;
    enterCtx('acme'); toast(`${name} is ready. You’re its Super admin.`); },
  cx(){ setMe(false); J.menu=J.menu==='cx'?null:'cx'; },
  ctx(v){ enterCtx(v); },
  nbs(){ J.menu=null; setMe(false); const c=cur(); if(c.kind==='ws'&&c.bs.length){ J.mod={k:'paid',r:'bs2'}; return; }
    if(c.bs.length){ toast('This prototype keeps one business system per organization.'); return; }
    J.bs={name:'Commerce platform',sel:new Set([0,1,2]),step:0,pct:0}; J.mod={k:'nbs1'}; J.tour=null; },
  g_install(){ J.mod={k:'nbs2'}; }, g_back(){ J.mod={k:'nbs1'}; },
  repo(v){ const s=J.bs.sel; s.has(+v)?s.delete(+v):s.add(+v); },
  g_import(){ J.mod={k:'nbs3'}; startScan(); },
  g_bg(){ J.mod=null; J.inBS=null; toast('Scanning in the background. Watch the tile on the rail.'); },
  g_cancel(){ clearInterval(timer); const c=J.ctxs.find(x=>x.id===J.bs.ctx); if(c) c.bs=[]; J.mod=null; J.bs=null; },
  reopen(){ J.mod={k:J.bs&&J.bs.step>4?'nbs4':'nbs3'}; },
  g_open(){ J.mod=null; J.inBS='commerce'; nameBS(); codonaHome(); full(); tour('bs'); },
  bs(){ J.inBS='commerce'; J.menu=null; nameBS(); },
  orgset(){ const c=cur(); J.menu=null; setMe(false); toast(`You’re a member of ${c.name}. Organization settings are for its admins.`); },
  close(){ J.mod=null; }, scrim(_,e){ if(e.target.classList.contains('scrim')) J.mod=null; },
  demo(){ toast('Opens the demo Galaxy (not in this prototype).'); }, soon(){ toast('Not part of this prototype.'); },
  signout(){ clearInterval(timer); setMe(false); const s=J.seen; J=fresh(); J.seen=s; J.scr='signed'; J.menu=null; },
  t_next(){ J.tour.i++; if(J.tour.i>=TOURS[J.tour.k].length) J.tour=null; }, t_prev(){ J.tour.i--; }, t_skip(){ J.tour=null; },
  r_reset(){ clearInterval(timer); setMe(false); J=fresh(); if(MODE==='inv') J.scr='mail'; if(MODE==='teams'){ J.annOn=true; J.menu=null; setMe(true); } },
  r_tour(v){ J.menu=null; setMe(false); tour(v,true); },
  r_mail(){ J.scr='mail'; J.menu=null; setMe(false); },
  r_ann(){ J.annOn=!J.annOn; },
  r_skip(){ const c=cur(); clearInterval(timer); const b=readyBS('Commerce platform','#5b4fd6',0); c.bs=[b]; J.bs={id:b.id,name:b.name,sel:new Set([0,1,2]),step:5}; J.mod=null; J.inBS='commerce'; nameBS(); codonaHome(); full(); tour('bs'); }
};

/* clicks: #jr uses data-a; on Codona's rail we tag elements with data-jr. Capture phase, so Codona never sees ours. */
window.addEventListener('click',e=>{
  const mine=e.target.closest('#jr [data-a]'), rail=e.target.closest('[data-jr]');
  const el=mine||rail;
  if(!el){
    if(J.menu==='cx'&&!e.target.closest('.jr-cx')){ J.menu=null; requestAnimationFrame(paint); }
    if(J.tour&&e.target.closest('#rail')){ J.tour=null; requestAnimationFrame(paint); }
    return; }
  if(el.hasAttribute('disabled')) return;
  const a=mine?el.dataset.a:el.dataset.jr; if(!A[a]) return;
  const pass=!!(rail&&el.dataset.jrPass);
  if(!pass){ e.preventDefault(); e.stopImmediatePropagation(); }
  if(J.tour&&!a.startsWith('t_')&&!a.startsWith('r_')) J.tour=null;
  if(a!=='cx'&&J.menu==='cx'&&!el.closest('.jr-cx')) J.menu=null;
  A[a](el.dataset.v,e);
  if(pass) requestAnimationFrame(paint); else paint();
},true);
document.addEventListener('input',e=>{
  const k=e.target.dataset.in; if(!k||!e.target.closest('#jr')) return;
  if(k==='orgName'){ J.orgName=e.target.value; const b=$('#jr [data-a="s_next"]'); if(b) b.toggleAttribute('disabled',!J.orgName.trim()); }
  if(k==='bsName'){ J.bs.name=e.target.value; const b=$('#jr [data-a="g_import"]'); if(b) b.toggleAttribute('disabled',!(J.bs.name.trim()&&J.bs.sel.size)); }
});
window.addEventListener('keydown',e=>{ if(e.key==='Escape'&&(J.tour||J.mod||J.menu)){ J.tour=null; J.mod=null; J.menu=null; paint(); } },true);
addEventListener('resize',()=>{ paintTour(); paintAnn(); });
/* Codona re-renders its rail on its own clicks (profile open/close); keep the notes in step */
document.addEventListener('click',()=>{ if(MODE==='teams') requestAnimationFrame(paintAnn); });

/* boot */
const host=document.createElement('div'); host.id='jr';
host.innerHTML='<div id="jrCv" hidden></div><div id="jrScr"></div><div id="jrMod"></div><div id="jrToast" class="toast" hidden></div><div id="rev"></div>';
document.body.appendChild(host);
if(MODE==='inv') J.scr='mail';
if(MODE==='teams'){ J.annOn=true; J.menu=null; setMe(true); nameBS(); codonaHome(); full(); }
paint();
setTimeout(paint,400);
})();

