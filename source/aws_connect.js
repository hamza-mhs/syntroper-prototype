/* FB202 · 17 Dec 2026 (Hamza): "Integrate AWS" — the AWS Organization connect flow from Figma
   (Syntroper - Product › Arcus Desktop Dark › AWS Integration › "AWS Organizationl Account > Auto" 7583:62842 and "> Manual" 7583:63265),
   redrawn on the Syntroper V2 design system: panel #131417, inputs on canvas with border/input, white pill primary, monochrome
   progress (no purple), success/warning/danger subtle banners from the Mapped tokens. One file, used in two places:
     · onboarding_journey.src.html  — Connect your source of truth › Amazon Web Services › Connect
     · fb163_es.src.html (V2 · Empty cards) — Connect your cloud environments › AWS
   API: window.AwsConnect.open({ onDone(result), onClose() })  result = { id, name, partition, mode, accounts:[label…] }
   FB204 (17 Dec): dialog 760px tall so no step scrolls on a normal window, option cards on the raised card colour (#1A1B1F, = V2 card hover),
   no line above the footer buttons, sleek scrollbar (no arrows).
   Nothing is validated and nothing leaves the page: "Deploy in AWS" buttons only mark the step as opened. */
(function(){
  if(window.AwsConnect) return;
  var MGMT='263296414987', ORG='o-v2b22luigi';
  var MEMBERS=[{n:'Dev',id:'318204957163',c:1284},{n:'UAT',id:'402817356920',c:312},{n:'Prod',id:'559031728846',c:4463},{n:'Security',id:'610482937105',c:87}];
  var CSS=[
'.awc{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:var(--awc-ov);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--awc-t);',
'  --awc-ov:rgba(0,0,0,.64);--awc-panel:#131417;--awc-in:#000000;--awc-bd:#24262A;--awc-bd2:#34373E;--awc-pick:#24262A;--awc-raise:#1A1B1F;--awc-on:#24262A;--awc-t:#FFFFFF;--awc-t2:#B4B6BC;--awc-t3:#92959D;',
'  --awc-pa:#FFFFFF;--awc-pa-h:#E4E4E7;--awc-on-pa:#000000;--awc-ok:#34C759;--awc-ok-sub:rgba(52,199,89,.16);--awc-ok-t:#B3EFBD;--awc-warn:#F5B83D;--awc-warn-sub:rgba(245,184,61,.14);--awc-warn-t:#FFE1A3;',
'  --awc-bad:#EA4D44;--awc-bad-sub:rgba(234,77,68,.16);--awc-bad-t:#FFAFA3;--awc-track:#24262A;--awc-sh:0 24px 48px rgba(0,0,0,.4);animation:awcFade .2s ease both}',
'.awc.light{--awc-ov:rgba(6,11,21,.40);--awc-panel:#FFFFFF;--awc-in:#FFFFFF;--awc-bd:#E4E7F0;--awc-bd2:#C1BDDA;--awc-pick:#F5F5F5;--awc-raise:#F5F5F5;--awc-on:#FFFFFF;--awc-t:#141414;--awc-t2:#3A3D46;--awc-t3:#60636B;',
'  --awc-pa:#000000;--awc-pa-h:#1C1C1C;--awc-on-pa:#FFFFFF;--awc-ok:#00A86B;--awc-ok-sub:rgba(52,199,89,.16);--awc-ok-t:#00400B;--awc-warn:#B7791F;--awc-warn-sub:rgba(245,184,61,.18);--awc-warn-t:#4D3300;',
'  --awc-bad:#EA4D44;--awc-bad-sub:rgba(234,77,68,.12);--awc-bad-t:#4D0A00;--awc-track:#E4E7F0;--awc-sh:0 24px 48px rgba(0,0,0,.12)}',
'@keyframes awcFade{from{opacity:0}}@keyframes awcIn{from{opacity:0;transform:translateY(8px) scale(.98)}}@keyframes awcSpin{to{transform:rotate(360deg)}}@keyframes awcStep{from{opacity:0;transform:translateX(12px)}}',
'.awc *{box-sizing:border-box}',
'.awc-d{width:min(480px,100%);height:min(760px,calc(100vh - 48px));display:flex;flex-direction:column;border-radius:24px;background:var(--awc-panel);box-shadow:var(--awc-sh),0 0 0 1px var(--awc-bd);animation:awcIn .3s cubic-bezier(.22,1,.36,1) both;overflow:hidden}',
'.awc-h{flex:none;padding:20px 24px 0}',
'.awc-h .t{display:flex;align-items:center;gap:10px}',
'.awc-h .t h2{flex:1;margin:0;font:600 18px/26px inherit;font-family:inherit}',
'.awc-x{width:32px;height:32px;border:0;border-radius:9999px;background:none;color:var(--awc-t2);display:grid;place-items:center;cursor:pointer}',
'.awc-x:hover{background:var(--awc-pick);color:var(--awc-t)}',
'.awc-bar{height:4px;margin-top:16px;border-radius:9999px;background:var(--awc-track);overflow:hidden}',
'.awc-bar i{display:block;height:100%;border-radius:inherit;background:var(--awc-t);transition:width .45s cubic-bezier(.65,0,.35,1)}',
'.awc-st{margin-top:8px;font:500 12px/18px inherit;font-family:inherit;color:var(--awc-t3);font-variant-numeric:tabular-nums}',
'.awc-b{flex:1;min-height:0;overflow:auto;padding:20px 24px 24px}',
'.awc-b>.in{animation:awcStep .28s cubic-bezier(.22,1,.36,1) both}',
'.awc-b h3{margin:0;font:600 14px/22px inherit;font-family:inherit}',
'.awc-b p{margin:4px 0 0;font:400 14px/22px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-b .lab{display:block;margin:20px 0 0;font:500 14px/22px inherit;font-family:inherit}',
'.awc-b .lab em{font-style:normal;color:var(--awc-t3);font-weight:400}',
'.awc-fd{display:flex;align-items:center;gap:8px;height:32px;margin-top:6px;padding:0 10px;border-radius:8px;background:var(--awc-in);box-shadow:inset 0 0 0 1px var(--awc-bd);transition:box-shadow .15s}',
'.awc-fd:hover{box-shadow:inset 0 0 0 1px var(--awc-bd2)}.awc-fd:focus-within{box-shadow:inset 0 0 0 1px #8673F2}',
'.awc-fd input,.awc-fd select{flex:1;min-width:0;height:100%;border:0;background:none;color:var(--awc-t);font:400 14px/22px inherit;font-family:inherit;outline:none;appearance:none}',
'.awc-fd select option{background:var(--awc-panel)}',
'.awc-fd .ic{flex:none;color:var(--awc-t3);display:grid}',
'.awc-hint{margin-top:4px;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t3)}',
'.awc-opt{display:flex;gap:12px;width:100%;margin-top:8px;padding:12px;border:0;border-radius:12px;background:var(--awc-raise);box-shadow:inset 0 0 0 1px var(--awc-bd);color:var(--awc-t);text-align:left;cursor:pointer;font-family:inherit;transition:box-shadow .15s,background-color .15s}',
'.awc-opt:hover{box-shadow:inset 0 0 0 1px var(--awc-bd2)}',
'.awc-opt.on{background:var(--awc-on);box-shadow:inset 0 0 0 1.5px var(--awc-t)}',
'.awc-opt .rd{flex:none;width:16px;height:16px;margin-top:3px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--awc-bd2);display:grid;place-items:center}',
'.awc-opt.on .rd{box-shadow:inset 0 0 0 5px var(--awc-t)}',
'.awc-opt b{display:flex;align-items:center;gap:8px;font:500 14px/22px inherit;font-family:inherit}',
'.awc-opt small{display:block;margin-top:2px;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-opt ol{margin:6px 0 0;padding-left:18px;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-chip{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:9999px;background:var(--awc-pick);color:var(--awc-t2);font:500 12px/18px inherit;font-family:inherit}',
'.awc-opt.on .awc-chip{background:var(--awc-panel)}',
'.awc-chip.ok{background:var(--awc-ok-sub);color:var(--awc-ok-t)}',
'.awc-ban{display:flex;gap:10px;margin-top:4px;padding:12px;border-radius:12px;font:400 12px/18px inherit;font-family:inherit}',
'.awc-ban b{display:block;font:500 14px/22px inherit;font-family:inherit}',
'.awc-ban .ic{flex:none;margin-top:2px;display:grid}',
'.awc-ban.ok{background:var(--awc-ok-sub);color:var(--awc-ok-t)}.awc-ban.ok .ic{color:var(--awc-ok)}',
'.awc-ban.warn{background:var(--awc-warn-sub);color:var(--awc-warn-t)}.awc-ban.warn .ic{color:var(--awc-warn)}',
'.awc-ban.bad{background:var(--awc-bad-sub);color:var(--awc-bad-t)}.awc-ban.bad .ic{color:var(--awc-bad)}',
'.awc-ban p{color:inherit!important;opacity:.9;font-size:12px!important;line-height:18px!important}',
'.awc-kv{margin-top:16px}',
'.awc-kv div{display:flex;justify-content:space-between;gap:16px;padding:10px 0;font:400 14px/22px inherit;font-family:inherit;box-shadow:0 -1px 0 var(--awc-bd)}',
'.awc-kv div:first-child{box-shadow:none}',
'.awc-kv span{color:var(--awc-t2)}.awc-kv b{font-weight:500;text-align:right;font-variant-numeric:tabular-nums}.awc-kv b.ok{color:var(--awc-ok)}',
'.awc-tb{margin-top:16px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--awc-bd);overflow:hidden}',
'.awc-tr{display:flex;align-items:center;gap:12px;min-height:44px;padding:8px 12px;font:400 14px/22px inherit;font-family:inherit}',
'.awc-tr+.awc-tr{box-shadow:0 -1px 0 var(--awc-bd)}',
'.awc-tr.hd{min-height:36px;background:var(--awc-pick);font:500 12px/18px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-tr .nm{flex:1;min-width:0}.awc-tr .nm small{display:block;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t3);font-variant-numeric:tabular-nums}',
'.awc-tr .num{width:64px;text-align:right;font-variant-numeric:tabular-nums;color:var(--awc-t2)}',
'.awc-tr label{display:flex;align-items:center;gap:12px;flex:1;min-width:0;cursor:pointer}',
'.awc-ck{appearance:none;flex:none;width:16px;height:16px;margin:0;border-radius:4px;box-shadow:inset 0 0 0 1px var(--awc-bd2);display:grid;place-items:center;cursor:pointer;background:none}',
'.awc-ck:checked{background:var(--awc-t);box-shadow:none}',
'.awc-ck:checked::after{content:"";width:9px;height:5px;margin-top:-2px;border:solid var(--awc-panel);border-width:0 0 2px 2px;transform:rotate(-45deg)}',
'.awc-ok-i{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:var(--awc-ok-sub);color:var(--awc-ok-t)}',
'.awc-bad-i{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:var(--awc-bad-sub);color:var(--awc-bad)}',
'.awc-sp{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid var(--awc-bd2);border-top-color:var(--awc-t);animation:awcSpin .7s linear infinite}',
'.awc-lst{margin-top:16px}',
'.awc-lst>div{display:flex;align-items:center;gap:12px;padding:10px 0;font:400 14px/22px inherit;font-family:inherit}',
'.awc-lst small{display:block;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t3)}',
'.awc-man{list-style:none;margin:16px 0 0;padding:0;counter-reset:m}',
'.awc-man li{counter-increment:m;display:flex;gap:12px;padding:6px 0;font:400 14px/22px inherit;font-family:inherit}',
'.awc-man li::before{content:counter(m);flex:none;width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--awc-bd2);display:grid;place-items:center;font:500 12px/1 inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-man .awc-fd{margin-top:6px}',
'.awc-f{flex:none;display:flex;flex-direction:column;gap:8px;padding:16px 24px 20px}',
'.awc-f .row{display:flex;align-items:center;gap:8px}.awc-f .row .g{flex:1}',
'.awc-f .note{font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc-or{display:flex;align-items:center;gap:12px;font:400 12px/18px inherit;font-family:inherit;color:var(--awc-t3)}.awc-or::before,.awc-or::after{content:"";flex:1;height:1px;background:var(--awc-bd)}',
'.awc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 14px;border:0;border-radius:9999px;background:transparent;color:var(--awc-t);font:600 12px/18px inherit;font-family:inherit;cursor:pointer;white-space:nowrap;transition:background-color .15s,box-shadow .15s,opacity .15s}',
'.awc-btn.pri{background:var(--awc-pa);color:var(--awc-on-pa)}.awc-btn.pri:hover{background:var(--awc-pa-h)}',
'.awc-btn.sec{box-shadow:inset 0 0 0 1px var(--awc-bd)}.awc-btn.sec:hover,.awc-btn.ter:hover{background:var(--awc-pick)}',
'.awc-btn.blk{width:100%;height:38px;font-size:14px;line-height:22px}',
'.awc-btn:disabled{opacity:.48;cursor:default}',
'.awc-btn.done{background:var(--awc-ok-sub);color:var(--awc-ok-t)}',
'.awc-win{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}',
'.awc-lg{display:flex;align-items:center;gap:12px}',
'.awc-lg span{width:56px;height:56px;border-radius:14px;display:grid;place-items:center;background:var(--awc-in);box-shadow:inset 0 0 0 1px var(--awc-bd)}',
'.awc-lg i{width:24px;height:1px;background:var(--awc-bd2)}',
'.awc-win h3{margin:20px 0 0;font:600 18px/26px inherit;font-family:inherit}',
'.awc-win .lst{margin-top:16px;display:flex;flex-direction:column;gap:8px;text-align:left}',
'.awc-win .lst div{display:flex;align-items:center;gap:10px;font:400 14px/22px inherit;font-family:inherit;color:var(--awc-t2)}',
'.awc ::-webkit-scrollbar{width:10px;height:10px;background:transparent}.awc ::-webkit-scrollbar-track{background:transparent}.awc ::-webkit-scrollbar-button{display:none;width:0;height:0}.awc ::-webkit-scrollbar-corner{background:transparent}',
'.awc ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.16);border:3px solid transparent;border-radius:9999px;background-clip:padding-box;min-height:32px}.awc ::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.28);background-clip:padding-box}',
'.awc.light ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18);background-clip:padding-box}.awc.light ::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.32);background-clip:padding-box}',
'@media (prefers-reduced-motion:reduce){.awc,.awc-d,.awc-b>.in{animation:none}.awc-bar i{transition:none}}'
  ].join('\n');
  function I(n,s){ s=s||16; var p={
    x:'<path d="M18 6 6 18M6 6l12 12"/>', check:'<path d="M20 6 9 17l-5-5"/>', ext:'<path d="M7 17 17 7M8 7h9v9"/>', alert:'<path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    err:'<path d="M12 8v4m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"/>', copy:'<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1m-4 4h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>',
    chev:'<path d="m6 9 6 6 6-6"/>', ok:'<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3"/>', shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>', back:'<path d="M19 12H5m7 7-7-7 7-7"/>', fwd:'<path d="M5 12h14m-7-7 7 7-7 7"/>' }[n];
    return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
  var AWS='<svg width="32" height="20" viewBox="0 0 54 32" aria-hidden="true"><text x="4" y="19" font-size="23" font-family="Arial" font-weight="700" fill="currentColor">aws</text><path d="M3 23Q24 35 48 22" stroke="#FF9900" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 19l7 3-4 6" stroke="#FF9900" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SYN='<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#624ED5"/><path d="M15.6 8.2c-.7-.9-2-1.5-3.5-1.5-2 0-3.5 1-3.5 2.6 0 3.4 7 2 7 5.3 0 1.6-1.6 2.7-3.6 2.7-1.6 0-3-.7-3.7-1.7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  var esc=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var fmt=function(n){ return n.toLocaleString('en-US'); };
  var R, st, opts;
  /* steps of the Organization · Auto path (and their number for the progress bar) */
  var ORDER={account:1,deploy:2,manual:3,verified:3,temp:4,members:5,deploying:5,active:6,cleanup:7,done:8,mismatch:1};
  var TOTAL=7;
  function light(){ var h=document.documentElement, b=document.body; return h.classList.contains('light')||(b&&b.classList.contains('light')); }
  function open(o){ opts=o||{};
    if(!document.getElementById('awcCss')){ var s=document.createElement('style'); s.id='awcCss'; s.textContent=CSS; document.head.appendChild(s); }
    st={v:'account',id:MGMT,type:'org',name:'AwsOrg-'+MGMT,part:'aws',mode:'auto',opened:{},pick:{UAT:true,Security:true},busy:false,t:0};
    if(R) R.remove(); R=document.createElement('div'); R.className='awc'+(light()?' light':''); R.setAttribute('role','dialog'); R.setAttribute('aria-modal','true'); R.setAttribute('aria-label','Integrate AWS');
    R.addEventListener('click',onClick); R.addEventListener('input',onInput); R.addEventListener('change',onInput);
    document.body.appendChild(R); document.addEventListener('keydown',onKey,true); paint(); }
  function close(cb){ clearTimeout(st&&st.t); document.removeEventListener('keydown',onKey,true); if(R){ R.remove(); R=null; } if(cb) cb(); }
  function onKey(e){ if(!R) return; if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); cancel(); } }
  function cancel(){ close(opts.onClose); }
  function picked(){ return MEMBERS.filter(function(m){ return st.pick[m.n]; }); }
  function deployB(lbl,k){ var on=st.opened[k]; return '<button type="button" class="awc-btn '+(on?'done':'pri')+' blk" data-a="open" data-k="'+k+'">'+(on?I('check')+'Opened in AWS':lbl+I('ext'))+'</button>'; }
  function body(){ var v=st.v, h='';
    if(v==='account'){
      h+='<h3>Connect AWS account</h3><p>Syntroper reads your AWS accounts with read-only access.</p>';
      h+='<label class="lab" for="awcId">AWS account ID</label><div class="awc-fd"><input id="awcId" data-f="id" inputmode="numeric" maxlength="12" value="'+esc(st.id)+'" placeholder="12-digit account ID"></div><div class="awc-hint">For an organization, use the management account ID.</div>';
      h+='<span class="lab">Account type</span>';
      h+=[['individual','Individual account','Connect a single AWS account'],['org','Organization (management account)','Connect all accounts in your AWS Organization']].map(function(o){
        return '<button type="button" class="awc-opt'+(st.type===o[0]?' on':'')+'" data-a="type" data-t="'+o[0]+'" aria-pressed="'+(st.type===o[0])+'"><span class="rd"></span><span><b>'+o[1]+'</b><small>'+o[2]+'</small></span></button>'; }).join('');
      h+='<label class="lab" for="awcName">Integration name</label><div class="awc-fd"><input id="awcName" data-f="name" maxlength="60" value="'+esc(st.name)+'"></div>';
      h+='<label class="lab" for="awcPart">AWS partition</label><div class="awc-fd"><select id="awcPart" data-f="part">'+['aws','aws-us-gov','aws-cn'].map(function(p){ return '<option'+(st.part===p?' selected':'')+'>'+p+'</option>'; }).join('')+'</select><span class="ic">'+I('chev')+'</span></div>';
    }
    if(v==='mismatch'){
      h+='<h3>Cannot continue</h3><p>Resolve this issue, then start again.</p><div class="awc-ban bad" style="margin-top:16px"><span class="ic">'+I('err')+'</span><span><b>Account type mismatch</b><p>You selected “Individual”, but '+esc(st.id||MGMT)+' is the management account for organization '+ORG+'. Start again and choose “Organization”.</p></span></div>';
    }
    if(v==='deploy'){
      h+='<h3>Deploy CloudFormation stack</h3><p>We prepare a CloudFormation stack for you to review and deploy. No credentials are shared.</p><span class="lab">Choose how to deploy</span>';
      h+='<button type="button" class="awc-opt'+(st.mode==='auto'?' on':'')+'" data-a="mode" data-m="auto" aria-pressed="'+(st.mode==='auto')+'"><span class="rd"></span><span><b>Auto deploy <span class="awc-chip">Recommended</span></b><small>Here’s what happens:</small><ol><li>Deploy the SyntroperDiscovery stack with a read-only policy in the management account.</li><li>Deploy the SyntroperTemp stack in the management account so roles can reach member accounts.</li><li>Choose the member accounts that get SyntroperDiscovery.</li><li>Delete SyntroperTemp from the management account.</li></ol></span></button>';
      h+='<button type="button" class="awc-opt'+(st.mode==='manual'?' on':'')+'" data-a="mode" data-m="manual" aria-pressed="'+(st.mode==='manual')+'"><span class="rd"></span><span><b>Manual deploy</b><small>Get step-by-step instructions to pass to the AWS administrators who review and deploy the stack.</small></span></button>';
    }
    if(v==='manual'){
      h+='<h3>Deploy this StackSet from your AWS Console</h3><p>Send these steps to whoever manages your AWS Organization.</p><ol class="awc-man">';
      h+=['Go to CloudFormation → StackSets','Create StackSet','Choose “Service-managed permissions”','Template URL — copy it below','Name: Syntroper Integration','Parameters: pre-filled, don’t change','Deploy to: Organization','Region: us-east-1','Enable auto-deployment','Tick the IAM box → Submit'].map(function(t,i){
        return '<li><span style="flex:1;min-width:0">'+t+(i===3?'<div class="awc-fd"><input readonly value="https://syntroper-cf-templates.s3.amazonaws.com/role.json" aria-label="Template URL"><button type="button" class="awc-x" style="width:24px;height:24px" data-a="copy" aria-label="Copy template URL">'+I('copy',14)+'</button></div>':'')+'</span></li>'; }).join('')+'</ol>';
    }
    if(v==='verified'){
      h+='<div class="awc-ban ok"><span class="ic">'+I('ok')+'</span><span><b>Connection verified</b><p>The read-only SyntroperDiscovery role is in place in the management account.</p></span></div>';
      h+='<div class="awc-kv"><div><span>Account</span><b>'+esc(st.id||MGMT)+' · management</b></div><div><span>Organization</span><b>'+ORG+'</b></div><div><span>Partition</span><b>'+esc(st.part)+'</b></div><div><span>Status</span><b class="ok">Active</b></div></div>';
    }
    if(v==='temp'){
      h+='<h3>Deploy the SyntroperTemp stack</h3><p>This adds a temporary permission in the management account so Syntroper can deploy read-only roles to your member accounts. You delete it at the end.</p>';
    }
    if(v==='members'){
      h+='<h3>Deploy to member accounts</h3><p>Found '+MEMBERS.length+' member accounts in your organization.</p>';
      var all=picked().length===MEMBERS.length;
      h+='<div class="awc-tb"><div class="awc-tr hd"><label><input type="checkbox" class="awc-ck" data-a="all" '+(all?'checked':'')+' aria-label="Select all accounts">Account</label><span class="num">Resources</span><span style="width:84px">Status</span></div>';
      h+=MEMBERS.map(function(m){ return '<div class="awc-tr"><label><input type="checkbox" class="awc-ck" data-a="pick" data-n="'+m.n+'" '+(st.pick[m.n]?'checked':'')+'><span class="nm">'+m.n+'<small>'+m.id+'</small></span></label><span class="num">'+fmt(m.c)+'</span><span style="width:84px"><span class="awc-chip">Discovered</span></span></div>'; }).join('')+'</div>';
    }
    if(v==='deploying'){
      var n=picked().length;
      h+='<h3>Deploying to member accounts</h3><p>This usually takes 1–2 minutes.</p><div class="awc-lst"><div><span class="awc-ok-i">'+I('check',12)+'</span><span>Trusted access enabled</span></div><div><span class="awc-sp"></span><span>Deploying to '+n+' member account'+(n===1?'':'s')+'…</span></div></div>';
    }
    if(v==='active'){
      var list=st.mode==='manual'?MEMBERS:picked();
      h+='<div class="awc-ban ok"><span class="ic">'+I('ok')+'</span><span><b>'+list.length+' of '+list.length+' accounts active</b><p>SyntroperDiscovery is reading these accounts.</p></span></div>';
      h+='<div class="awc-tb">'+list.map(function(m){ return '<div class="awc-tr"><span class="awc-ok-i">'+I('check',12)+'</span><span class="nm">'+m.n+'<small>'+m.id+'</small></span><span class="awc-chip ok">Active</span></div>'; }).join('')+'</div>';
    }
    if(v==='cleanup'){
      h+='<h3>Delete the SyntroperTemp stack</h3><p>Last step. It was only needed to deploy roles to your member accounts.</p>';
      h+='<div class="awc-ban warn" style="margin-top:16px"><span class="ic">'+I('alert')+'</span><span><b>Delete SyntroperTemp</b><p>Leaving it in place is a security risk: it lets Syntroper deploy any stack in your member accounts. Delete it to keep least privilege.</p></span></div>';
    }
    return '<div class="in">'+h+'</div>'; }
  function foot(){ var v=st.v, B=function(l,a,c,x){ return '<button type="button" class="awc-btn '+c+'" data-a="'+a+'" '+(x||'')+'>'+l+'</button>'; }, row=function(l,r){ return '<div class="row">'+(l||'')+'<span class="g"></span>'+r+'</div>'; };
    if(v==='account') return row(B('Cancel','cancel','sec'),B('Next'+I('fwd'),'next','pri'));
    if(v==='mismatch') return row(B(I('back')+'Back','back','ter'),B('Start over','restart','pri'));
    if(v==='deploy') return st.mode==='auto'?deployB('Deploy in AWS','disc')+'<div class="awc-or">Already deployed?</div>'+B(st.busy?'<span class="awc-sp"></span>Verifying…':'Verify connection','verify','sec blk',st.busy?'disabled':'')
      :row(B(I('back')+'Back','back','ter'),B('Continue','manual','pri'));
    if(v==='manual') return deployB('Open StackSets in AWS','set')+'<div class="awc-or">Already deployed?</div>'+B(st.busy?'<span class="awc-sp"></span>Verifying…':'Verify connection','verify','sec blk',st.busy?'disabled':'');
    if(v==='verified') return row(B(I('back')+'Back','back','ter'),B('Next','next','pri'));
    if(v==='temp') return deployB('Deploy in AWS (management account)','temp')+'<div class="awc-or">Already deployed?</div>'+B('Continue','next','sec blk');
    if(v==='members'){ var n=picked().length; return '<div class="note">Syntroper deploys read-only roles to the accounts you select.</div>'+B('Deploy to '+n+' account'+(n===1?'':'s'),'deploymem','pri blk',n?'':'disabled'); }
    if(v==='deploying') return row('',B('Deploying…','x','pri','disabled'));
    if(v==='active') return row('',B(st.mode==='manual'?'Finish':'Final step','next','pri'));
    if(v==='cleanup') return deployB('Delete from AWS Console','del')+row('',B('Done','next','pri'));
    return ''; }
  function paint(){ if(!R) return;
    if(st.v==='done'){ var acc=st.mode==='manual'?MEMBERS:picked();
      R.innerHTML='<div class="awc-d" style="height:auto"><div class="awc-h"><div class="t"><span style="flex:1"></span><button type="button" class="awc-x" data-a="cancel" aria-label="Close">'+I('x',18)+'</button></div></div>'+
        '<div class="awc-win"><div class="awc-lg"><span>'+AWS+'</span><i></i><span>'+SYN+'</span></div><h3>AWS is connected to Syntroper</h3><p style="margin:4px 0 0;font:400 14px/22px Inter,sans-serif;color:var(--awc-t2)">'+esc(st.name)+' · management account + '+acc.length+' member account'+(acc.length===1?'':'s')+'</p>'+
        '<div class="lst"><div><span class="awc-ok-i">'+I('check',12)+'</span>CloudFormation stack deployed</div><div><span class="awc-ok-i">'+I('check',12)+'</span>Connection verified</div>'+(st.mode==='auto'?'<div><span class="awc-ok-i">'+I('check',12)+'</span>SyntroperTemp deleted</div>':'')+'</div></div>'+
        '<div class="awc-f"><button type="button" class="awc-btn pri blk" data-a="finish">Continue</button></div></div>';
      var f=R.querySelector('[data-a=finish]'); if(f) f.focus(); return; }
    var n=Math.min(TOTAL,ORDER[st.v]||1);
    R.innerHTML='<div class="awc-d"><div class="awc-h"><div class="t"><span style="display:grid;color:var(--awc-t)">'+AWS+'</span><h2>Integrate AWS</h2><button type="button" class="awc-x" data-a="cancel" aria-label="Close">'+I('x',18)+'</button></div>'+
      '<div class="awc-bar"><i style="width:'+Math.round(n/TOTAL*100)+'%"></i></div><div class="awc-st">Step '+n+' of '+TOTAL+' · Organization</div></div>'+
      '<div class="awc-b">'+body()+'</div><div class="awc-f">'+foot()+'</div></div>'; }
  function go(v){ st.v=v; st.busy=false; paint(); }
  var BACK={mismatch:'account',deploy:'account',manual:'deploy',verified:'deploy',temp:'verified',members:'temp',active:'members',cleanup:'active'};
  function onInput(e){ var t=e.target, f=t.dataset&&t.dataset.f; if(f){ st[f]=t.value; if(f==='id'&&/^AwsOrg-\d*$/.test(st.name)) { st.name='AwsOrg-'+t.value; var nm=R.querySelector('#awcName'); if(nm) nm.value=st.name; } return; }
    var a=t.dataset&&t.dataset.a;
    if(a==='pick'){ st.pick[t.dataset.n]=t.checked; paint(); }
    if(a==='all'){ MEMBERS.forEach(function(m){ st.pick[m.n]=t.checked; }); paint(); } }
  function onClick(e){ if(e.target===R) return;   /* clicks on the backdrop do nothing: the flow has several steps */
    var b=e.target.closest('[data-a]'); if(!b||b.tagName==='INPUT') return; var a=b.dataset.a;
    if(a==='cancel') return cancel();
    if(a==='back') return go(BACK[st.v]||'account');
    if(a==='restart'){ st.type='org'; return go('account'); }
    if(a==='type'){ st.type=b.dataset.t; return paint(); }
    if(a==='mode'){ st.mode=b.dataset.m; return paint(); }
    if(a==='open'){ st.opened[b.dataset.k]=true; return paint(); }
    if(a==='copy'){ try{ navigator.clipboard.writeText('https://syntroper-cf-templates.s3.amazonaws.com/role.json'); }catch(x){} b.innerHTML=I('check',14); return; }
    if(a==='manual') return go('manual');
    if(a==='verify'){ st.busy=true; paint(); st.t=setTimeout(function(){ go(st.mode==='manual'?'active':'verified'); },900); return; }
    if(a==='deploymem'){ go('deploying'); st.t=setTimeout(function(){ go('active'); },1800); return; }
    if(a==='finish'){ var acc=(st.mode==='manual'?MEMBERS:picked()).map(function(m){ return m.n+' · '+m.id; });
      var res={id:st.id||MGMT,name:st.name,partition:st.part,mode:st.mode,accounts:['Management · '+(st.id||MGMT)].concat(acc)};
      return close(function(){ if(opts.onDone) opts.onDone(res); }); }
    if(a==='next'){ var v=st.v;
      if(v==='account') return go(st.type==='individual'?'mismatch':'deploy');
      if(v==='verified') return go('temp');
      if(v==='temp') return go('members');
      if(v==='active') return go(st.mode==='manual'?'done':'cleanup');
      if(v==='cleanup') return go('done'); } }
  window.AwsConnect={open:open,close:function(){ close(); },members:MEMBERS};
})();
