/* FB206 · 17 Dec 2026 (Hamza): one plan component for the whole product.
   window.SyntroperPlans = {
     PLANS, GATES, plan(id), price(p,cycle),
     cards({key,cycle,current,selected,cta(p,ctx)->html|null,onPick(id,cycle),onCycle(cycle)}) -> html string
         the same four cards in onboarding ("Choose your plan") and in Billing › Plans. Clicks are delegated, so the html can be
         dropped into any innerHTML; re-rendering with the same key keeps the handlers.
     checkout({plan,cycle,email,org,onPaid,onCancel})  -> Stripe Checkout look-alike (hosted page, Syntroper branding)
     paywall({gate,onUpgrade(planId),onCompare,onClose}) -> the standard "this is a paid feature" modal
     meter(n,filled,cls) -> the gradient bar meter used in the modal hero and the sidebar card
   }
   Built into: Syntroper_Onboarding_Journey.html (build_onboarding.py) and the fb171 pages layer (build_v2.py).
   Icons are Untitled UI paths filled in by plans_build.py at the marker below (never hand-drawn). */
(function(){
'use strict';
if(window.SyntroperPlans) return;
const IC=/*@SPLICONS@*/{};
const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function I(k,n){ n=n||16; const P=IC[k]; if(!P) return ''; return '<svg class="spl-i'+(k==='loading-02'?' spl-spin':'')+'" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P.map(p=>'<path transform="translate('+p[0]+' '+p[1]+')" d="'+p[2]+'"/>').join('')+'</svg>'; }

/* ---------- plans: the single source (Billing › Plans used to keep its own copy) ---------- */
const PLANS=[
  {id:'free',name:'Free',sub:'Context snapshot',mo:0,yr:0,note:'Prove first value',
    feat:['Up to 5 members','2 workloads, up to 3 environments each','1 AWS account snapshot (no Azure)','50 agent calls / month']},
  {id:'live',name:'Founding Live Context',sub:'For small teams',mo:249,yr:2390,note:'Most teams start here',pop:1,
    feat:['Up to 20 seats','Unlimited workloads (fair use)','AWS + Azure, up to 3 accounts','Scheduled refresh','25,000 AI credits / month']},
  {id:'msp',name:'MSP Pilot',sub:'For partners',mo:2500,yr:24000,note:'Workflow proof + case study',
    feat:['2–5 AWS or Azure accounts per client','Pilot calibration','100,000 AI credits / month','Named pilot team','Priority support']},
  {id:'ent',name:'Enterprise',sub:'For large organizations',mo:-1,yr:-1,note:'Security review + SSO',
    feat:['Unlimited accounts','SSO + SCIM','Custom AI credit pools','Dedicated success manager','99.9% uptime SLA']}];
const plan=id=>PLANS.find(p=>p.id===id)||PLANS[1];
const money=n=>'$'+n.toLocaleString('en-US');
const money2=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function price(p,cycle){ if(p.mo<0) return 'Custom'; if(p.mo===0) return '$0'; return money(cycle==='yr'?Math.round(p.yr/12):p.mo); }

/* ---------- what the Free plan stops at ---------- */
const GATES={
  members:{icon:'users-plus',title:'Invite more than 5 members',lim:5,unit:'members',plan:'live',
    body:'The Free plan includes 5 members, you included. Upgrade to invite up to 20 people and add seats whenever you need them.'},
  workloads:{icon:'layers-three-01',title:'Create more than 2 workloads',lim:2,unit:'workloads',plan:'live',
    body:'The Free plan includes 2 workloads. Upgrade for unlimited workloads across every environment.'},
  azure:{icon:'cloud-01',title:'Connect Microsoft Azure',plan:'live',
    body:'The Free plan reads one AWS account. Upgrade to map Azure subscriptions next to AWS in the same Galaxy.'}};

/* ---------- the gradient (Hamza's reference: grey → indigo → violet → rose → orange) ---------- */
const STOPS=[[0x3A,0x2F,0x72],[0x4A,0x2F,0xC0],[0x64,0x30,0xE8],[0x7B,0x3F,0xD6],[0xA0,0x4C,0x9C],[0xC6,0x5C,0x74],[0xE3,0x6F,0x55],[0xF5,0x85,0x3A]];
function at(t){ t=Math.max(0,Math.min(1,t)); const s=t*(STOPS.length-1), i=Math.min(STOPS.length-2,Math.floor(s)), f=s-i, a=STOPS[i], b=STOPS[i+1];
  return '#'+a.map((v,j)=>Math.round(v+(b[j]-v)*f).toString(16).padStart(2,'0')).join(''); }
/* n bars stacked top → bottom; the bottom `filled` bars carry the gradient, the rest are empty grey */
function meter(n,filled,cls){ let h='';
  for(let i=0;i<n;i++){ const on=i>=n-filled; h+='<span class="spl-mb"'+(on?' style="background:'+at(i/(n-1))+'"':'')+'></span>'; }
  return '<span class="spl-meter '+(cls||'')+'" aria-hidden="true">'+h+'</span>'; }

/* ---------- CSS (one copy, self-installed; dark first, light via html.light / body.light) ---------- */
const CSS=`
.spl,.spl-ov,.spl-co{--s-card:#1C1D21;--s-card2:#24262A;--s-panel:#131417;--s-t1:#FFFFFF;--s-t2:#B4B6BC;--s-t3:#92959D;--s-bd:rgba(255,255,255,.07);--s-bd2:#34373E;
  --s-pri:#FFFFFF;--s-on:#000000;--s-prih:#E4E4E7;--s-empty:#26272B;--s-ok:#B3EFBD;--s-okbg:rgba(52,199,89,.16);
  --s-pc:#131417;--s-pcbd:#24262A;--s-grad:linear-gradient(160deg,#4A2FC0 0%,#6430E8 30%,#A04C9C 62%,#E36F55 86%,#F5853A 100%);font-family:Inter,system-ui,sans-serif}
:is(html.light,body.light) :is(.spl,.spl-ov),.spl.light,.spl-ov.light{--s-card:#F5F5F5;--s-card2:#ECEDF1;--s-panel:#FFFFFF;--s-t1:#141414;--s-t2:#3A3D46;--s-t3:#60636B;--s-bd:rgba(0,0,0,.07);--s-bd2:#C1BDDA;
  --s-pc:#FFFFFF;--s-pcbd:#E4E7F0;--s-pri:#000000;--s-on:#FFFFFF;--s-prih:#1C1C1C;--s-empty:#E4E7F0;--s-ok:#00400B;--s-okbg:rgba(52,199,89,.16)}
.spl-i{flex:none;display:block}
@keyframes splspin{to{transform:rotate(360deg)}}.spl-spin{animation:splspin .9s linear infinite}
.spl-num{font-family:Inter,system-ui,sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums}   /* FB219: Inter everywhere */
.spl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border-radius:9999px;border:0;cursor:pointer;
  font:600 12px/18px Inter,system-ui,sans-serif;white-space:nowrap;transition:background-color .12s,color .12s,box-shadow .12s}
.spl-btn.lg{height:38px;padding:0 16px}
.spl-btn.pri{background:var(--s-pri);color:var(--s-on)}.spl-btn.pri:hover{background:var(--s-prih)}
.spl-btn.sec{background:transparent;color:var(--s-t1);box-shadow:inset 0 0 0 1px var(--s-bd2)}.spl-btn.sec:hover{background:var(--s-card2)}
.spl-btn.gh{background:transparent;color:var(--s-t2)}.spl-btn.gh:hover{color:var(--s-t1);background:var(--s-card2)}
.spl-btn.blk{width:100%}
.spl-btn[disabled]{cursor:default;opacity:1;background:transparent;color:var(--s-t3);box-shadow:inset 0 0 0 1px var(--s-bd)}
.spl-btn:focus-visible{outline:2px solid #8673F2;outline-offset:2px}

/* plan cards */
.spl-cyc{display:flex;justify-content:center;margin:0 0 24px}
.spl-seg{display:inline-flex;padding:2px;gap:2px;border-radius:9999px;background:var(--s-card2)}
.spl-seg button{height:28px;padding:0 14px;border:0;border-radius:9999px;background:transparent;color:var(--s-t2);font:500 12px/18px Inter,system-ui,sans-serif;cursor:pointer}
.spl-seg button.on{background:#34373E;color:var(--s-t1)}
.spl-seg button{display:inline-flex;align-items:center;gap:6px}
.spl-seg button.yr{padding-right:4px}
.spl-save{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:9999px;background:var(--s-okbg);color:var(--s-ok);font:500 12px/18px Inter,system-ui,sans-serif}
:is(html.light,body.light) .spl-seg button.on{background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.08)}
/* FB230 (18 Dec, Hamza): one fill that slides between Monthly and Yearly instead of jumping */
.spl-seg{position:relative}.spl-seg button{position:relative;z-index:1}
.spl-seg .spl-ind{position:absolute;left:0;top:2px;bottom:2px;width:0;border-radius:9999px;background:#34373E;opacity:0;pointer-events:none;transition:transform .28s cubic-bezier(.2,.8,.2,1),width .28s cubic-bezier(.2,.8,.2,1)}
:is(html.light,body.light) .spl-seg .spl-ind{background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.spl-seg.ind-on .spl-ind{opacity:1}.spl-seg.ind-on button.on{background:transparent!important;box-shadow:none!important}
@media (prefers-reduced-motion:reduce){.spl-seg .spl-ind{transition:none}}
.spl-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:12px;row-gap:12px}
@media (max-width:1100px){.spl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.spl-pc{position:relative;display:grid;grid-row:span 6;grid-template-rows:subgrid;align-content:start;gap:14px;padding:24px 20px 20px;border-radius:16px;background:var(--s-pc);color:var(--s-t2);text-align:left;
  box-shadow:inset 0 0 0 1px var(--s-pcbd);transition:box-shadow .15s}
.spl-pc.cur,.spl-pc.sel{box-shadow:inset 0 0 0 1.5px var(--s-t1)}
/* FB206b (Hamza): the suggested plan and the sidebar upgrade card share one moving gradient stroke + soft violet glow */
@property --spl-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes splRun{to{--spl-a:360deg}}
.spl-glow{position:relative;box-shadow:none!important}   /* FB213: no shadow on the Founding plan card or the upgrade card */
.spl-glow::before{content:"";position:absolute;inset:0;z-index:0;border-radius:inherit;padding:1px;pointer-events:none;
  background:conic-gradient(from var(--spl-a),#4345CC 0deg,#4345CC 150deg,#8673F2 200deg,#E7D1FA 245deg,#C58BE6 280deg,#624ED5 320deg,#4345CC 360deg);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);
  animation:splRun 6s linear infinite}
.spl-glow>*{position:relative;z-index:1}
@media (prefers-reduced-motion:reduce){.spl-glow::before{animation:none}}
:is(html.light,body.light) .spl-glow{box-shadow:none!important}
.spl-pt{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:6px 8px;min-height:20px}
.spl-pt b{flex:0 1 auto}
.spl-pt .spl-chip{margin-top:0}
.spl-pt b{color:var(--s-t1);font:600 14px/20px Inter,system-ui,sans-serif}
.spl-sub{margin:-12px 0 0;align-self:start;color:var(--s-t3);font-size:12px;line-height:18px}   /* FB219: 2px under the plan name */
.spl-pp{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:6px;padding:4px 0 6px}
.spl-pp b{font:500 28px/36px Inter,system-ui,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--s-t1)}
.spl-pp b.tx{font-family:Inter,system-ui,sans-serif;font-weight:500;letter-spacing:-.02em}
.spl-pp small{color:var(--s-t3);font-size:12px;line-height:18px;font-weight:400}
.spl-pc ul{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:20px}
.spl-pc li{display:flex;gap:8px}.spl-pc li .spl-i{color:var(--s-t1);margin-top:2px}
.spl-chip{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:9999px;background:var(--s-card2);color:var(--s-t2);font:500 12px/18px Inter,system-ui,sans-serif;white-space:nowrap}
.spl-chip.ok{background:var(--s-okbg);color:var(--s-ok)}
.spl-chip .spl-meter{margin-right:2px}
.spl-note{align-self:end;padding-top:4px;color:var(--s-t3);font-size:12px;line-height:18px}

/* gradient meter */
.spl-meter{display:inline-flex!important;flex-direction:column;justify-content:center;gap:2px;width:12px;height:auto;flex:none;margin:0;padding:0}
.spl-meter .spl-mb{display:block!important;width:100%;height:2px;margin:0;padding:0;border-radius:2px;background:var(--s-empty,#26272B);box-shadow:none}
.spl-meter.md{width:16px}
.spl-meter.xl{width:112px;gap:3px}.spl-meter.xl .spl-mb{height:6px;border-radius:9999px}
.spl-tile{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:var(--s-grad);color:#fff;box-shadow:0 8px 24px rgba(100,48,232,.32)}

/* paid-feature modal */
.spl-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(0,0,0,.64);opacity:0;transition:opacity .18s}
:is(html.light,body.light) .spl-ov{background:rgba(6,11,21,.4)}
.spl-ov.in{opacity:1}
.spl-dlg:focus{outline:0}
.spl-dlg{position:relative;width:440px;max-width:100%;max-height:calc(100vh - 48px);overflow:auto;border-radius:20px;background:var(--s-panel);color:var(--s-t2);
  box-shadow:0 0 0 1px var(--s-bd),0 24px 64px rgba(0,0,0,.5);transform:translateY(8px) scale(.98);transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.spl-ov.in .spl-dlg{transform:none}
.spl-hero{position:relative;display:flex;align-items:center;justify-content:center;gap:24px;height:168px;overflow:hidden;background:#0B0B0D;border-radius:20px 20px 0 0}
:is(html.light,body.light) .spl-hero{background:#F5F5F5}
.spl-hero::before{content:"";position:absolute;inset:auto -20% -60% -20%;height:120%;background:radial-gradient(closest-side,rgba(100,48,232,.30),rgba(227,111,85,.12) 60%,transparent);pointer-events:none}
.spl-hero>*{position:relative}
/* FB219: blank hero, a quiet two-tone wash only */
.spl-hero{height:144px;background:radial-gradient(120% 90% at 20% 0%,rgba(74,47,192,.22),transparent 60%),radial-gradient(90% 80% at 100% 100%,rgba(227,111,85,.14),transparent 65%),#0B0B0D}
:is(html.light,body.light) .spl-hero{background:radial-gradient(120% 90% at 20% 0%,rgba(98,78,213,.14),transparent 60%),radial-gradient(90% 80% at 100% 100%,rgba(245,133,58,.10),transparent 65%),#F5F5F5}
.spl-hero::before{opacity:.6}
/* FB219: "Paid feature" pill with the upgrade card's moving gradient stroke + filled bolt */
.spl-bd .k.spl-pf{display:inline-flex;height:24px;padding:0 10px;margin-bottom:12px;border-radius:9999px;background:var(--s-card);color:var(--s-t1);font:500 12px/18px Inter,system-ui,sans-serif}
.spl-bd .k.spl-pf>span{display:inline-flex;align-items:center;gap:6px}
.spl-bd .k.spl-pf svg{color:#C58BE6}
.spl-hero .lim b{display:block;color:var(--s-t1);font:600 32px/40px Inter,system-ui,sans-serif;letter-spacing:-.02em}
.spl-hero .lim small{display:block;color:var(--s-t3);font-size:12px;line-height:18px}
.spl-x{position:absolute;top:12px;right:12px;z-index:2;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:9999px;background:rgba(255,255,255,.06);color:var(--s-t2);cursor:pointer}
.spl-x:hover{background:rgba(255,255,255,.12);color:var(--s-t1)}
:is(html.light,body.light) .spl-x{background:rgba(0,0,0,.05)}
.spl-bd{padding:20px 24px 24px}
.spl-bd .k{display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;color:var(--s-t2);font:500 12px/18px Inter,system-ui,sans-serif}
.spl-bd h2{margin:0;color:var(--s-t1);font:600 18px/26px Inter,system-ui,sans-serif}
.spl-bd p{margin:6px 0 0;font-size:14px;line-height:22px}
.spl-up{margin-top:16px;padding:14px 16px;border-radius:16px;background:var(--s-card)}
.spl-up .h{display:flex;align-items:baseline;gap:8px}
.spl-up .h b{color:var(--s-t1);font:600 14px/20px Inter,system-ui,sans-serif}
.spl-up .h .sp{flex:1}
.spl-up .h .spl-num{color:var(--s-t1);font-size:14px;font-weight:600}
.spl-up .h small{color:var(--s-t3);font-size:12px}
.spl-up ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px;font-size:13px;line-height:20px}
.spl-up li{display:flex;gap:8px}.spl-up li .spl-i{color:var(--s-t1);margin-top:2px}
.spl-acts{display:flex;align-items:center;gap:8px;margin-top:20px}
.spl-acts .grow{flex:1}
.spl-link{border:0;background:none;padding:0;color:var(--s-t2);font:500 14px/20px Inter,system-ui,sans-serif;cursor:pointer}
.spl-link:hover{color:var(--s-t1);text-decoration:underline;text-underline-offset:3px}

/* Stripe Checkout look-alike: dark Syntroper brand side, Stripe's white payment side */
.spl-co{position:fixed;inset:0;z-index:2147483100;display:grid;grid-template-columns:1fr 1fr;background:#fff;opacity:0;transition:opacity .25s;overflow:auto}
.spl-co.in{opacity:1}
.spl-co .url{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:3;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border-radius:9999px;background:#1C1D21;box-shadow:0 0 0 1px #34373E;color:#B4B6BC;font:500 12px/18px Inter,system-ui,sans-serif}
.spl-co .url b{color:#fff;font-weight:500}
.co-l{display:flex;justify-content:flex-end;padding:72px 64px 40px;background:#0B0B0D;color:#B4B6BC}
.co-r{display:flex;justify-content:flex-start;padding:72px 64px 40px;background:#FFFFFF;color:#3A3D46;box-shadow:-1px 0 0 rgba(0,0,0,.06)}
.co-in{width:100%;max-width:400px;display:flex;flex-direction:column}
.co-brand{display:flex;align-items:center;gap:10px;margin-bottom:40px}
.co-back{display:inline-grid;place-items:center;width:28px;height:28px;border:0;border-radius:9999px;background:transparent;color:#B4B6BC;cursor:pointer}
.co-back:hover{background:#1C1D21;color:#fff}
.co-brand svg.logo{width:22px;height:25px}
.co-brand b{color:#fff;font:600 14px/20px Inter,system-ui,sans-serif}
.co-brand .tst{margin-left:4px;height:20px;padding:0 8px;border-radius:6px;background:#1C1D21;color:#92959D;font:500 12px/20px Inter,system-ui,sans-serif}
.co-l .what{font-size:16px;line-height:24px;color:#B4B6BC}
.co-l .amt{display:flex;align-items:baseline;gap:8px;margin:6px 0 32px}
.co-l .amt b{color:#fff;font:600 36px/44px Inter,system-ui,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.co-l .amt small{font-size:14px;line-height:20px;color:#92959D}
.co-li{display:flex;gap:12px;padding:16px 0;box-shadow:0 1px 0 #24262A}
.co-li .ic{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:var(--s-grad);color:#fff;flex:none}
.co-li .tx{flex:1;min-width:0}
.co-li .tx b{display:block;color:#fff;font:500 14px/20px Inter,system-ui,sans-serif}
.co-li .tx small{display:block;color:#92959D;font-size:12px;line-height:18px}
.co-li .v{color:#fff;font:500 14px/20px Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.co-row{display:flex;justify-content:space-between;padding:12px 0;font-size:14px;line-height:20px;box-shadow:0 1px 0 #24262A}
.co-row .spl-num{color:#fff}
.co-row.tot{box-shadow:none;color:#fff;font-weight:600}
.co-promo{align-self:flex-start;margin:4px 0 4px;height:28px;padding:0 10px;border:0;border-radius:6px;background:#1C1D21;color:#B4B6BC;font:500 12px/18px Inter,system-ui,sans-serif;cursor:pointer}
.co-foot{display:flex;align-items:center;gap:12px;margin-top:auto;padding-top:48px;color:#60636B;font-size:12px;line-height:18px}
.co-foot b{color:#92959D;font-weight:600}
.co-foot span+span{padding-left:12px;box-shadow:-1px 0 0 #34373E}
.co-r h3{margin:0 0 20px;color:#141414;font:600 18px/26px Inter,system-ui,sans-serif}
.co-wallet{display:flex;align-items:center;justify-content:center;gap:6px;height:44px;border-radius:8px;background:#000;color:#fff;font:600 15px/20px Inter,system-ui,sans-serif;border:0;cursor:pointer}
.co-or{display:flex;align-items:center;gap:12px;margin:20px 0;color:#60636B;font-size:13px}
.co-or::before,.co-or::after{content:"";flex:1;height:1px;background:#E4E7F0}
.co-f{display:block;margin:0 0 16px;color:#3A3D46;font:500 13px/20px Inter,system-ui,sans-serif}
.co-box{margin-top:4px;border-radius:8px;box-shadow:0 0 0 1px #E4E7F0,0 1px 2px rgba(0,0,0,.04);background:#fff;overflow:hidden}
.co-box .r{display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;color:#141414;font:400 15px/20px Inter,system-ui,sans-serif}
.co-box .r+.r,.co-box .g .r+.r{box-shadow:0 -1px 0 #E4E7F0}
.co-box .g{display:grid;grid-template-columns:1fr 1fr;box-shadow:0 -1px 0 #E4E7F0}
.co-box .g .r+.r{box-shadow:-1px 0 0 #E4E7F0}
.co-box .r .ph{color:#141414}.co-box .r .mu{color:#92959D}
.co-box .r .sp{flex:1}
.co-cards{display:flex;gap:4px}.co-cards i{display:block;width:26px;height:17px;border-radius:3px;background:#F5F5F5;box-shadow:inset 0 0 0 1px #E4E7F0;font:700 8px/17px Inter,system-ui,sans-serif;font-style:normal;text-align:center;color:#1A1F71}
.co-cards i.mc{color:#EB001B}.co-cards i.ax{color:#2E77BC}
.co-pay{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;margin-top:8px;border:0;border-radius:8px;background:#141414;color:#fff;font:600 15px/20px Inter,system-ui,sans-serif;cursor:pointer;transition:background-color .15s}
.co-pay:hover{background:#2B2D33}
.co-pay.ok{background:#1F8A3A}
.co-legal{margin:16px 0 0;color:#60636B;font-size:12px;line-height:18px;text-align:center}
.co-done{position:fixed;inset:0;z-index:4;display:grid;place-items:center;background:#000;color:#B4B6BC;opacity:0;pointer-events:none;transition:opacity .3s;text-align:center;font:400 14px/22px Inter,system-ui,sans-serif}
.co-done.on{opacity:1;pointer-events:auto}
.co-done b{display:block;margin-top:16px;color:#fff;font:600 18px/26px Inter,system-ui,sans-serif}
.co-done .spl-tile{margin:auto}
/* FB227 (18 Dec, Hamza): payment success = the green round check used for done steps and success chips (bg/success-subtle + text/success), no gradient tile */
.co-ok{display:grid;place-items:center;width:48px;height:48px;margin:auto;border-radius:9999px;background:rgba(52,199,89,.16);color:#B3EFBD;animation:coOk .42s cubic-bezier(.34,1.56,.64,1) both}
@keyframes coOk{from{opacity:0;transform:scale(.6)}}
@media (prefers-reduced-motion:reduce){.co-ok{animation:none}}
@media (max-width:900px){.spl-co{grid-template-columns:1fr}.co-l,.co-r{justify-content:center;padding:56px 24px 32px}}
`;
function css(){ if(document.getElementById('spl-css')) return; const s=document.createElement('style'); s.id='spl-css'; s.textContent=CSS; (document.head||document.documentElement).appendChild(s); }
if(document.head) css(); else document.addEventListener('DOMContentLoaded',css);

/* ---------- plan cards ---------- */
const REG={};
function cards(o){ css(); o=o||{}; const key=o.key||'main'; REG[key]=o; const cy=o.cycle||'mo', yr=cy==='yr';
  const seg='<div class="spl-cyc"><span class="spl-seg" role="radiogroup" aria-label="Billing period" data-k="'+X(key)+'"><i class="spl-ind" aria-hidden="true"></i>'+[['mo','Monthly'],['yr','Yearly<span class="spl-save">Save 20%</span>']].map(c=>
    '<button type="button" role="radio" aria-checked="'+(cy===c[0])+'" class="'+c[0]+(cy===c[0]?' on':'')+'" data-spl="cyc" data-v="'+c[0]+'">'+c[1]+'</button>').join('')+'</span></div>';
  const grid='<div class="spl-grid">'+PLANS.map(p=>{ const cur=o.current===p.id, sel=!cur&&o.selected===p.id;
    const per=p.mo>0?'/ month'+(yr?', billed yearly':''):p.mo===0?'Free forever':'Talk to us';
    /* with a current plan (Billing): Upgrade / Downgrade / Contact sales; without one (onboarding): Continue with Free / Choose plan */
    const ord=PLANS.map(x=>x.id), ci=ord.indexOf(o.current), pi=ord.indexOf(p.id), up=ci>=0&&pi>ci&&p.id!=='ent';
    const lbl=p.id==='ent'?'Contact sales':ci>=0?(pi<ci?'Downgrade':I('zap',16)+'Upgrade'):p.id==='free'?'Continue with Free':I('zap',16)+'Choose plan';
    const pri=!!p.pop&&(ci<0||up);   /* FB206b: only the suggested plan's button is white; every other card has a secondary button */
    const def=cur?'<button type="button" class="spl-btn blk" disabled>'+I('check',16)+'Current plan</button>'
      :'<button type="button" class="spl-btn blk '+(pri?'pri':'sec')+'" data-spl="pick" data-id="'+p.id+'">'+lbl+'</button>';
    const cta=(o.cta&&o.cta(p,{cur,sel,yr}))||def;
    const badge=cur?'<span class="spl-chip ok">'+I('check',12)+'Current</span>':'';   /* FB219: no Popular pill */
    return '<section class="spl-pc'+(p.pop?' spl-glow':cur?' cur':sel?' sel':'')+'" data-plan="'+p.id+'"><div class="spl-pt"><b>'+X(p.name)+'</b>'+badge+'</div><p class="spl-sub">'+X(p.sub)+'</p>'+
      '<div class="spl-pp"><b'+(p.mo<0?' class="tx"':'')+'>'+price(p,cy)+'</b><small>'+per+'</small></div>'+cta+
      '<ul>'+p.feat.map(f=>'<li>'+I('check',16)+X(f)+'</li>').join('')+'</ul><div class="spl-note">'+X(p.note)+'</div></section>'; }).join('')+'</div>';
  return '<div class="spl" data-spl-key="'+X(key)+'">'+(o.noCycle?'':seg)+grid+'</div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-spl]'); if(!b) return; const box=b.closest('.spl'); if(!box) return;
  const o=REG[box.dataset.splKey]; if(!o) return; e.preventDefault(); e.stopPropagation();
  if(b.dataset.spl==='cyc'){ const sg=b.closest('.spl-seg'), ind=sg&&sg.querySelector('.spl-ind'); if(ind&&sg.classList.contains('ind-on')) SEGFROM[box.dataset.splKey]={x:ind.offsetLeft+(new DOMMatrix(getComputedStyle(ind).transform).m41),w:ind.offsetWidth};
    o.cycle=b.dataset.v; if(o.onCycle) o.onCycle(o.cycle); const fresh=document.querySelector('.spl[data-spl-key="'+box.dataset.splKey+'"]'); if(fresh&&fresh.isConnected&&!o.noRedraw){ const t=document.createElement('div'); t.innerHTML=cards(o); fresh.replaceWith(t.firstChild); } return; }
  if(b.dataset.spl==='pick'&&o.onPick) o.onPick(b.dataset.id,o.cycle||'mo'); },true);

/* FB230: place the sliding fill on every Monthly/Yearly control that appears; after a click it starts where the old one was */
const SEGFROM={};
function placeSeg(sg,tries){ const ind=sg.querySelector('.spl-ind'), on=sg.querySelector('button.on'); if(!ind||!on) return;
  if(!on.offsetWidth){ if((tries||0)<30) requestAnimationFrame(()=>placeSeg(sg,(tries||0)+1)); return; }
  const k=sg.dataset.k, f=SEGFROM[k]; delete SEGFROM[k];
  if(f){ ind.style.transition='none'; ind.style.transform='translateX('+f.x+'px)'; ind.style.width=f.w+'px'; void ind.offsetWidth; ind.style.transition=''; }
  ind.style.transform='translateX('+on.offsetLeft+'px)'; ind.style.width=on.offsetWidth+'px'; sg.classList.add('ind-on'); }
function sweepSegs(){ document.querySelectorAll('.spl-seg:not([data-placed])').forEach(sg=>{ sg.dataset.placed='1'; placeSeg(sg); }); }
if(window.MutationObserver){ const go=()=>{ new MutationObserver(sweepSegs).observe(document.documentElement,{childList:true,subtree:true}); sweepSegs(); };
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go(); }
addEventListener('resize',()=>document.querySelectorAll('.spl-seg.ind-on').forEach(sg=>{ const ind=sg.querySelector('.spl-ind'), on=sg.querySelector('button.on'); if(ind&&on){ ind.style.transition='none'; ind.style.transform='translateX('+on.offsetLeft+'px)'; ind.style.width=on.offsetWidth+'px'; void ind.offsetWidth; ind.style.transition=''; } }));

/* ---------- Syntroper logo (brand hexagon) ---------- */
const LOGO='<svg class="logo" viewBox="0 0 112 128" aria-hidden="true"><path d="M108.98 29.6C110.91 30.71 112.09 32.77 112.09 34.99V92.52C112.09 94.74 110.91 96.8 108.98 97.91L59.16 126.68C57.23 127.79 54.86 127.79 52.94 126.68L3.11 97.91C1.19 96.8 0 94.74 0 92.52V34.99C0 32.77 1.19 30.71 3.11 29.6L52.94 .83C54.86 -.28 57.23 -.28 59.16 .83Z" fill="#624ED5"/></svg>';

/* ---------- Stripe Checkout (hosted page with Syntroper branding) ---------- */
let co=null;
function checkout(o){ css(); o=o||{}; const p=plan(o.plan), cy=o.cycle||'mo', yr=cy==='yr'; if(co) co.remove();
  const due=yr?p.yr:p.mo, per=yr?'per year':'per month';
  co=document.createElement('div'); co.className='spl-co'; co.setAttribute('role','dialog'); co.setAttribute('aria-modal','true'); co.setAttribute('aria-label','Checkout');
  co.innerHTML='<div class="url">'+I('lock-01',12)+'<b>checkout.stripe.com</b>/c/pay/cs_live_a1Syn…</div>'+
    '<div class="co-l"><div class="co-in">'+
      '<div class="co-brand"><button type="button" class="co-back" data-co="back" aria-label="Back to Syntroper">'+I('arrow-left',16)+'</button>'+LOGO+'<b>Syntroper</b></div>'+
      '<div class="what">Subscribe to '+X(p.name)+'</div>'+
      '<div class="amt"><b>'+money2(due)+'</b><small>'+per+'</small></div>'+
      '<div class="co-li"><span class="ic">'+I('zap',18)+'</span><span class="tx"><b>'+X(p.name)+'</b><small>'+(yr?'Billed yearly · save 20%':'Billed monthly')+' · '+X(o.org||'Your organization')+'</small></span><span class="v">'+money2(due)+'</span></div>'+
      '<div class="co-row"><span>Subtotal</span><span class="spl-num">'+money2(due)+'</span></div>'+
      '<button type="button" class="co-promo" data-co="promo">Add promotion code</button>'+
      '<div class="co-row"><span>Tax</span><span class="spl-num">$0.00</span></div>'+
      '<div class="co-row tot"><span>Total due today</span><span class="spl-num">'+money2(due)+'</span></div>'+
      '<div class="co-foot"><span>Powered by <b>stripe</b></span><span>Terms</span><span>Privacy</span></div>'+
    '</div></div>'+
    '<div class="co-r"><div class="co-in"><h3>Pay with card</h3>'+
      '<label class="co-f">Email<div class="co-box"><div class="r"><span class="ph">'+X(o.email||'hamza@syntroper.com')+'</span></div></div></label>'+
      '<label class="co-f">Card information<div class="co-box"><div class="r"><span class="ph">4242 4242 4242 4242</span><span class="sp"></span><span class="co-cards"><i>VISA</i><i class="mc">MC</i><i class="ax">AMEX</i></span></div>'+
        '<div class="g"><div class="r"><span class="ph">12 / 28</span></div><div class="r"><span class="ph">123</span><span class="sp"></span>'+I('credit-card-02',16)+'</div></div></div></label>'+
      '<label class="co-f">Cardholder name<div class="co-box"><div class="r"><span class="ph">'+X(o.name||'Hamza Mamba')+'</span></div></div></label>'+
      '<label class="co-f">Country or region<div class="co-box"><div class="r"><span class="ph">United States</span><span class="sp"></span><span class="mu">'+I('chevron-down',16)+'</span></div><div class="r"><span class="ph">94612</span></div></div></label>'+
      '<button type="button" class="co-pay" data-co="pay">Subscribe</button>'+
      '<p class="co-legal">By confirming your subscription, you allow Syntroper to charge you for future payments in accordance with their terms. You can always cancel your subscription.</p>'+
    '</div></div>'+
    '<div class="co-done" aria-live="assertive"><div><span class="co-ok">'+I('check',24)+'</span><b>Payment successful</b>Returning to Syntroper…</div></div>';
  document.body.appendChild(co); requestAnimationFrame(()=>co&&co.classList.add('in'));
  const me=co, shut=fn=>{ me.classList.remove('in'); setTimeout(()=>{ me.remove(); if(co===me) co=null; if(fn) fn(); },250); };
  me.addEventListener('click',e=>{ const b=e.target.closest('[data-co]'); if(!b) return; const a=b.dataset.co;
    if(a==='back') return shut(o.onCancel);
    if(a==='promo'){ b.textContent='No promotion codes in this prototype'; return; }
    if(a==='pay'&&!b.disabled){ b.disabled=true; b.innerHTML=I('loading-02',18)+'Processing…';
      setTimeout(()=>{ b.classList.add('ok'); b.innerHTML=I('check',18)+'Paid'; },1200);
      setTimeout(()=>{ me.querySelector('.co-done').classList.add('on'); },1700);
      setTimeout(()=>shut(()=>o.onPaid&&o.onPaid({plan:p.id,cycle:cy})),3000); } });
  const k=e=>{ if(e.key==='Escape'&&co===me){ document.removeEventListener('keydown',k,true); e.stopPropagation(); shut(o.onCancel); } }; document.addEventListener('keydown',k,true);
  return me; }

/* ---------- the standard paid-feature modal ---------- */
const BOLT='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6.50042 1L2.04715 6.34393C1.87274 6.55321 1.78554 6.65785 1.78421 6.74623C1.78305 6.82306 1.81728 6.89615 1.87705 6.94445C1.94579 7 2.08201 7 2.35444 7H6.00042L5.50042 11L9.95369 5.65607C10.1281 5.44679 10.2153 5.34215 10.2166 5.25377C10.2178 5.17694 10.1836 5.10385 10.1238 5.05555C10.055 5 9.91883 5 9.6464 5H6.00042L6.50042 1Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let pw=null;
function paywall(o){ css(); o=o||{}; const g=GATES[o.gate]||GATES.members, up=plan(o.plan||g.plan); if(pw) pw.remove();
  const hero='';   /* FB219 (Hamza): no "2 of 2" meter or lock tile, the hero is a blank gradient */
  pw=document.createElement('div'); pw.className='spl-ov'; pw.setAttribute('role','dialog'); pw.setAttribute('aria-modal','true'); pw.setAttribute('aria-labelledby','splT');
  pw.innerHTML='<div class="spl-dlg"><button type="button" class="spl-x" data-pw="close" aria-label="Close">'+I('x-close',16)+'</button>'+
    '<div class="spl-hero">'+hero+'</div><div class="spl-bd">'+
    '<div class="k spl-pf spl-glow"><span>'+BOLT+'Paid feature</span></div><h2 id="splT">'+X(o.title||g.title)+'</h2><p>'+X(o.body||g.body)+'</p>'+
    '<div class="spl-up"><div class="h"><b>'+X(up.name)+'</b><span class="sp"></span><span class="spl-num">'+price(up,'mo')+'</span><small>/ month</small></div>'+
      '<ul>'+up.feat.slice(0,3).map(f=>'<li>'+I('check',16)+X(f)+'</li>').join('')+'</ul></div>'+
    '<div class="spl-acts"><button type="button" class="spl-link" data-pw="compare">Compare all plans</button><span class="grow"></span>'+
      '<button type="button" class="spl-btn sec" data-pw="close">Not now</button><button type="button" class="spl-btn pri" data-pw="up">Upgrade'+I('arrow-right',16)+'</button></div>'+
    '</div></div>';
  document.body.appendChild(pw); requestAnimationFrame(()=>pw&&pw.classList.add('in'));
  const me=pw, shut=fn=>{ document.removeEventListener('keydown',k,true); me.classList.remove('in'); setTimeout(()=>{ me.remove(); if(pw===me) pw=null; },180); if(fn) fn(); };
  me.addEventListener('click',e=>{ if(e.target===me) return shut(o.onClose); const b=e.target.closest('[data-pw]'); if(!b) return; const a=b.dataset.pw;
    if(a==='close') return shut(o.onClose);
    if(a==='compare') return shut(o.onCompare);
    if(a==='up') return shut(()=>o.onUpgrade&&o.onUpgrade(up.id)); });
  const k=e=>{ if(e.key==='Escape'){ e.stopPropagation(); shut(o.onClose); } }; document.addEventListener('keydown',k,true);
  me.querySelector('.spl-dlg').tabIndex=-1; setTimeout(()=>me.querySelector('.spl-dlg').focus({preventScroll:true}),30);
  return me; }

window.SyntroperPlans={PLANS,GATES,plan,price,cards,checkout,paywall,meter,grad:at,icon:I};
})();
