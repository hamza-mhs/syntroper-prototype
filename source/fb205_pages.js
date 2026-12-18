/* FB205 · 17 Dec 2026 (Hamza) — injected into fb171_pages.js at the P205 marker by build_v2.py, so it shares the
   pages layer's helpers (I, X, B, ACTB, TOAST, head, table, avatar, P, PAGES, TITLES, paint, dlg…).
   1 Sources: rows open a detail page (GitHub App / AWS Organization), Test connection, Disconnect flow.
   2 Activity: tabs, search, type / people / team filters, date range picker with times, grouped days, expandable changes.
   3 My profile: one profile across organizations, organizations + teams, sign-in & security, sessions, sign-ins, connected accounts.
   4 Themes: three full-width cards with a data-rich product skeleton.
   5 Teams: table view by default; "Canvas view" collapses the panel to its header and shows the team map around it. */
EXT.teams=1;
const NOW=new Date(2026,11,17,14,20);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const sd=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const fmtD=d=>d.getDate()+' '+MON[d.getMonth()];
const sameD=(a,b)=>a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
const sw=(on,act,arg,lbl)=>'<button type="button" class="p-sw" role="switch" aria-checked="'+!!on+'" aria-label="'+X(lbl)+'" data-p171="'+act+'"'+(arg!=null?' data-arg="'+X(arg)+'"':'')+'></button>';
const seg=(cur,act,opts,lbl)=>'<span class="b-seg" role="radiogroup" aria-label="'+X(lbl)+'">'+opts.map(o=>'<button type="button" role="radio" aria-checked="'+(cur===o[0])+'" class="'+(cur===o[0]?'on':'')+'" data-p171="'+act+'" data-arg="'+o[0]+'">'+o[1]+'</button>').join('')+'</span>';
const tabs5=(cur,act,T,lbl)=>'<div class="p-tabs" role="tablist" aria-label="'+X(lbl)+'">'+T.map(x=>'<button type="button" role="tab" class="p-tab '+(cur===x[0]?'on':'')+'" aria-selected="'+(cur===x[0])+'" data-p171="'+act+'" data-arg="'+x[0]+'">'+x[1]+(x[2]!=null?'<span class="p-ct">'+x[2]+'</span>':'')+'</button>').join('')+'</div>';
const kv=(k,v,extra)=>'<div class="k5"><span>'+k+'</span><span class="v">'+v+'</span>'+(extra||'')+'</div>';
const copyB=(what)=>TOAST(I('copy-01',16),'gh ic sm',what+' copied.','Copy '+what.toLowerCase());
const more5=(arg,lbl)=>'<button type="button" class="p-btn ic sm gh" data-p171="m5" data-arg="'+X(arg)+'" aria-label="More options for '+X(lbl)+'" aria-haspopup="menu">'+I('dots-vertical',16)+'</button>';
const say5=m=>{ try{ toast(m); }catch(e){} };
const chipS=(s)=>({ok:'<span class="p-chip ok"><span class="dot"></span>',warn:'<span class="p-chip w5"><span class="dot"></span>',bad:'<span class="p-chip e5"><span class="dot"></span>',off:'<span class="p-chip"><span class="dot"></span>',run:'<span class="p-chip r5">'+I('loading-02',12)})[s[0]]+s[1]+'</span>';

/* ================= small menus + popovers (one popup component: .pop5) ================= */
let M5=null;
function m5Close(){ if(M5){ const o=M5._btn; M5.remove(); M5=null; if(o) o.setAttribute('aria-expanded','false'); } }
function m5Open(btn,html,cls,items){ m5Close(); const c=btn.closest('.p171')||card; if(!c) return;
  M5=document.createElement('div'); M5.className='pop5 '+(cls||''); M5.setAttribute('role',items?'menu':'dialog'); M5.innerHTML=html; M5._btn=btn; M5._items=items||null;
  c.appendChild(M5); btn.setAttribute('aria-expanded','true');
  const r=btn.getBoundingClientRect(), mw=M5.offsetWidth, mh=M5.offsetHeight;
  let x=(cls||'').indexOf('left')>=0?r.left:r.right-mw; if(x+mw>innerWidth-8) x=innerWidth-8-mw; if(x<8) x=8;
  let y=r.bottom+6; if(y+mh>innerHeight-8) y=Math.max(8,r.top-mh-6);
  M5.style.left=x+'px'; M5.style.top=y+'px'; const f=M5.querySelector('button,input'); if(f) f.focus({preventScroll:true}); }
function menu5(btn,items,cls){ m5Open(btn,items.map((it,i)=>it==='-'?'<div class="gap5"></div>':it.h?'<div class="h5">'+X(it.h)+'</div>':
  '<button type="button" role="'+(it.ck!=null?'menuitemcheckbox':'menuitem')+'" '+(it.ck!=null?'aria-checked="'+!!it.ck+'"':'')+' class="row5 '+(it.ck?'on':'')+(it.dg?' dg':'')+'" data-p171="m5i" data-arg="'+i+'">'+(it.ic?I(it.ic,16):'')+'<span class="nm">'+it.t+'</span>'+(it.n!=null?'<span class="n5">'+it.n+'</span>':'')+(it.ck?'<span class="ck">'+I('check',16)+'</span>':'')+'</button>').join(''),'m5 '+(cls||''),items); }
addEventListener('click',e=>{ if(!M5) return; const t=e.target; if(!(t instanceof Element)||!t.isConnected) return; /* redrawn by the pick itself */ if(t.closest('.pop5')||t.closest('[aria-expanded="true"]')===M5._btn) return; m5Close(); },true);
addEventListener('scroll',e=>{ if(M5&&!(e.target instanceof Element&&e.target.closest('.pop5'))) m5Close(); },true);
addEventListener('resize',()=>m5Close());
EXT.esc=()=>{ if(M5){ m5Close(); return true; } return false; };

/* ================= 1 · Sources ================= */
const SRC5={
  github:{on:true,name:'GitHub',kind:'Source code',scope:'square-dev · 3 repositories',by:'John Smith',since:'14 Oct 2026',last:'12 min ago',sync:'push',branch:'main',prs:true,branch:'main',ignore:'docs/**, *.md',
    repos:[['checkout-api','main','TypeScript','12 min ago','ok'],['storefront','main','TypeScript','3 hours ago','ok'],['orders-service','main','Go','Yesterday','warn']]},
  aws:{on:true,name:'AWS',kind:'Cloud',scope:'Organization · 4 accounts · 3 regions',by:'John Smith',since:'5 Dec 2026',last:'1 hour ago',sched:'6h',auto:true,regions:['us-east-1','ap-southeast-2','eu-west-1'],ext:false,
    accts:[['Management','1515 6722 9428','Prod','ok',412,'1 hour ago'],['Production','2231 0098 4417','Prod','warn',618,'1 hour ago'],['UAT','8890 1123 0045','Uat','ok',161,'1 hour ago'],['Development','5521 7730 9912','Dev','ok',93,'1 hour ago']]}};
/* FB213 (17 Dec, Hamza): detail page de-slopped. No metric cards, Connection + Settings stacked on one column with a divider and no fill,
   permissions = a long self-explaining name + a toggle, Sync history = the Activity feed look, AWS has no Accounts tab,
   Save stays disabled until something is edited. */
const SYS='Syntroper';
const SRCH5={github:[[0,'14:08',SYS,'synced <b>checkout-api</b> after a push to <b>main</b>: 14 files changed, 2 contracts updated','38 s',''],[0,'11:30',SYS,'synced <b>checkout-api</b> after a push to <b>main</b>: 23 files changed, 1 endpoint updated','41 s',''],[1,'02:00',SYS,'ran the daily sync of <b>3 repositories</b>: no changes','2 min 10 s',''],[2,'02:00',SYS,'ran the daily sync of <b>3 repositories</b> but couldn’t read <b>go.sum</b> in <b>orders-service</b>','2 min 02 s','a'],[3,'16:12','Sarah Reid','started a manual sync: the first full read of <b>3 repositories</b>','1 min 48 s','']],
  aws:[[0,'13:00',SYS,'scanned <b>4 accounts</b> and found <b>1,284 resources</b>, but CloudWatch was denied in <b>Production</b>','4 min 12 s','a'],[0,'07:00',SYS,'scanned <b>4 accounts</b> and found <b>1,281 resources</b>, but CloudWatch was denied in <b>Production</b>','4 min 03 s','a'],[1,'17:05','Oliver Fox','added the <b>Security</b> account and scanned it: no resources yet','1 min 30 s',''],[1,'13:00',SYS,'scanned <b>4 accounts</b> and found <b>1,279 resources</b>','3 min 58 s',''],[12,'10:40','John Smith','ran the first scan: <b>4 accounts</b> and <b>1,270 resources</b>','9 min 21 s','']]};
/* [permission, granted, note shown under the name (problems only)] */
const PERM5={github:[['Read repository contents, including source code and dependency files',1],['Read repository names, branches and languages',1],['Read open pull requests and show them on the Galaxy as pending changes',1],['Receive push and pull request webhooks so a sync starts when code changes',1],['Read GitHub Actions workflow runs to show deployments on workloads',0]],
  aws:[['Assume the read-only Syntroper role in every member account',1],['Read resources, tags and the relationships between them',1],['Read CloudWatch metrics for workload analytics',1,'Denied in Production · 2231 0098 4417'],['Read actual and estimated cost from Cost Explorer',1],['Read AWS Config history to show changes made outside Syntroper',0]]};
const AWS_LG='<svg width="34" height="21" viewBox="0 0 54 32" aria-hidden="true"><text x="4" y="19" font-size="23" font-family="Inter,Arial,sans-serif" font-weight="700" fill="currentColor">aws</text><path d="M3 23Q24 35 48 22" stroke="#FF9900" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 19l7 3-4 6" stroke="#FF9900" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const srcLogo=(k,n)=>n?'<span class="lg5" aria-hidden="true">'+(k==='aws'?AWS_LG:gh(26))+'</span>':'<span class="p-logo">'+LOGO[k]+'</span>';
const saveB=k=>B('Save','pri sv5',(SRC5[k].dirty?'':'disabled ')+'data-p171="s5save" data-arg="'+k+'"');
function dirty5(k){ const s=SRC5[k]; if(!s) return; s.dirty=true; if(card) card.querySelectorAll('.sv5').forEach(b=>b.disabled=false); }
/* FB219 (18 Dec, Hamza): repaint without jumping back to the top of the page */
function keep5(){ const sc=card&&card.querySelector('.p-scroll'), y=sc?sc.scrollTop:0; paint(false); const s2=card&&card.querySelector('.p-scroll'); if(s2) s2.scrollTop=y; }
/* FB219: Custom sync / scan schedule = start date + time, repeat every N hours/days/weeks/months, weekdays, end */
SRC5.github.cu={date:'2026-12-18',time:'02:00',rep:'d',every:1,days:[1,2,3,4,5],end:'never',until:'2027-03-31',count:10};
SRC5.aws.cu={date:'2026-12-18',time:'06:00',rep:'h',every:6,days:[1,2,3,4,5],end:'never',until:'2027-03-31',count:10};
const REP5=[['none','Does not repeat'],['h','Hourly'],['d','Daily'],['w','Weekly'],['m','Monthly']], UNIT5={h:['hour','hours'],d:['day','days'],w:['week','weeks'],m:['month','months']};
const DOW5=[[1,'Mo','Monday'],[2,'Tu','Tuesday'],[3,'We','Wednesday'],[4,'Th','Thursday'],[5,'Fr','Friday'],[6,'Sa','Saturday'],[0,'Su','Sunday']];
function runs5(c){ const p=String(c.date||'').split('-').map(Number), q=String(c.time||'00:00').split(':').map(Number); if(p.length<3||!p[0]) return {next:[],past:true};
  let t=new Date(p[0],p[1]-1,p[2],q[0]||0,q[1]||0); const n=Math.max(1,Math.round(+c.every)||1), out=[], until=c.end==='on'&&c.until?new Date(c.until+'T23:59'):null, cap=c.end==='after'?Math.max(1,+c.count||1):1e9;
  const mon=d=>{ const x=sd(d); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x; }, w0=mon(t);
  const okDay=x=>c.rep!=='w'||((c.days||[]).indexOf(x.getDay())>=0&&Math.floor(Math.round((mon(x)-w0)/864e5)/7)%n===0);
  let k=0, g=0;
  while(out.length<3&&g++<2000){ if(until&&t>until) break; if(okDay(t)){ k++; if(k>cap) break; if(t>=NOW) out.push(new Date(t)); }
    if(c.rep==='none') break;
    if(c.rep==='h') t.setHours(t.getHours()+n); else if(c.rep==='d') t.setDate(t.getDate()+n); else if(c.rep==='w') t.setDate(t.getDate()+1); else t.setMonth(t.getMonth()+n); }
  return {next:out,past:!out.length}; }
const hm5=d=>(d.getHours()+'').padStart(2,'0')+':'+(d.getMinutes()+'').padStart(2,'0');
function nx5(k){ const c=SRC5[k].cu, r=runs5(c);
  if(!r.next.length) return I('alert-triangle',14)+'<span>'+(c.rep==='none'?'This date and time have passed. Pick a later one.':'No runs left with this end date.')+'</span>';
  return I('clock',14)+'<span><b>Next '+(r.next.length>1?'runs':'run')+'</b> '+r.next.map(d=>DAY[d.getDay()]+' '+fmtD(d)+', '+hm5(d)).join(' · ')+'</span><span class="tz5">Karachi time (GMT+5)</span>'; }
function custom5(k){ const c=SRC5[k].cu, u=UNIT5[c.rep], n=Math.max(1,+c.every||1);
  let h='<div class="cu5" data-cu5="'+k+'"><div class="cu5g">'+
    '<div class="p-fld"><label for="cu5d'+k+'">Starts on</label><span class="p-in">'+'<input id="cu5d'+k+'" type="date" value="'+X(c.date)+'" data-cu5f="date"></span></div>'+
    '<div class="p-fld"><label for="cu5t'+k+'">At</label><span class="p-in">'+'<input id="cu5t'+k+'" type="time" value="'+X(c.time)+'" data-cu5f="time"></span></div>'+
    '<div class="p-fld"><label for="cu5r'+k+'">Repeat</label><span class="p-in sel5">'+I('refresh-cw-01',16)+'<select id="cu5r'+k+'" data-cu5f="rep">'+REP5.map(r=>'<option value="'+r[0]+'"'+(c.rep===r[0]?' selected':'')+'>'+r[1]+'</option>').join('')+'</select>'+I('chevron-down',16)+'</span></div>'+
    (u?'<div class="p-fld"><label for="cu5e'+k+'">Every</label><span class="p-in nb5"><input id="cu5e'+k+'" type="number" min="1" max="'+(c.rep==='h'?23:c.rep==='d'?31:c.rep==='w'?12:12)+'" value="'+n+'" data-cu5f="every"><span class="u5">'+(n===1?u[0]:u[1])+'</span></span></div>':'')+'</div>';
  if(c.rep==='w') h+='<div class="cu5r"><span class="cu5l">On</span><span class="dy5" role="group" aria-label="Days of the week">'+DOW5.map(d=>{ const on=(c.days||[]).indexOf(d[0])>=0; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+d[2]+'" data-p171="cu5day" data-arg="'+k+':'+d[0]+'">'+d[1]+'</button>'; }).join('')+'</span></div>';
  if(c.rep!=='none') h+='<div class="cu5r"><span class="cu5l">Ends</span>'+seg(k+':'+c.end,'cu5end',[['never','Never'],['on','On a date'],['after','After']].map(o=>[k+':'+o[0],o[1]]),'Ends')+
    (c.end==='on'?'<span class="p-in dt5">'+'<input type="date" value="'+X(c.until)+'" aria-label="End date" data-cu5f="until"></span>':'')+
    (c.end==='after'?'<span class="p-in nb5 sm6"><input type="number" min="1" max="999" value="'+(+c.count||1)+'" aria-label="Number of runs" data-cu5f="count"><span class="u5">runs</span></span>':'')+'</div>';
  return h+'<div class="nx5" aria-live="polite">'+nx5(k)+'</div></div>'; }
['input','change'].forEach(ev=>addEventListener(ev,e=>{ const t=e.target; if(!(t instanceof Element)||!t.dataset||!t.dataset.cu5f) return; const box=t.closest('[data-cu5]'); if(!box) return; const k=box.dataset.cu5, c=SRC5[k].cu, f=t.dataset.cu5f;
  c[f]=(f==='every'||f==='count')?Math.max(1,Math.round(+t.value)||1):t.value; dirty5(k);
  if(f==='rep'){ c.every=c.rep==='h'?6:1; keep5(); return; }
  if(f==='every'){ const u=UNIT5[c.rep], s=box.querySelector('[data-cu5f="every"]+.u5'); if(u&&s) s.textContent=c.every===1?u[0]:u[1]; }
  const nx=box.querySelector('.nx5'); if(nx) nx.innerHTML=nx5(k); },true));
function hist5(k){ let last=null, h='<div class="fd5 hs5">';
  SRCH5[k].forEach(r=>{ const d=new Date(NOW); d.setDate(d.getDate()-r[0]); if(r[0]!==last){ if(last!=null) h+='</div>'; last=r[0];
      h+='<div class="dh5">'+(r[0]===0?'Today':r[0]===1?'Yesterday':DAY[d.getDay()]+' '+fmtD(d))+'</div><div class="dg5">'; }
    const sys=r[2]===SYS;
    h+='<div class="ev5'+(r[5]?' at':'')+'"><div class="eh5"><span class="ea5">'+(sys?'<span class="p-av sy5">'+I('stars-02',16)+'</span>':avatar(r[2],32))+'<span class="eb5">'+I(r[5]?'alert-triangle':'refresh-cw-01',12)+'</span></span>'+
      '<div class="et5"><div class="es5"><b>'+X(r[2])+'</b> '+r[3]+'</div><div class="em5"><span>'+r[1]+'</span><span>Took '+r[4]+'</span>'+(r[5]?'<span class="tg5 wn">'+I('alert-triangle',12)+'Needs attention</span>':'')+'</div></div></div></div>'; });
  return h+'</div></div>'; }
PAGES.apps=function(){ const none=noCode();
  const cols=[[ck(),'w0'],['Source'],['Status'],['Type'],['Last sync'],['','r']];
  const rows=Object.keys(SRC5).map(k=>{ const s=SRC5[k];
    return '<tr class="rw5" data-r5="'+k+'" tabindex="0" aria-label="Open '+s.name+'"><td class="w0">'+ck()+'</td><td><div class="p-who">'+srcLogo(k)+'<span><b>'+s.name+'</b><small>'+(s.on?s.scope:'Last read '+s.last+' · snapshot kept')+'</small></span></div></td>'+
      '<td>'+(s.on?(k==='aws'?chipS(['warn','Needs attention']):chipS(['ok','Connected'])):chipS(['off','Disconnected']))+'</td><td>'+s.kind+'</td><td>'+(s.on?s.last:'Stopped')+'</td>'+
      '<td class="r" style="white-space:nowrap">'+(s.on?'':ACTB('Reconnect','sec','srcre',k))+more5('src:'+k,s.name)+'</td></tr>'; });
  return head('Sources','The tools Syntroper reads to map '+X(orgName())+'. Open a source to see what it reads and how it connects.',B(I('calendar',16)+'All time','sec')+B(I('filter-lines',16)+'Filters','sec')+srch('Search sources')+ACTB(I('plus',16)+'Add source','pri','addint'))+
    '<div class="p-box">'+(none?table(cols,[])+'<div class="p-empty"><span class="ei">'+I('database-01',22)+'</span><b>No sources connected yet</b><p>Connect GitHub, AWS or Azure so Syntroper can map your system.</p>'+ACTB(I('plus',16)+'Add source','pri','addint')+'</div>'
      :table(cols,rows))+pager()+'</div>'; };
TITLES.srcd='Source';
PAGES.srcd=function(){ const k=P.srck||'github', s=SRC5[k], gh5=k==='github';
  const T=gh5?[['overview','Overview'],['items','Repositories',s.repos.length],['perm','Permissions'],['hist','Sync history']]:[['overview','Overview'],['perm','Permissions'],['hist','Scan history']];
  const t=T.some(x=>x[0]===P.tab)?P.tab:'overview';
  const st=!s.on?chipS(['off','Disconnected']):gh5?chipS(['ok','Connected']):chipS(['warn','Needs attention']);
  let h='<button type="button" class="bk5" data-p171="go" data-arg="apps">'+I('arrow-left',16)+'Sources</button>'+
    '<div class="p-head sd5"><div class="tx"><div class="tt5">'+srcLogo(k,1)+'<span><span class="h15"><h1 tabindex="-1">'+(gh5?'GitHub':'Amazon Web Services')+'</h1>'+st+'</span><p>'+(gh5?'GitHub App on the <b>square-dev</b> organization · read only':'AWS Organization · management account <b>1515 6722 9428</b> · read only')+'</p></span></div></div>'+
    '<div class="p-acts">'+(s.on?ACTB(I('shield-tick',16)+'Test connection','sec','srctest',k)+ACTB(I('refresh-cw-01',16)+(gh5?'Sync now':'Scan now'),'sec','srcsync',k)+more5('srcd:'+k,s.name):ACTB('Reconnect','pri','srcre',k))+'</div></div>';
  if(!s.on) h+='<div class="note5 off">'+I('info-circle',16)+'<span><b>Disconnected '+X(s.offAt||'just now')+' by '+X(me())+'.</b> Syntroper stopped reading '+s.name+'. '+(s.keep===false?'Everything it read was deleted.':'The Galaxy keeps the last snapshot ('+s.last+'), marked as out of date.')+(k==='aws'&&!s.rm?' <b>The read-only role still exists in your AWS accounts</b> until you delete the Syntroper Integration StackSet.':'')+'</span></div>';
  h+=tabs5(t,'stab5',T,s.name);
  if(t==='overview'){
    if(gh5){
      h+='<div class="sk5w"><section class="c5"><div class="ch5"><b>Connection</b></div>'+
          kv('GitHub organization','<b>square-dev</b>',TOAST(I('link-external-01',16),'gh ic sm','Opens github.com/square-dev.','Open on GitHub'))+
          kv('Connected with','GitHub App · Syntroper')+kv('Installed by',X(s.by)+' · '+s.since)+kv('Installation ID','<span class="mono5">48210377</span>',copyB('Installation ID'))+
          kv('Webhooks','<span class="ok5">'+I('check-circle',14)+'Receiving</span><span>· last event 3 min ago</span>')+
          kv('Access tokens','None stored<small>GitHub issues a short-lived installation token every hour, limited to the repositories you picked.</small>')+'</section>'+
        '<section class="c5 set5" data-s5="github"><div class="ch5"><b>Settings</b><span class="sp"></span>'+saveB(k)+'</div>'+
          '<div class="f5"><label>Sync</label>'+seg(s.sync,'gsync',[['push','On every push'],['daily','Daily'],['manual','Manual'],['custom','Custom']],'Sync')+(s.sync==='custom'?custom5(k):'<small>On every push uses the GitHub webhook. Daily runs at 02:00 Karachi time.</small>')+'</div>'+
          '<div class="f5"><label for="g5b">Default branch</label><span class="p-in sel5">'+I('git-branch-01',16)+'<select id="g5b" data-s5f="branch">'+['main','develop','release'].map(b=>'<option'+(s.branch===b?' selected':'')+'>'+b+'</option>').join('')+'</select>'+I('chevron-down',16)+'</span><small>Used for repositories that don’t set their own branch.</small></div>'+
          '<div class="f5 rw"><span><label>Show open pull requests</label><small>Open PRs appear on the Galaxy as pending changes.</small></span>'+sw(s.prs,'gprs',null,'Show open pull requests')+'</div>'+
          '<div class="f5"><label for="g5i">Ignore paths</label><span class="p-in"><input id="g5i" data-s5f="ignore" value="'+X(s.ignore)+'"></span><small>Comma separated. Matching files are never read.</small></div></section></div>'; }
    else {
      h+='<div class="note5 warn">'+I('alert-triangle',16)+'<span><b>CloudWatch metrics can’t be read in Production.</b> Workload analytics stay empty for that account until the role gets CloudWatch read access. <button type="button" class="lk5" data-p171="stab5" data-arg="perm">See permissions</button></span></div>'+
        '<div class="sk5w"><section class="c5"><div class="ch5"><b>Connection</b></div>'+
          kv('Account type','Organization (management account)')+kv('Management account','<span class="mono5">1515 6722 9428</span>',copyB('Account ID'))+
          kv('Member accounts','Management, Production, UAT, Development')+
          kv('Deployed with','CloudFormation StackSet · <b>Syntroper Integration</b> · us-east-1')+
          kv('IAM role','<span class="mono5 tr5">arn:aws:iam::&lt;account&gt;:role/SyntroperReadOnly</span>',copyB('Role ARN'))+
          kv('External ID','<span class="mono5">'+(s.ext?'syn-7c1e94b2-a6f0-4f2a':'syn-••••••••-••••-4f2a')+'</span>','<span class="ac5">'+ACTB(I(s.ext?'eye-off':'eye',16),'gh ic sm','awsext')+copyB('External ID')+'</span>')+
          kv('Connected by',X(s.by)+' · '+s.since)+
          kv('Access keys','None stored<small>Syntroper assumes a read-only role in each account. The External ID proves the request comes from '+X(orgName())+'.</small>')+'</section>'+
        '<section class="c5 set5" data-s5="aws"><div class="ch5"><b>Settings</b><span class="sp"></span>'+saveB(k)+'</div>'+
          '<div class="f5"><label>Scan</label>'+seg(s.sched,'asched',[['6h','Every 6 hours'],['daily','Daily'],['manual','Manual'],['custom','Custom']],'Scan schedule')+(s.sched==='custom'?custom5(k):'')+'</div>'+
          '<div class="f5"><label>Regions</label><div class="chips5">'+s.regions.map(r=>'<span class="p-chip">'+r+'<button type="button" data-p171="areg" data-arg="'+r+'" aria-label="Remove '+r+'">'+I('x-close',12)+'</button></span>').join('')+'<button type="button" class="p-chip add5" data-p171="aregadd">'+I('plus',12)+'Add region</button></div><small>Only these regions are scanned. Global services (IAM, CloudFront, Route 53) are always read.</small></div>'+
          '<div class="f5 rw"><span><label>Add new member accounts automatically</label><small>The StackSet deploys the role to accounts that join the Organization.</small></span>'+sw(s.auto,'aauto',null,'Add new member accounts automatically')+'</div>'+
          '<div class="f5 rw"><span><label>Rotate External ID</label><small>Creates a new ID. You then update the StackSet parameter in AWS within 24 hours.</small></span>'+TOAST(I('refresh-cw-05',16)+'Rotate','sec','New External ID created. Update the Syntroper Integration StackSet within 24 hours.')+'</div></section></div>'; } }
  if(t==='items'&&gh5){
    h+='<div class="tb5"><span class="p-mut">Repository access is chosen on GitHub. Syntroper reads only what the app can see.</span><span class="sp"></span>'+TOAST(I('link-external-01',16)+'Manage on GitHub','sec','Opens github.com › square-dev › Settings › GitHub Apps › Syntroper.')+'</div>'+
      table([['Repository'],['Branch'],['Language'],['Last sync'],['Status'],['','r']],s.repos.map((r,i)=>'<tr><td><div class="p-who"><span class="ib5">'+I('git-branch-01',16)+'</span><span><b>'+r[0]+'</b><small>square-dev/'+r[0]+'</small></span></div></td>'+
        '<td><span class="p-in sm5 sel5"><select aria-label="Branch for '+r[0]+'"><option>'+r[1]+'</option><option>develop</option></select>'+I('chevron-down',14)+'</span></td><td>'+r[2]+'</td><td>'+r[3]+'</td>'+
        '<td>'+(r[4]==='ok'?chipS(['ok','Synced']):chipS(['warn','go.sum not read']))+'</td><td class="r">'+more5('repo:'+i,r[0])+'</td></tr>'));
  }
  if(t==='perm'){
    h+='<div class="tb5"><span class="p-mut">What Syntroper is allowed to read. '+(gh5?'Changes are applied to the GitHub App on the next sync.':'Changes update the Syntroper Integration StackSet.')+'</span><span class="sp"></span>'+saveB(k)+'</div>'+
      '<div class="pm5">'+PERM5[k].map((p,i)=>'<div class="pr5r"><span><b>'+p[0]+'</b>'+(p[2]?'<small class="wn5">'+I('alert-triangle',12)+p[2]+'</small>':'')+'</span>'+sw(p[1],'s5perm',k+':'+i,p[0])+'</div>').join('')+'</div>';
    if(!gh5) h+='<div class="note5 warn">'+I('alert-triangle',16)+'<span><b>Fix CloudWatch in Production:</b> in the management account open CloudFormation › StackSets › Syntroper Integration › Edit StackSet details, keep the template, and set <span class="mono5">EnableCloudWatch</span> to <b>true</b>. The change rolls out to every account in about 5 minutes. '+TOAST('Open StackSets in AWS','lk5','Opens the AWS Console in a new tab.')+'</span></div>'; }
  if(t==='hist') h+=hist5(k);
  return h; };
/* settings fields that don't repaint: typing or picking enables Save */
['input','change'].forEach(ev=>addEventListener(ev,e=>{ const t=e.target; if(!(t instanceof Element)) return; const sec=t.closest('.set5[data-s5]'); if(!sec) return; const k=sec.dataset.s5, f=t.dataset&&t.dataset.s5f; if(f) SRC5[k][f]=t.value; dirty5(k); },true));

/* test connection: checks run one by one */
function testDlg(k){ dlgClose(); const gh5=k==='github';
  const C=gh5?[['Reach GitHub','api.github.com answered in 182 ms','ok'],['Installation token','Issued, expires in 60 min','ok'],['Repository access','3 of 3 repositories readable','ok'],['Webhook delivery','Last event 3 min ago','ok']]
    :[['Assume role in management account','SyntroperReadOnly · 1515 6722 9428','ok'],['Assume role in member accounts','Production, UAT, Development','ok'],['Read resources','ReadOnlyAccess in 4 of 4 accounts','ok'],['Read CloudWatch metrics','AccessDenied in Production (2231 0098 4417)','warn'],['Read cost data','Cost Explorer in the management account','ok']];
  dlg=document.createElement('div'); dlg.className='p171dlg d5'; dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true'); dlg.setAttribute('aria-label','Test connection');
  dlg.innerHTML='<div class="pn"><div class="dh"><h3>Test '+(gh5?'GitHub':'AWS')+' connection</h3><span class="sp"></span><button type="button" class="p-btn ic gh" data-p171="dclose" aria-label="Close">'+I('x-close',18)+'</button></div>'+
    '<div class="tc5">'+C.map((c,i)=>'<div class="tci5" data-i="'+i+'"><span class="tic5">'+I('loading-02',16)+'</span><span><b>'+c[0]+'</b><small>Waiting…</small></span></div>').join('')+'</div>'+
    '<div class="tcr5" aria-live="polite"></div><div class="b-da">'+ACTB('Close','sec','dclose')+'</div></div>';
  document.body.appendChild(dlg); requestAnimationFrame(()=>dlg&&dlg.classList.add('in'));
  const me5=dlg; C.forEach((c,i)=>{ setTimeout(()=>{ if(dlg!==me5) return; const r=me5.querySelector('.tci5[data-i="'+i+'"]'); if(!r) return; r.classList.add(c[2]); r.querySelector('.tic5').innerHTML=(c[2]==='ok'?I('check',12):I('alert-triangle',16)); r.querySelector('small').textContent=c[1];
    if(i===C.length-1){ const w=C.filter(x=>x[2]!=='ok').length; me5.querySelector('.tcr5').innerHTML=w?'<div class="note5 warn">'+I('alert-triangle',16)+'<span><b>Connected, with 1 warning.</b> Everything except CloudWatch metrics in Production works. '+ACTB('See how to fix it','lk5','tcfix',k)+'</span></div>':'<div class="note5 ok">'+I('check-circle',16)+'<span><b>All checks passed.</b> Syntroper can read everything it needs.</span></div>'; } },500+i*520); }); }

/* disconnect: what stops → what to keep → remove access on the provider side → confirm → result */
function discDlg(k){ dlgClose(); const s=SRC5[k], gh5=k==='github'; if(!P.dc||P.dc.k!==k) P.dc={k,step:0,keep:true,un:true,later:false,typed:''}; const D=P.dc;
  const steps=['What stops','Your data','Remove access','Confirm'];
  dlg=document.createElement('div'); dlg.className='p171dlg d5 dc5'; dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true'); dlg.setAttribute('aria-label','Disconnect '+s.name);
  let b='';
  if(D.step<4) b+='<ol class="sp5">'+steps.map((x,i)=>'<li class="'+(i<D.step?'dn':i===D.step?'on':'')+'"><i>'+(i<D.step?I('check',12):i+1)+'</i>'+x+'</li>').join('')+'</ol>';
  if(D.step===0){
    const L=gh5?[['refresh-cw-01','Syncing stops','3 repositories stop syncing. Scheduled and push-triggered syncs are cancelled.'],['atom-01','The Galaxy stops updating','9 bounded contexts, 100 contracts and 46 use case specs read from code stay as they are now.'],['users-01','Teams lose live code context','Checkout, Payments and Platform see “last synced 12 min ago” in chat answers.'],['git-branch-01','Pull requests disappear','Open PRs are no longer shown as pending changes.']]
      :[['refresh-cw-01','Scans stop','4 accounts in 3 regions stop being scanned. The 6-hourly schedule is cancelled.'],['cloud-01','Workloads freeze','42 workloads and 1,284 resources keep their last known state, marked as out of date.'],['zap','Cost and analytics stop','Actual cost and CloudWatch analytics are no longer collected.'],['dataflow-03','Deployments stop reporting','Pipelines that report to Syntroper keep running but nothing is recorded.']];
    b+='<p class="ds5">Disconnecting '+(gh5?'GitHub':'AWS')+' affects everyone in '+X(orgName())+'. Here is what changes.</p><div class="im5">'+L.map(x=>'<div><span class="ii5">'+I(x[0],16)+'</span><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></div>').join('')+'</div>';
    b+='<div class="b-da"><span class="fx5">'+I('lock-01',14)+'Only owners and admins can disconnect. It is recorded in Activity.</span>'+ACTB('Cancel','gh','dclose')+ACTB('Continue','pri','dcgo','1')+'</div>'; }
  if(D.step===1){
    b+='<p class="ds5">What should happen to what Syntroper has already read from '+(gh5?'GitHub':'AWS')+'?</p><div class="op5" role="radiogroup" aria-label="Your data">'+
      '<button type="button" role="radio" aria-checked="'+D.keep+'" class="'+(D.keep?'on':'')+'" data-p171="dckeep" data-arg="1"><i></i><span><b>Keep the last snapshot <em>Recommended</em></b><small>Everything stays visible and read-only, marked as out of date. Reconnecting picks up where it left off.</small></span></button>'+
      '<button type="button" role="radio" aria-checked="'+!D.keep+'" class="'+(!D.keep?'on':'')+'" data-p171="dckeep" data-arg="0"><i></i><span><b>Delete everything read from '+(gh5?'GitHub':'AWS')+'</b><small>'+(gh5?'Removes 9 bounded contexts, 100 contracts and 46 use case specs. Comments and stories that point at them lose their link.':'Removes 42 workloads, 1,284 resources and their cost history.')+' This can’t be undone.</small></span></button></div>'+
      '<div class="b-da">'+ACTB('Back','gh','dcgo','0')+ACTB('Continue','pri','dcgo','2')+'</div>'; }
  if(D.step===2){
    if(gh5) b+='<p class="ds5">Disconnecting stops Syntroper from using GitHub. The Syntroper app stays installed on <b>square-dev</b> unless it is removed there too.</p>'+
      '<label class="ck5"><input type="checkbox" data-p171="dcun" '+(D.un?'checked':'')+'><span><b>Also uninstall the Syntroper app from square-dev</b><small>Syntroper does this for you. You need to be an owner of the GitHub organization.</small></span></label>'+
      (D.un?'':'<div class="hw5"><b>To remove it yourself on GitHub</b><ol><li>Open <b>github.com/organizations/square-dev/settings/installations</b></li><li>Next to <b>Syntroper</b>, choose <b>Configure</b></li><li>Scroll to <b>Danger zone</b> and choose <b>Uninstall</b></li></ol>'+TOAST(I('link-external-01',16)+'Open GitHub settings','sec','Opens GitHub in a new tab.')+'</div>');
    else b+='<p class="ds5">Syntroper only has read access, so it can’t delete its own role. To remove access completely, delete the StackSet in your management account. You can do it now or after disconnecting.</p>'+
      '<div class="hw5"><b>In AWS · management account 1515 6722 9428 · us-east-1</b><ol><li>Open <b>CloudFormation › StackSets</b> and select <b>Syntroper Integration</b></li><li>Choose <b>Actions › Delete stacks from StackSet</b>, set deployment targets to <b>Deploy to organization</b>, and submit</li><li>When all 4 stack instances are deleted, choose <b>Actions › Delete StackSet</b></li></ol>'+TOAST(I('link-external-01',16)+'Open StackSets in AWS','sec','Opens the AWS Console in a new tab.')+'</div>'+
      '<label class="ck5"><input type="checkbox" data-p171="dclater" '+(D.later?'checked':'')+'><span><b>I’ll delete the StackSet later</b><small>Syntroper checks once a day and tells you when the role is gone from every account.</small></span></label>';
    b+='<div class="b-da">'+ACTB('Back','gh','dcgo','1')+ACTB('Continue','pri','dcgo','3')+'</div>'; }
  if(D.step===3){ const word=gh5?'square-dev':'1515 6722 9428', ok=D.typed.trim()===word;
    b+='<p class="ds5">When you disconnect '+(gh5?'GitHub':'AWS')+':</p><ul class="sl5">'+[['refresh-cw-01',gh5?'Syncing stops for 3 repositories':'Scans stop for 4 accounts in 3 regions'],D.keep?['archive','The last snapshot stays visible, read-only and marked as out of date']:['trash-01','Everything read from '+(gh5?'GitHub':'AWS')+' is deleted. This can’t be undone.'],gh5?(D.un?['x-circle','Syntroper uninstalls its app from square-dev']:['info-circle','The Syntroper app stays installed on square-dev until you remove it']):(D.later?['clock','You delete the Syntroper Integration StackSet later']:['info-circle','You delete the Syntroper Integration StackSet now'])].map(x=>'<li>'+I(x[0],16)+'<span>'+x[1]+'</span></li>').join('')+'</ul>'+
      '<div class="f5"><label for="dc5in">Type <b class="mono5">'+word+'</b> to confirm</label><span class="p-in"><input id="dc5in" autocomplete="off" value="'+X(D.typed)+'" data-dc5="1"></span></div>'+
      '<div class="b-da">'+ACTB('Back','gh','dcgo','2')+B('Disconnect '+(gh5?'GitHub':'AWS'),'pri b-danger dcok5',(ok?'':'disabled ')+'data-p171="dcdo"')+'</div>'; }
  if(D.step===4){
    const R=gh5?[['ok','Syncing stopped','No more scheduled or push syncs'],['ok','Installation token revoked','Syntroper can no longer call GitHub'],D.un?['ok','Uninstalled from square-dev','The app is gone from GitHub']:['warn','Still installed on square-dev','Uninstall it in GitHub settings'],D.keep?['ok','Snapshot kept','Read-only, marked as out of date']:['ok','Data deleted','9 contexts, 100 contracts, 46 specs']]
      :[['ok','Scans stopped','4 accounts, 3 regions'],['ok','Role no longer used','Syntroper stopped assuming SyntroperReadOnly'],['run','Waiting for the StackSet','We check once a day and tell you when it’s gone'],D.keep?['ok','Snapshot kept','Read-only, marked as out of date']:['ok','Data deleted','42 workloads, 1,284 resources']];
    b+='<div class="dn5"><span class="ib5 big">'+srcLogo(k)+'</span><h4>'+(gh5?'GitHub':'AWS')+' is disconnected</h4><p>'+X(orgName())+' members were notified in Activity.</p></div><div class="tc5">'+R.map(r=>'<div class="tci5 '+r[0]+'"><span class="tic5">'+(r[0]==='ok'?I('check',12):I(r[0]==='warn'?'alert-triangle':'clock',16))+'</span><span><b>'+r[1]+'</b><small>'+r[2]+'</small></span></div>').join('')+'</div>'+
      '<div class="b-da">'+(!gh5?ACTB(I('refresh-cw-01',16)+'Check now','sec','dccheck'):'')+ACTB('Done','pri','dcend')+'</div>'; }
  dlg.innerHTML='<div class="pn"><div class="dh">'+(D.step<4?'<h3>Disconnect '+(gh5?'GitHub':'AWS')+'</h3>':'<h3>&nbsp;</h3>')+'<span class="sp"></span><button type="button" class="p-btn ic gh" data-p171="dclose" aria-label="Close">'+I('x-close',18)+'</button></div>'+b+'</div>';
  document.body.appendChild(dlg); dlg.classList.add('in'); const i=dlg.querySelector('#dc5in'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } }
addEventListener('input',e=>{ const t=e.target; if(!(t instanceof HTMLInputElement)||!t.dataset.dc5||!P.dc) return; P.dc.typed=t.value; const w=P.dc.k==='github'?'square-dev':'1515 6722 9428', b=dlg&&dlg.querySelector('.dcok5'); if(b) b.disabled=t.value.trim()!==w; },true);
const openRow=(t,e)=>{ const r=t.closest('.p171 tr.rw5'); if(!r||t.closest('button,input,select,label,a')) return; e.preventDefault(); e.stopPropagation(); P.srck=r.dataset.r5; P.page='srcd'; P.tab='overview'; paint(true); };
addEventListener('click',e=>{ if(e.target instanceof Element) openRow(e.target,e); },true);
addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target instanceof Element) openRow(e.target,e); },true);

/* ================= 2 · Activity ================= */
const CAT={code:['Code','git-branch-01'],cloud:['Cloud','cloud-01'],galaxy:['Galaxy','atom-01'],comments:['Comments','message-text-square-01'],people:['People & teams','users-01'],access:['Access & security','shield-tick'],sources:['Sources','database-01'],billing:['Billing','credit-card-02']};
/* [days ago, time, who, category, sentence, team, business system, changes, flags (m = mentions you, a = needs attention)] */
const EV=[
  [0,'14:08','Oliver Fox','code','merged pull request <b>#482 Add retry to refunds</b> in <b>payment-worker</b>','Payments','Square',[['Contract RefundRequested','v2','v3'],['Use case spec Refund order','4 steps','6 steps'],['Files','—','6 changed, +184 −41']],''],
  [0,'13:52',SYS,'sources','finished syncing <b>GitHub · square-dev</b>: 14 files changed, 2 contracts updated','Platform','Square',null,''],
  [0,'13:30','Priya Nair','comments','mentioned <b>you</b> on <b>Complete Checkout · step 4</b>: “Can we confirm the tax call is idempotent?”','Checkout','Square',null,'m'],
  [0,'12:10','Sarah Reid','people','added <b>Maya Chen</b> and <b>Leo Grant</b> to <b>Checkout</b>','Checkout','',[['Members','6','8']],''],
  [0,'11:45','Daniel Kim','cloud','changed <b>snt-ui-cluster-snt-ui-service</b> in <b>Prod · ap-southeast-2</b>','Platform','Square',[['Desired tasks','2','4'],['CPU units','512','1024'],['Memory','1 GB','2 GB']],''],
  [0,'10:02','John Smith','access','changed <b>Sara Ahmed</b>’s role from <b>Member</b> to <b>Admin</b>','','',[['Role','Member','Admin']],''],
  [0,'09:15',SYS,'cloud','found a change made outside Syntroper in <b>Prod</b>: security group <b>sg-0a91 checkout-alb</b> now allows port 22 from anywhere','Checkout','Square',[['Inbound rule','—','22/tcp from 0.0.0.0/0'],['Changed in','—','AWS Console by role AdminSSO']],'a'],
  [1,'18:40','Maya Chen','galaxy','accepted use case spec <b>Create Cart</b>','Checkout','Square',[['Status','In review','Accepted']],''],
  [1,'17:05','Oliver Fox','sources','added account <b>Security · 4410 2231 9087</b> to AWS','Security','',null,''],
  [1,'16:20','John Smith','comments','replied to <b>Priya Nair</b> on <b>Payments · Authorize payment</b>','Payments','Square',null,''],
  [1,'15:00','Leo Grant','access','signed in from a new device: <b>Safari on iPhone · Lahore, PK</b>','','',null,'a'],
  [1,'11:30','Daniel Kim','code','pushed <b>8 commits</b> to <b>checkout-api/main</b>','Checkout','Square',[['POST /cart/items body','{ sku, qty }','{ sku, qty, giftWrap }'],['Files','—','23 changed, +412 −96']],''],
  [1,'10:12','Priya Nair','galaxy','renamed bounded context <b>Promotions</b> to <b>Pricing &amp; Promotions</b>','Payments','Square',[['Name','Promotions','Pricing & Promotions']],''],
  [2,'19:22','Sara Ahmed','billing','bought <b>10,000 AI credits</b> for <b>$20.00</b>','','',[['Credits left','6,580','16,580']],''],
  [2,'16:48','Oliver Fox','people','created team <b>Fraud and risk</b> under <b>Checkout</b>','Checkout','',null,''],
  [2,'14:03',SYS,'code','flagged <b>OrderPlaced v3</b> as a breaking change for <b>3 consumers</b>','Checkout','Square',[['Field order.discountCode','present','removed'],['Consumers','—','Shipping, Loyalty, Analytics']],'am'],
  [2,'09:41','John Smith','access','invited <b>leo@syntroper.com</b> as <b>Viewer</b>','','',null,''],
  [3,'17:30','Maya Chen','galaxy','recorded the story <b>How an order flows end to end</b>','Checkout','Square',null,''],
  [3,'13:12','Daniel Kim','cloud','deployed <b>v14</b> of <b>snt-webapp</b> to <b>UAT</b>','Platform','Square',[['Version','v13','v14'],['Pipeline','—','GitHub Actions · 6 min 12 s']],''],
  [3,'10:00','Sarah Reid','sources','changed the GitHub sync from <b>Daily</b> to <b>On every push</b>','Platform','',[['Sync','Daily','On every push']],''],
  [4,'15:15','Priya Nair','comments','mentioned <b>you</b> in <b>Refund order</b>: “John, does the new flow need a design?”','Payments','Square',null,'m'],
  [4,'11:20','John Smith','billing','changed the plan to <b>Founding Live Context · Monthly</b>','','',[['Plan','Free','Founding Live Context']],''],
  [5,'16:30','Oliver Fox','access','turned on <b>two-step verification</b> for everyone in '+X(orgName()),'','',[['Two-step verification','Optional','Required']],''],
  [6,'12:00',SYS,'sources','couldn’t read CloudWatch metrics in <b>Production · 2231 0098 4417</b>: access denied','Platform','',null,'a'],
  [8,'10:30','Sara Ahmed','people','moved team <b>Search</b> from <b>Platform</b> to <b>Storefront</b>','Storefront','',[['Parent team','Platform','Storefront']],''],
  [9,'09:00','Daniel Kim','code','connected the repository <b>shipping-rates</b>','Platform','Square',null,''],
  [12,'14:44','John Smith','sources','connected <b>AWS Organization · 4 accounts</b>','Platform','',null,''],
  [20,'11:11','Leo Grant','people','joined '+X(orgName()),'','',null,'']].map((e,i)=>{ const d=new Date(NOW); d.setDate(d.getDate()-e[0]); const hm=e[1].split(':'); d.setHours(+hm[0],+hm[1],0,0);
    return {i,d,who:e[2],cat:e[3],tx:e[4],team:e[5],sys:e[6],ch:e[7],m:e[8].indexOf('m')>=0,a:e[8].indexOf('a')>=0}; });
const AF={tab:'all',q:'',cats:new Set(),ppl:new Set(),teams:new Set(),from:null,to:null,preset:'all',t0:'00:00',t1:'23:59',open:new Set([0])};
const PRESETS=[['all','All time'],['today','Today'],['yday','Yesterday'],['7','Last 7 days'],['30','Last 30 days'],['month','This month']];
function presetRange(k){ const t=sd(NOW); if(k==='today') return [t,t]; if(k==='yday'){ const y=new Date(t); y.setDate(y.getDate()-1); return [y,y]; }
  if(k==='7'||k==='30'){ const f=new Date(t); f.setDate(f.getDate()-(+k-1)); return [f,t]; } if(k==='month') return [new Date(t.getFullYear(),t.getMonth(),1),t]; return [null,null]; }
function evOk(e,skip){ if(AF.tab==='m'&&!e.m) return false; if(AF.tab==='a'&&!e.a) return false;
  if(skip!=='cat'&&AF.cats.size&&!AF.cats.has(e.cat)) return false; if(skip!=='ppl'&&AF.ppl.size&&!AF.ppl.has(e.who)) return false; if(skip!=='team'&&AF.teams.size&&!AF.teams.has(e.team)) return false;
  if(AF.from){ const a=new Date(AF.from), hm=AF.t0.split(':'); a.setHours(+hm[0],+hm[1]); if(e.d<a) return false; }
  if(AF.to){ const b=new Date(AF.to), hm=AF.t1.split(':'); b.setHours(+hm[0],+hm[1],59); if(e.d>b) return false; }
  if(AF.q){ const q=AF.q.toLowerCase(); if((e.who+' '+e.tx.replace(/<[^>]+>/g,'')+' '+e.team+' '+CAT[e.cat][0]).toLowerCase().indexOf(q)<0) return false; }
  return true; }
const dateLbl=()=>{ if(AF.preset!=='custom') return (PRESETS.find(p=>p[0]===AF.preset)||PRESETS[0])[1]; if(!AF.from) return 'All time'; return fmtD(AF.from)+(AF.to&&!sameD(AF.from,AF.to)?' – '+fmtD(AF.to):'')+(AF.t0!=='00:00'||AF.t1!=='23:59'?' · '+AF.t0+'–'+AF.t1:''); };
const fBtn=(key,ic,lbl,n)=>'<button type="button" class="p-btn sec fb5'+(n?' on':'')+'" data-p171="af" data-arg="'+key+'" aria-haspopup="'+(key==='date'?'dialog':'menu')+'" aria-expanded="false">'+I(ic,16)+lbl+(n?'<span class="fn5">'+n+'</span>':'')+I('chevron-down',14)+'</button>';
function evRow(e){ const c=CAT[e.cat], sys=e.who===SYS;   /* FB213: one-time information, not clickable; meta = time + tags */
  return '<div class="ev5'+(e.a?' at':'')+'"><div class="eh5">'+
    '<span class="ea5">'+(sys?'<span class="p-av sy5">'+I('stars-02',16)+'</span>':avatar(e.who,32))+'<span class="eb5">'+I(c[1],12)+'</span></span>'+
    '<div class="et5"><div class="es5"><b>'+X(sys?SYS:e.who)+'</b> '+e.tx+'</div><div class="em5"><span>'+(e.d.getHours()+'').padStart(2,'0')+':'+(e.d.getMinutes()+'').padStart(2,'0')+'</span>'+
      (e.m?'<span class="tg5">'+I('at-sign',12)+'Mentions you</span>':'')+(e.a?'<span class="tg5 wn">'+I('alert-triangle',12)+'Needs attention</span>':'')+'</div></div></div></div>'; }
PAGES.activity=function(){
  const L=EV.filter(e=>evOk(e)), nm=EV.filter(e=>e.m).length, na=EV.filter(e=>e.a).length;
  const fil=AF.cats.size+AF.ppl.size+AF.teams.size+(AF.preset!=='all'?1:0)+(AF.q?1:0);
  let h=head('Activity','Every change across '+X(orgName())+': code, cloud, the Galaxy, people and access.',ACTB(I('download-01',16)+'Export CSV','sec','afx'))+
    tabs5(AF.tab,'atab',[['all','All activity',EV.length],['m','Mentions',nm],['a','Needs attention',na]],'Activity')+
    '<div class="fl5"><label class="p-in srch q5">'+I('search-sm',16)+'<input type="search" placeholder="Search people, repositories, items" aria-label="Search activity" value="'+X(AF.q)+'" data-a5q="1"></label><span class="sp"></span>'+(fil?'<button type="button" class="p-btn gh" data-p171="aclr">Clear all</button>':'')+   /* FB233: filters on the far right */
      fBtn('date','calendar',X(dateLbl()),0)+fBtn('cat','filter-lines','Type',AF.cats.size)+fBtn('ppl','user-01','People',AF.ppl.size)+fBtn('team','users-01','Team',AF.teams.size)+'</div>';
  const chips=[...AF.cats].map(c=>['cat',c,CAT[c][0]]).concat([...AF.ppl].map(p=>['ppl',p,p]),[...AF.teams].map(t=>['team',t,t+' team']));
  if(chips.length) h+='<div class="chips5 ac5">'+chips.map(c=>'<span class="p-chip">'+X(c[2])+'<button type="button" data-p171="arm" data-arg="'+c[0]+'|'+X(c[1])+'" aria-label="Remove filter '+X(c[2])+'">'+I('x-close',12)+'</button></span>').join('')+'</div>';
  /* FB213: summary row removed */
  if(!L.length) return h+'<div class="p-empty"><span class="ei">'+I('activity',22)+'</span><b>Nothing matches these filters</b><p>Try a longer date range or fewer filters.</p>'+ACTB('Clear all filters','sec','aclr')+'</div>';
  let last=null; h+='<div class="fd5">';
  L.forEach(e=>{ const k=sd(e.d).getTime(); if(k!==last){ if(last!=null) h+='</div>'; last=k; const dd=Math.round((sd(NOW)-sd(e.d))/864e5);
    h+='<div class="dh5">'+(dd===0?'Today':dd===1?'Yesterday':DAY[e.d.getDay()]+' '+fmtD(e.d))+'<span>'+L.filter(x=>sd(x.d).getTime()===k).length+'</span></div><div class="dg5">'; }
    h+=evRow(e); });
  return h+'</div></div>'; };
function dpHTML(){ const v=AF.view||new Date(NOW.getFullYear(),NOW.getMonth(),1), y=v.getFullYear(), m=v.getMonth(), first=new Date(y,m,1), off=(first.getDay()+6)%7, n=new Date(y,m+1,0).getDate();
  const D=AF.dr||{from:AF.from,to:AF.to}; let cells='';
  for(let i=0;i<off;i++) cells+='<span></span>';
  for(let d=1;d<=n;d++){ const dt=new Date(y,m,d), fut=dt>sd(NOW), a=D.from&&sameD(dt,D.from), b=D.to&&sameD(dt,D.to), inR=D.from&&D.to&&dt>D.from&&dt<D.to;
    cells+='<button type="button" class="dd5'+(a||b?' sel':'')+(inR?' rg':'')+(a&&D.to&&!b?' st':'')+(b&&D.from&&!a?' en':'')+(sameD(dt,NOW)?' td':'')+'" '+(fut?'disabled':'')+' data-p171="dpd" data-arg="'+y+'-'+m+'-'+d+'">'+d+'</button>'; }
  return '<div class="dp5"><div class="pr5">'+PRESETS.map(p=>'<button type="button" class="row5'+((AF.dr?AF.dr.preset:AF.preset)===p[0]?' on':'')+'" data-p171="dpp" data-arg="'+p[0]+'"><span class="nm">'+p[1]+'</span></button>').join('')+'<button type="button" class="row5'+((AF.dr?AF.dr.preset:AF.preset)==='custom'?' on':'')+'" data-p171="dpp" data-arg="custom"><span class="nm">Custom range</span></button></div>'+
    '<div class="cl5"><div class="cm5"><button type="button" class="p-btn ic sm gh" data-p171="dpm" data-arg="-1" aria-label="Previous month">'+I('chevron-left',16)+'</button><b>'+MONL[m]+' '+y+'</b><button type="button" class="p-btn ic sm gh" data-p171="dpm" data-arg="1" aria-label="Next month" '+(y===NOW.getFullYear()&&m===NOW.getMonth()?'disabled':'')+'>'+I('chevron-right',16)+'</button></div>'+
    '<div class="cw5">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="cd5">'+cells+'</div>'+
    '<div class="ti5"><label><span>From</span><span class="p-in"><input type="time" value="'+(AF.dr?AF.dr.t0:AF.t0)+'" data-a5t="0" aria-label="From time"></span></label><label><span>To</span><span class="p-in"><input type="time" value="'+(AF.dr?AF.dr.t1:AF.t1)+'" data-a5t="1" aria-label="To time"></span></label></div>'+
    '<div class="dpf5"><span class="p-mut">'+(D.from?fmtD(D.from)+(D.to&&!sameD(D.from,D.to)?' – '+fmtD(D.to):'')+' '+NOW.getFullYear():'Pick a start day')+'</span><span class="sp"></span>'+ACTB('Cancel','gh','dpx')+ACTB('Apply','pri','dpok')+'</div></div></div>'; }
function dpOpen(btn){ if(!AF.dr) AF.dr={from:AF.from,to:AF.to,preset:AF.preset,t0:AF.t0,t1:AF.t1}; m5Open(btn,dpHTML(),'dpw5 left'); }
function dpRedraw(){ if(M5&&M5.classList.contains('dpw5')){ const s=M5.scrollTop; M5.innerHTML=dpHTML(); M5.scrollTop=s; } }
addEventListener('input',e=>{ const t=e.target; if(!(t instanceof HTMLInputElement)) return;
  if(t.dataset.a5q){ AF.q=t.value; clearTimeout(AF.qt); AF.qt=setTimeout(()=>{ paint(false); const i=card&&card.querySelector('[data-a5q]'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },180); }
  if(t.dataset.a5t!=null&&AF.dr){ AF.dr[t.dataset.a5t==='0'?'t0':'t1']=t.value||(t.dataset.a5t==='0'?'00:00':'23:59'); AF.dr.preset='custom'; if(!AF.dr.from){ AF.dr.from=sd(NOW); AF.dr.to=sd(NOW); } } },true);
addEventListener('keydown',e=>{ const t=e.target; if((e.key==='Enter'||e.key===' ')&&t instanceof Element&&t.matches('.eh5[data-p171]')){ e.preventDefault(); t.click(); } },true);

/* ================= 3 · My profile ================= */
const PF={tfa:true,tz:'Asia/Karachi',open:false};
const ORGS5=()=>{ const sp=safe(()=>SPACES,[])||[]; const R=[['Member','Payments','2 Nov 2026','SSO · Okta'],['Admin','Design','20 Nov 2026','Google'],['Viewer','—','3 Dec 2026','Google']]; let k=0;
  return (sp.length?sp:[{name:'Square',cur:true}]).slice(0,4).map(s=>{ const r=s.cur?['Owner','Checkout, Platform','14 Oct 2026','Google']:s.personal?['Owner','—','14 Oct 2026','Google']:R[(k++)%R.length];
    return {s,name:s.name,cur:!!s.cur,role:r[0],teams:r[1],joined:r[2],sso:r[3],personal:!!s.personal}; }).sort((a,b)=>(b.cur-a.cur)||(a.personal-b.personal)); };
const orgAv=o=>{ if(typeof spaceAv==='function'){ try{ return spaceAv(o.s,28); }catch(e){} } return '<span class="p-av" style="width:28px;height:28px">'+X(initials(o.name))+'</span>'; };
PAGES.profile=function(){ const O=ORGS5(), on=O.filter(o=>!o.personal).length;
  const sec=(t,sub,body,acts)=>'<section class="c5 pc5"><div class="ch5"><span><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="sp"></span>'+(acts||'')+'</div>'+body+'</section>';
  let h=head('My account','Your personal account. It is the same in every organization you belong to.',TOAST('Save changes','pri','Profile saved. It updates in all '+O.length+' organizations.'));
  h+='<div class="hero5">'+avatar(me(),72)+'<div class="hx5"><b>'+X(me())+'</b><span>'+X(mail())+'</span></div><span class="sp"></span>'+
    TOAST(I('upload-01',16)+'Change photo','sec','Choose a PNG or JPG under 2 MB.')+TOAST('Remove','gh','Photo removed.')+'</div>';
  if(!PF.noteOff) h+='<div class="note5 n233">'+I('info-circle',16)+'<span><b>One profile, every organization.</b> Name, photo, time zone, sign-in and security apply in '+O.map(o=>X(o.name)).join(', ')+'. Roles and teams are set by each organization’s admins.</span>'+ACTB('Got it','sec sm','note233')+'</div>';
  h+=sec('Personal details','Shown to people in all your organizations.',
    '<div class="p-grid3 g233"><div class="p-fld"><label for="p5n">Full name</label><span class="p-in"><input id="p5n" value="'+X(me())+'"></span></div>'+
    '<div class="p-fld"><label for="p5j">Job title</label><span class="p-in"><input id="p5j" value="Product designer"></span></div><div class="p-fld"><label for="p5e">Email</label><span class="p-in ro">'+I('mail-01',16)+'<input id="p5e" value="'+X(mail())+'" readonly>'+TOAST('Change','gh sm5','We’ll send a link to the new address.')+'</span></div></div>'+
    '<div class="p-grid2 g233"><div class="p-fld"><label for="p5tz">Time zone</label><span class="p-in">'+I('globe-01',16)+'<select id="p5tz"><option>(GMT+05:00) Karachi</option><option>(GMT+00:00) London</option><option>(GMT+01:00) Berlin</option><option>(GMT−05:00) New York</option><option>(GMT−08:00) San Francisco</option></select></span></div>'+
    '<div class="p-fld"><label for="p5l">Language and date format</label><span class="p-in">'+I('translate-01',16)+'<select id="p5l"><option>English · 17 Dec 2026</option><option>English · Dec 17, 2026</option><option>English · 2026-12-17</option></select></span></div></div>');
  h+=sec('Organizations',O.length+' organization'+(O.length===1?'':'s')+' associated with this email',
    table([['Organization'],['Your role'],['Your teams'],['Sign-in'],['Joined'],['','r']],O.map(o=>'<tr><td><div class="p-who">'+orgAv(o)+'<span><b>'+X(o.name)+'</b>'+(o.cur?'<small>Current</small>':o.personal?'<small>Personal workspace</small>':'')+'</span></div></td><td>'+o.role+'</td><td>'+X(o.teams)+'</td><td>'+o.sso+'</td><td>'+o.joined+'</td>'+
      '<td class="r" style="white-space:nowrap">'+(o.cur?'<span class="p-mut">You’re here</span>':TOAST('Switch','sec','Switching to '+o.name+'.'))+(o.role==='Owner'&&!o.personal?'':o.personal?'':TOAST('Leave','gh','Leaving '+o.name+' needs a confirmation in the full product.'))+'</td></tr>')),
    TOAST(I('plus',16)+'Create organization','sec','Create organization is not part of this prototype.'));
  return h; };
/* FB219 (18 Dec, Hamza): My profile is now "My account"; sign-in, connected accounts, sessions, sign-ins and Delete account move to
   their own "Security" page, stacked in one column, no dividers inside the lists and no rounded blocks around the sections */
TITLES.security='Security';
const secS5=(t,sub,body,acts)=>'<section class="c5 pc5 sc5"><div class="ch5"><span><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="sp"></span>'+(acts||'')+'</div>'+body+'</section>';
PAGES.security=function(){ const O=ORGS5(), sec=secS5;
  let h=head('Security','Sign-in, connected accounts and sessions for your personal account. They apply in every organization you belong to.','');
  h+='<div class="g5 st5c">'+sec('Sign-in and security','',
      kv('Sign-in method',LOGO.google+' Google<small>'+X(mail())+'</small>',TOAST('Change','gh','Pick another sign-in method.'))+
      kv('Password','Not set<small>You sign in with Google</small>',TOAST('Set password','gh','We’ll email you a link to set a password.'))+
      '<div class="k5"><span>Two-step verification</span><span class="v">'+(PF.tfa?'On · authenticator app':'Off')+'</span>'+sw(PF.tfa,'p5tfa',null,'Two-step verification')+'</div>'+
      kv('Passkeys','2<small>MacBook Pro Touch ID, iPhone</small>',TOAST(I('plus',16)+'Add','gh','Follow your browser’s prompt to add a passkey.'))+
      kv('Recovery codes','8 of 10 left',TOAST('View','gh','Recovery codes are shown once you confirm with your passkey.'))+
      (O.find(o=>/SSO/.test(o.sso))?'<div class="note5">'+I('lock-01',16)+'<span>'+X(O.find(o=>/SSO/.test(o.sso)).name)+' requires SSO through Okta. Opening it asks you to sign in there; the rest stays on Google.</span></div>':''))+
    sec('Connected accounts','Used across all your organizations.',
      [['google','Google','Sign-in','hamza@syntroper.ai',1],['github','GitHub','Links your commits and reviews to you','@hamza-m',1],['slack','Slack','Mentions and digests as direct messages','',0],['microsoft','Microsoft','Sign-in and Teams notifications','',0]].map(c=>
        '<div class="k5 ca5"><span class="p-logo">'+(LOGO[c[0]]||(c[0]==='slack'?'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#E01E5A" d="M5 15a2 2 0 1 1-2-2h2v2Zm1 0a2 2 0 1 1 4 0v5a2 2 0 1 1-4 0v-5Z"/><path fill="#36C5F0" d="M9 5a2 2 0 1 1 2-2v2H9Zm0 1a2 2 0 1 1 0 4H4a2 2 0 1 1 0-4h5Z"/><path fill="#2EB67D" d="M19 9a2 2 0 1 1 2 2h-2V9Zm-1 0a2 2 0 1 1-4 0V4a2 2 0 1 1 4 0v5Z"/><path fill="#ECB22E" d="M15 19a2 2 0 1 1-2 2v-2h2Zm0-1a2 2 0 1 1 0-4h5a2 2 0 1 1 0 4h-5Z"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.5v9.5H2z"/><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z"/><path fill="#00A4EF" d="M2 12.5h9.5V22H2z"/><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z"/></svg>'))+'</span>'+
        '<span class="v"><b>'+c[1]+'</b><small>'+c[2]+(c[3]?' · '+c[3]:'')+'</small></span>'+(c[4]?TOAST('Disconnect','gh',c[1]+' disconnected from your profile.'):TOAST('Connect','sec',c[1]+' opens in a new window.'))+'</div>').join(''))+'</div>';
  const SS=[['laptop-01','Chrome on Windows 11','Karachi, PK · 39.48.x.x','Active now',1],['monitor-02','Syntroper desktop · macOS','Karachi, PK · 39.48.x.x','2 hours ago',0],['phone-01','Safari on iPhone 15','Lahore, PK · 182.180.x.x','Yesterday',0]];
  h+=sec('Where you’re signed in','Sessions are shared by all your organizations.',table([['Device'],['Location'],['Last active'],['','r']],SS.map(s=>'<tr><td><div class="p-who"><span class="ib5">'+I(s[0],16)+'</span><span><b>'+s[1]+'</b>'+(s[4]?'<small>This device</small>':'')+'</span></div></td><td>'+s[2]+'</td><td>'+s[3]+'</td><td class="r">'+(s[4]?'':TOAST('Sign out','gh','Signed out of '+s[1]+'.'))+'</td></tr>')),
    TOAST(I('log-out-01',16)+'Sign out of other sessions','sec','Signed out of 2 other sessions.'));
  const LG=[['Today 09:02','Google','Chrome · Windows','Karachi, PK','ok'],['Yesterday 21:40','Passkey','Safari · iPhone','Lahore, PK','ok'],['15 Dec 18:12','Google','Chrome · Windows','Karachi, PK','ok'],['14 Dec 23:55','Google · two-step code','Firefox · Linux','Frankfurt, DE','bad'],['14 Dec 10:30','Google','Desktop app · macOS','Karachi, PK','ok']];
  h+=sec('Recent sign-ins','The last 30 days. Something you don’t recognize? Sign out everywhere and change your Google password.',table([['When'],['Method'],['Device'],['Location'],['Result','r']],LG.map(l=>'<tr><td>'+l[0]+'</td><td>'+l[1]+'</td><td>'+l[2]+'</td><td>'+l[3]+'</td><td class="r">'+(l[4]==='ok'?chipS(['ok','Signed in']):chipS(['bad','Blocked · wrong code']))+'</td></tr>')));
  h+='<section class="dz233" aria-labelledby="dz233h"><span class="v"><b id="dz233h">Delete your Syntroper account</b><small>You own '+X(orgName())+'. Transfer ownership first, then your account and personal workspace can be deleted.</small></span>'+TOAST(I('trash-01',16)+'Delete account','dz','Transfer ownership of '+orgName()+' first, then you can delete your account.')+'</section>';   /* FB233 */
  return h; };

/* ================= 4 · Themes ================= */
function skel(t){ /* a small Codona screen: rail, business system card + navigation, crumbs, galaxy on dots, chat bar */
  const rows=['w60','w45','w70','w55','w50','w65','w40','w58'].map((w,i)=>'<i class="r '+w+(i===0?' on':'')+'"><u></u><s></s>'+(i>1&&i<6?'<em></em>':'')+'</i>').join('');
  return '<div class="sk5 '+t+'"><div class="rl"><b></b><i></i><i></i><i></i><i class="sp"></i><i class="av"></i></div>'+
    '<div class="sb"><div class="bs"><i class="t"></i><i class="sync"></i><i class="q"></i></div><div class="nv"><i class="hd"></i>'+rows+'</div></div>'+
    '<div class="mn"><div class="cr"><i></i><i></i><i></i><span></span><i class="tp"></i></div><div class="gx"></div><div class="ch"><i></i><b></b></div></div></div>'; }
PAGES.themes=function(){ const L=isLight(), cur=P.thsys?'system':L?'light':'dark';
  const C=[['dark','Dark','Black canvas and soft charcoal cards. Easiest on the eyes for long sessions.'],['light','Light','White cards on a light grey canvas. Best in bright rooms and for screen sharing.'],['system','System','Follows your computer: light by day, dark at night.']];
  return head('Themes','Pick how Syntroper looks on this device. Other devices keep their own choice.','')+
    '<div class="th5" role="radiogroup" aria-label="Theme">'+C.map(c=>'<button type="button" role="radio" aria-checked="'+(cur===c[0])+'" class="tc5b '+(cur===c[0]?'on':'')+'" data-p171="theme5" data-arg="'+c[0]+'">'+
      '<span class="pv5">'+(c[0]==='system'?'<span class="half d">'+skel('dark')+'</span><span class="half l">'+skel('light')+'</span>':skel(c[0]))+'</span>'+
      '<span class="lb5"><i class="rd5"></i><span><b>'+c[1]+'</b><small>'+c[2]+'</small></span></span></button>').join('')+'</div>'; };

/* ================= 5 · Teams: table view, canvas view ================= */
/* FB215 (17 Dec, Hamza ← Arsalan 15/16/17 Dec): no sub-teams. Every team is flat and has one owner (a person).
   A person is a member of a team and can own other teams, shown as "Owns X" chips on their row.
   [name, colour, owner, member count, owns, named members (people who own another team)] */
const TM=[['Commerce','#0d9488','Sarah Reid',4,'Storefront, Checkout',['Liam Carter']],['Checkout','#0d9488','Sarah Reid',6,'Cart, Orders',['Priya Nair','Omar Haddad']],['Payments','#db2777','Priya Nair',5,'Payments, Refunds',[]],['Fraud and risk','#e11d48','Omar Haddad',3,'Risk',[]],
  ['Storefront','#14b8a6','Liam Carter',5,'Catalog, Search',['Amy Nguyen','Noah Brooks']],['Search','#0891b2','Amy Nguyen',4,'Search',[]],['Catalog','#0284c7','Noah Brooks',4,'Catalog, Pricing',[]],
  ['Fulfilment','#ea580c','Zoe Kim',4,'Warehouse, Shipping',['Ryan Shah','Mia Lopez','Ethan Wu']],['Warehouse','#f97316','Ryan Shah',6,'Warehouse, Stock',[]],['Shipping','#d97706','Mia Lopez',4,'Shipping',[]],['Returns','#ca8a04','Ethan Wu',3,'Returns',[]],
  ['Platform','#2563eb','Oliver Fox',4,'Inventory, Customers',['Daniel Kim','Lucas Silva','Grace Obi']],['Infrastructure','#3b82f6','Daniel Kim',5,'AWS, Kubernetes',['Hana Sato']],['Site reliability','#6366f1','Hana Sato',4,'On-call, SLOs',[]],['Data platform','#7c3aed','Lucas Silva',5,'Analytics, Kafka',[]],['Developer experience','#8b5cf6','Grace Obi',3,'CI/CD',[]],
  ['Finance systems','#16a34a','Ben Ito',3,'Ledger, Tax',['Aisha Khan','Elena Meyer']],['Ledger','#22c55e','Aisha Khan',4,'Ledger',[]],['Tax','#65a30d','Elena Meyer',3,'Tax',[]],
  ['Customer','#c026d3','Felix Rossi',3,'Accounts, Loyalty',['Ines Novak','Jonas Reed']],['Support tools','#a21caf','Ines Novak',4,'Service desk',[]],['Loyalty','#db2777','Jonas Reed',3,'Loyalty, Offers',[]],['Security','#475569','Kofi Haddad',4,'IAM, Audit',[]]];
const TS={cv:false,open:new Set(),q:'',sel:new Set(),psel:new Set()};
/* members per team: owner first, then the named members, then other people (each used once across the org) */
const TMM=(()=>{ const F=['Adam','Bilal','Chloe','Dev','Eva','Farah','Gabe','Hiba','Ivan','Jade','Kai','Lena','Marco','Nadia','Owen','Pia','Rafi','Sana','Theo','Uma','Vik','Wren','Yara','Zain','Alba','Bram','Cleo','Dara','Emre','Faye','Gus','Isla','Jon','Kira','Luca','Mina'],
    L=['Ali','Berg','Costa','Diaz','Evans','Ford','Gupta','Hale','Ibe','Jung','Khan','Lund','Malik','Ng','Ortiz','Park','Quinn','Rossi','Shah','Toma','Vos','Wade','Young','Zhou','Bose','Cruz','Dahl','Erikson','Frey','Gomez','Holt','Iqbal','Jansen','Kaur','Lowe','Moss'];
  let f=0; return TM.map(t=>{ const m=[[t[2],'own']].concat(t[5].map(n=>[n,'mem'])); while(m.length<t[3]){ m.push([F[f%F.length]+' '+L[(f*7)%L.length],'mem']); f++; } return m; }); })();
const mail5=n=>n.toLowerCase().split(' ')[0]+'@syntroper.com';
const owns5=(n,i)=>TM.map((t,j)=>t[2]===n&&j!==i?j:-1).filter(j=>j>=0);
function memRows(i){ return '<div class="tm5">'+TMM[i].map(m=>{ const o=owns5(m[0],i), pk=i+':'+m[0];
  return '<div class="tmr5"><span class="ck5w" data-tsp="'+X(pk)+'">'+ck(TS.psel.has(pk)).replace('aria-label="Select"','aria-label="Select '+X(m[0])+'"')+'</span><div class="p-who">'+avatar(m[0],24)+'<span><b>'+X(m[0])+'</b><small>'+X(mail5(m[0]))+'</small></span></div>'+
    '<div class="tmc5">'+(m[1]==='own'?'<span class="p-chip own5">'+I('star-01',12)+'Owner</span>':'<span class="p-chip">Member</span>')+
    (o.length?'<span class="p-chip ow5">Owns '+o.map(j=>'<i style="background:'+TM[j][1]+'"></i>'+X(TM[j][0])).join(', ')+'</span>':'')+'</div></div>'; }).join('')+'</div>'; }
function teamRows(){ const q=TS.q.trim().toLowerCase(); return TM.map((t,i)=>{ if(q&&t[0].toLowerCase().indexOf(q)<0) return ''; const op=TS.open.has(i);
  return '<tr class="tr5'+(op?' op':'')+'" data-tmx="'+i+'" aria-expanded="'+op+'"><td class="w0" data-tsr="'+i+'">'+ck(TS.sel.has(i)).replace('aria-label="Select"','aria-label="Select '+X(t[0])+'"')+'</td><td><div class="tn5"><span class="tx5'+(op?' op':'')+'" aria-hidden="true">'+I('chevron-right',14)+'</span>'+
    '<span class="tl5" style="background:'+t[1]+'">'+X(t[0][0])+'</span><b>'+X(t[0])+'</b></div></td>'+
    '<td><div class="p-who">'+avatar(t[2],24)+'<span>'+X(t[2])+'</span></div></td><td><div class="mb5">'+I('users-01',16)+'<span>'+t[3]+' member'+(t[3]===1?'':'s')+'</span></div></td><td>'+X(t[4])+'</td><td class="r">'+more5('team:'+i,t[0])+'</td></tr>'+
    (op?'<tr class="trm5"><td colspan="6">'+memRows(i)+'</td></tr>':''); }).join(''); }
/* FB219 (18 Dec, Hamza): checkboxes on team rows and people rows. The row itself still opens the member list (data-tmx, not data-p171,
   because fb171's capture handler preventDefaults data-p171 clicks and that would kill the checkboxes). */
function tmAll5(){ const b=card&&card.querySelector('.t5 thead .p-ck input'); if(!b) return; const n=TM.length; b.checked=TS.sel.size===n; b.indeterminate=TS.sel.size>0&&TS.sel.size<n; }
addEventListener('click',e=>{ const t=e.target; if(!(t instanceof Element)) return; const r=t.closest('.p171 .t5 tr[data-tmx]'); if(!r||t.closest('.p-ck,button,a,input,label')) return;
  e.preventDefault(); e.stopPropagation(); EXT.act('tmx',r.dataset.tmx,r,e); },true);
addEventListener('change',e=>{ const t=e.target; if(!(t instanceof HTMLInputElement)||!t.closest('.p171 .t5')) return;
  if(t.closest('thead')){ TS.sel.clear(); if(t.checked) TM.forEach((x,i)=>TS.sel.add(i)); card.querySelectorAll('.t5 td[data-tsr] input').forEach(c=>c.checked=t.checked); return; }
  const a=t.closest('[data-tsr]'); if(a){ const i=+a.dataset.tsr; if(t.checked) TS.sel.add(i); else TS.sel.delete(i); tmAll5(); return; }
  const p=t.closest('[data-tsp]'); if(p){ if(t.checked) TS.psel.add(p.dataset.tsp); else TS.psel.delete(p.dataset.tsp); } },true);
addEventListener('input',e=>{ const t=e.target; if(!(t instanceof HTMLInputElement)||!t.dataset.ts233) return; TS.q=t.value; const tb=card&&card.querySelector('.t5 tbody'); if(tb) tb.innerHTML=teamRows(); },true);   /* FB233: Search teams filters the table */
PAGES.teams=function(){ const ppl=TMM.reduce((a,m)=>a+m.length,0)-TM.filter((t,i)=>TM.findIndex(u=>u[2]===t[2])!==i).length;
  return '<div class="t5'+(TS.cv?' cv':'')+'">'+head('Teams',TM.length+' teams and '+ppl+' people own the parts of '+X(orgName())+'.',
      '<label class="cvt5"><span>Canvas view</span>'+sw(TS.cv,'tcv',null,'Canvas view')+'</label>'+'<label class="p-in srch ts233">'+I('search-sm',16)+'<input type="search" placeholder="Search teams" aria-label="Search teams" value="'+X(TS.q)+'" data-ts233="1"></label>'+TOAST(I('users-plus',16)+'Invite members','sec','Invitation sent.')+TOAST(I('plus',16)+'Create team','pri','Name the new team and pick its owner.'))+
    '<div class="tb5w"><div class="tb5i">'+
    '<div class="p-box">'+table([[ck(TS.sel.size===TM.length).replace('aria-label="Select"','aria-label="Select all teams"'),'w0'],['Team'],['Owner'],['Members'],['Owns'],['','r']],[teamRows()])+'</div></div></div></div>'+
''; };
let MAP=null;
function mapEnsure(){ const h=host(); if(!h) return null; if(MAP&&MAP.isConnected&&MAP.parentElement===h) return MAP;
  MAP=document.createElement('div'); MAP.className='p205map'; MAP.setAttribute('aria-label','Teams map'); h.appendChild(MAP);
  const src=esSrc(); if(!src){ MAP.innerHTML='<div class="p-empty"><b>Teams map</b><p>The map is added when the prototype is built.</p></div>'; return MAP; }
  const f=document.createElement('iframe'); f.title='Teams map'; f.addEventListener('load',()=>{ mapTheme5(); mapFit(); setTimeout(mapFit,300); }); f.srcdoc=src; MAP.appendChild(f); return MAP; }
function mapTheme5(){ const f=MAP&&MAP.querySelector('iframe'); if(!f) return; try{ const d=f.contentDocument, L=isLight(); d.documentElement.classList.toggle('p-light',L); d.documentElement.classList.toggle('p-dark',!L); if(d.body) d.body.classList.toggle('light',L); }catch(e){} }
new MutationObserver(()=>mapTheme5()).observe(document.body,{attributes:true,attributeFilter:['class']});
function mapFit(){ const f=MAP&&MAP.querySelector('iframe'), w=card&&card.querySelector('.t5 .p-head'), wr=card&&card.querySelector('.p-wrap'); if(!f||!w||!wr) return; try{ const W=f.contentWindow, r=MAP.getBoundingClientRect(), a=wr.getBoundingClientRect(), sr=side&&side.getBoundingClientRect();
  W.ES_ROOM={l:Math.round((sr&&sr.width>40?sr.right:a.left)-r.left)+24,t:Math.round(a.top-r.top)+Math.round(w.offsetHeight)+28+32+24,r:24,b:88}; if(W.__es&&W.__es.fit) W.__es.fit(); }catch(e){} }
function teamsCanvas(on){ const t=card&&card.querySelector('.t5'); if(!t) return; TS.cv=on;
  const tog=t.querySelector('[data-p171="tcv"]'); if(tog) tog.setAttribute('aria-checked',on);
  if(on) mapEnsure(); t.classList.toggle('cv',on); card.classList.toggle('cv5',on); document.body.classList.toggle('p205cv',on);   /* CSS animates the table row height (grid 1fr → 0fr) and fades the map in */
  if(on){ mapFit(); setTimeout(mapFit,520); } }
EXT.after=function(page){ if(page==='teams'){ card.classList.toggle('cv5',!!TS.cv); document.body.classList.toggle('p205cv',!!TS.cv); if(TS.cv){ mapEnsure(); mapFit(); } } else { card.classList.remove('cv5'); document.body.classList.remove('p205cv'); } if(page!=='activity'&&page!=='srcd') m5Close(); };

/* ================= actions ================= */
EXT.act=function(a,g,el,e){
  if(a==='note233'){ PF.noteOff=true; const n=card&&card.querySelector('.n233'); if(n){ n.classList.add('out'); setTimeout(()=>paint(false),260); } else paint(false); return true; }   /* FB233: Got it hides the note for the rest of the visit */
  if(a==='m5i'){ const it=M5&&M5._items&&M5._items[+g]; const keep=it&&it.keep; if(!keep) m5Close(); if(it&&it.f) it.f(el); return true; }
  if(a==='m5'){ const [kind,id]=String(g).split(':'); if(M5&&M5._btn===el){ m5Close(); return true; }
    if(kind==='src'||kind==='srcd'){ const s=SRC5[id], gh5=id==='github'; const L=[];
      if(kind==='src') L.push({t:'View details',ic:'eye',f:()=>{ P.srck=id; P.page='srcd'; P.tab='overview'; paint(true); }});
      if(s.on){ L.push({t:'Test connection',ic:'shield-tick',f:()=>testDlg(id)},{t:gh5?'Sync now':'Scan now',ic:'refresh-cw-01',f:()=>say5(s.name+(gh5?' sync':' scan')+' started.')},{t:'Edit settings',ic:'settings-01',f:()=>{ P.srck=id; P.page='srcd'; P.tab='overview'; paint(true); }});
        if(gh5) L.push({t:'Manage on GitHub',ic:'link-external-01',f:()=>say5('Opens GitHub › square-dev › Settings › GitHub Apps.')}); else L.push({t:'Open StackSets in AWS',ic:'link-external-01',f:()=>say5('Opens the AWS Console in a new tab.')});
        L.push('-',{t:'Disconnect',ic:'power-01',dg:1,f:()=>{ P.dc=null; discDlg(id); }}); }
      else L.push({t:'Reconnect',ic:'refresh-cw-01',f:()=>reconnect(id)},'-',{t:'Remove from Sources',ic:'trash-01',dg:1,f:()=>say5('Removes the snapshot too. Not part of this prototype.')});
      menu5(el,L); return true; }
    if(kind==='repo'){ const r=SRC5.github.repos[+id]; menu5(el,[{t:'Sync this repository',ic:'refresh-cw-01',f:()=>say5(r[0]+' sync started.')},{t:'Open on GitHub',ic:'link-external-01',f:()=>say5('Opens github.com/square-dev/'+r[0]+'.')},'-',{t:'Stop reading this repository',ic:'x-circle',dg:1,f:()=>{ SRC5.github.repos.splice(+id,1); SRC5.github.scope='square-dev · '+SRC5.github.repos.length+' repositories'; paint(false); say5(r[0]+' removed. Its Galaxy items keep their last snapshot.'); }}]); return true; }
    if(kind==='acct'){ const r=SRC5.aws.accts[+id]; menu5(el,[{t:'Scan this account',ic:'refresh-cw-01',f:()=>say5(r[0]+' scan started.')},{t:'Copy account ID',ic:'copy-01',f:()=>say5('Account ID copied.')},'-',{t:'Exclude from scans',ic:'x-circle',dg:1,f:()=>{ SRC5.aws.accts.splice(+id,1); paint(false); say5(r[0]+' excluded. The role stays until the StackSet removes it.'); }}]); return true; }
    if(kind==='team'){ const t=TM[+id]; menu5(el,[{t:'Open on the map',ic:'atom-01',f:()=>{ if(!TS.cv) teamsCanvas(true); }},{t:'Add members',ic:'user-plus-01',f:()=>say5('Pick people to add to '+t[0]+'.')},{t:'Change owner',ic:'user-right-01',f:()=>say5('Pick a new owner for '+t[0]+'.')},{t:'Rename',ic:'edit-05',f:()=>say5('Rename '+t[0]+'.')},'-',{t:'Archive team',ic:'trash-01',dg:1,f:()=>say5(t[0]+' is archived. Its members stay in the organization.')}]); return true; }
    return true; }
  /* sources */
  if(a==='stab5'){ P.tab=g; paint(false); return true; }
  if(a==='srctest'||a==='tcfix'){ if(a==='tcfix'){ dlgClose(); P.page='srcd'; P.srck=g; P.tab='perm'; paint(false); return true; } testDlg(g); return true; }
  if(a==='srcsync'){ say5((g==='github'?'GitHub sync':'AWS scan')+' started. It usually takes '+(g==='github'?'under a minute.':'about 4 minutes.')); return true; }
  if(a==='srcre'){ reconnect(g); return true; }
  if(a==='gsync'){ SRC5.github.sync=g; SRC5.github.dirty=true; keep5(); return true; }
  if(a==='cu5day'){ const [k,d]=String(g).split(':'), c=SRC5[k].cu, i=c.days.indexOf(+d); if(i>=0){ if(c.days.length>1) c.days.splice(i,1); } else c.days.push(+d); SRC5[k].dirty=true; keep5(); return true; }
  if(a==='cu5end'){ const [k,v]=String(g).split(':'); SRC5[k].cu.end=v; SRC5[k].dirty=true; keep5(); return true; }
  if(a==='gprs'){ SRC5.github.prs=!SRC5.github.prs; el.setAttribute('aria-checked',SRC5.github.prs); dirty5('github'); return true; }
  if(a==='asched'){ SRC5.aws.sched=g; SRC5.aws.dirty=true; keep5(); return true; }
  if(a==='aauto'){ SRC5.aws.auto=!SRC5.aws.auto; el.setAttribute('aria-checked',SRC5.aws.auto); dirty5('aws'); return true; }
  if(a==='s5perm'){ const [k,i]=String(g).split(':'), p=PERM5[k][+i]; p[1]=p[1]?0:1; el.setAttribute('aria-checked',!!p[1]); dirty5(k); return true; }
  if(a==='s5save'){ SRC5[g].dirty=false; if(card) card.querySelectorAll('.sv5').forEach(b=>b.disabled=true); say5((g==='github'?'GitHub':'AWS')+' settings saved.'); return true; }
  if(a==='awsext'){ SRC5.aws.ext=!SRC5.aws.ext; keep5(); return true; }
  if(a==='areg'){ SRC5.aws.regions=SRC5.aws.regions.filter(r=>r!==g); SRC5.aws.dirty=true; keep5(); return true; }
  if(a==='aregadd'){ const AV=['us-west-2','eu-central-1','ap-south-1','me-central-1'].filter(r=>SRC5.aws.regions.indexOf(r)<0); menu5(el,[{h:'Add a region'}].concat(AV.map(r=>({t:r,f:()=>{ SRC5.aws.regions.push(r); SRC5.aws.dirty=true; keep5(); }}))),'left'); return true; }
  /* disconnect flow */
  if(a==='dcgo'){ P.dc.step=+g; discDlg(P.dc.k); return true; }
  if(a==='dckeep'){ P.dc.keep=g==='1'; discDlg(P.dc.k); return true; }
  if(a==='dcun'){ P.dc.un=!P.dc.un; setTimeout(()=>discDlg(P.dc.k),0); return false; }
  if(a==='dclater'){ P.dc.later=!P.dc.later; setTimeout(()=>discDlg(P.dc.k),0); return false; }
  if(a==='dcdo'){ const s=SRC5[P.dc.k]; s.on=false; s.keep=P.dc.keep; s.rm=false; s.offAt='just now'; P.dc.step=4; discDlg(P.dc.k);
    EV.unshift({i:EV.length+100,d:new Date(NOW),who:me(),cat:'sources',tx:'disconnected <b>'+(P.dc.k==='github'?'GitHub · square-dev':'AWS Organization')+'</b>'+(s.keep?' and kept the last snapshot':' and deleted what it had read'),team:'Platform',sys:'',ch:null,m:false,a:true}); return true; }
  if(a==='dccheck'){ say5('The role still exists in 4 accounts. We’ll check again tomorrow.'); return true; }
  if(a==='dcend'){ dlgClose(); P.dc=null; paint(false); return true; }
  /* activity */
  if(a==='atab'){ AF.tab=g; paint(false); return true; }
  if(a==='evx'){ const i=+g; if(AF.open.has(i)) AF.open.delete(i); else AF.open.add(i); const r=el.closest('.ev5'); r.classList.toggle('op',AF.open.has(i)); el.setAttribute('aria-expanded',AF.open.has(i)); return true; }
  if(a==='aclr'){ AF.cats.clear(); AF.ppl.clear(); AF.teams.clear(); AF.q=''; AF.preset='all'; AF.from=AF.to=null; AF.t0='00:00'; AF.t1='23:59'; paint(false); return true; }
  if(a==='arm'){ const [k,v]=g.split('|'); ({cat:AF.cats,ppl:AF.ppl,team:AF.teams})[k].delete(v); paint(false); return true; }
  if(a==='afx'){ say5('Exporting '+EV.filter(x=>evOk(x)).length+' events as activity-'+orgName().toLowerCase()+'.csv'); return true; }
  if(a==='af'){ if(M5&&M5._btn===el){ m5Close(); return true; }
    const pick=(set,v)=>{ if(set.has(v)) set.delete(v); else set.add(v); const k=g; paint(false); const b=card.querySelector('[data-p171="af"][data-arg="'+k+'"]'); if(b) EXT.act('af',k,b); };
    if(g==='date'){ AF.dr=null; AF.view=null; dpOpen(el); return true; }
    if(g==='cat') menu5(el,[{h:'Activity type'}].concat(Object.keys(CAT).map(c=>({t:CAT[c][0],ic:CAT[c][1],ck:AF.cats.has(c),n:EV.filter(x=>x.cat===c&&evOk(x,'cat')).length,f:()=>pick(AF.cats,c)}))),'left');
    if(g==='ppl'){ const W=[...new Set(EV.map(x=>x.who))]; menu5(el,[{h:'People'}].concat(W.map(w=>({t:w===SYS?'Syntroper (automatic)':w,ck:AF.ppl.has(w),n:EV.filter(x=>x.who===w&&evOk(x,'ppl')).length,f:()=>pick(AF.ppl,w)}))),'left'); }
    if(g==='team'){ const W=[...new Set(EV.map(x=>x.team).filter(Boolean))].sort(); menu5(el,[{h:'Team'}].concat(W.map(w=>({t:w,ck:AF.teams.has(w),n:EV.filter(x=>x.team===w&&evOk(x,'team')).length,f:()=>pick(AF.teams,w)}))),'left'); }
    return true; }
  if(a==='dpp'){ AF.dr.preset=g; if(g!=='custom'){ const r=presetRange(g); AF.dr.from=r[0]; AF.dr.to=r[1]; AF.dr.t0='00:00'; AF.dr.t1='23:59'; if(r[0]) AF.view=new Date(r[1].getFullYear(),r[1].getMonth(),1); } dpRedraw(); return true; }
  if(a==='dpd'){ const p=g.split('-').map(Number), d=new Date(p[0],p[1],p[2]), D=AF.dr; D.preset='custom';
    if(!D.from||(D.from&&D.to&&!sameD(D.from,D.to))||D.pick!==1){ D.from=d; D.to=d; D.pick=1; } else { if(d<D.from){ D.to=D.from; D.from=d; } else D.to=d; D.pick=0; } dpRedraw(); return true; }
  if(a==='dpm'){ const v=AF.view||new Date(NOW.getFullYear(),NOW.getMonth(),1); AF.view=new Date(v.getFullYear(),v.getMonth()+(+g),1); dpRedraw(); return true; }
  if(a==='dpx'){ AF.dr=null; m5Close(); return true; }
  if(a==='dpok'){ const D=AF.dr; AF.preset=D.preset; AF.from=D.from; AF.to=D.to; AF.t0=D.t0; AF.t1=D.t1; if(AF.preset==='all'){ AF.from=AF.to=null; } AF.dr=null; m5Close(); paint(false); return true; }
  /* profile, themes */
  if(a==='p5tfa'){ PF.tfa=!PF.tfa; paint(false); say5(PF.tfa?'Two-step verification is on.':'Two-step verification is off. Acme Labs still asks for it.'); return true; }
  if(a==='theme5'){ P.thsys=g==='system'; const want=g==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):g; if((want==='light')!==isLight()){ try{ ACT.theme(); }catch(x){ document.body.classList.toggle('light'); } } paint(false); return true; }
  /* teams */
  if(a==='tcv'){ teamsCanvas(!TS.cv); return true; }
  if(a==='tmx'){ const i=+g; if(TS.open.has(i)) TS.open.delete(i); else TS.open.add(i); const tb=card.querySelector('.t5 tbody'); if(tb){ tb.innerHTML=teamRows(); } const ea=card.querySelector('.t5 [data-p171="tmall"]'); if(ea) ea.innerHTML=I('layers-three-01',16)+(TS.open.size?'Collapse all':'Expand all'); return true; }
  if(a==='tmall'){ if(TS.open.size) TS.open.clear(); else TM.forEach((t,i)=>TS.open.add(i)); paint(false); return true; }
  return false; };
function reconnect(k){ const s=SRC5[k]; if(k==='aws'&&window.AwsConnect&&AwsConnect.open){ AwsConnect.open({onDone:()=>{ s.on=true; paint(false); say5('AWS reconnected. The first scan picks up from the last snapshot.'); },onClose:()=>{}}); return; }
  s.on=true; paint(false); say5(s.name+' reconnected. Syncing picks up from the last snapshot.'); }
