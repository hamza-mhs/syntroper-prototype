/* FB171 · pages layer for Codona V2 (16 Dec 2026, Hamza). Built into fb171.patch.html by build_v2.py
   (icons from fb171_uui_icons.json + fb157/onb sets, the empty-state map from Syntroper_Org_Empty_States.html). */
(function(){
'use strict';
if(!window.CODONA_V2||window.__p171) return; window.__p171=1;
const IC=/*@P171ICONS@*/{};
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const safe=(f,d)=>{ try{ const v=f(); return v==null?d:v; }catch(e){ return d; } };
function I(k,n){ n=n||18; const P=IC[k]; if(!P) return ''; return '<svg class="p-ic" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P.map(p=>'<path transform="translate('+p[0]+' '+p[1]+')" d="'+p[2]+'"/>').join('')+'</svg>'; }
const GH_D='M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.82 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z';
const gh=n=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+GH_D+'"/></svg>';
const LOGO={
  github:gh(18),
  aws:'<svg width="24" height="15" viewBox="0 0 54 32" aria-hidden="true"><text x="4" y="19" font-size="23" font-family="Arial" font-weight="700" fill="#232F3E">aws</text><path d="M3 23Q24 35 48 22" stroke="#FF9900" fill="none" stroke-width="2.4" stroke-linecap="round"/></svg>',
  azure:'<svg width="18" height="17" viewBox="0 0 32 32" aria-hidden="true"><path fill="#0078D4" d="M10 3h12l9 26H19l-4-6H9l-2 6H0Z"/><path d="M16 9l5 14H10Z" fill="#fff"/></svg>',
  confluence:'<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1868DB" d="M2.6 17.3c-.3.4-.6.9-.8 1.3-.2.3-.1.7.2.9l4.2 2.6c.3.2.7.1.9-.2.2-.3.4-.7.7-1.1 1.8-3 3.6-2.6 6.9-1.1l4.2 2c.3.2.7 0 .9-.3l2-4.5c.2-.3 0-.7-.3-.9-.9-.4-2.6-1.2-4.2-2C11.3 11.3 6 11.5 2.6 17.3Z"/><path fill="#1868DB" d="M21.4 6.7c.3-.4.6-.9.8-1.3.2-.3.1-.7-.2-.9L17.8 1.9c-.3-.2-.7-.1-.9.2-.2.3-.4.7-.7 1.1-1.8 3-3.6 2.6-6.9 1.1l-4.2-2c-.3-.2-.7 0-.9.3l-2 4.5c-.2.3 0 .7.3.9.9.4 2.6 1.2 4.2 2 6 2.7 11.3 2.5 14.7-3.3Z"/></svg>',
  google:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.5 5.5 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.17 3.57-8.81z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.29a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.29 6.6l4 3.1C6.23 6.88 8.88 4.77 12 4.77z"/></svg>'};
const tick=I('check',12);
const EXT={}; /* FB205: hooks for fb205_pages.js (act, esc, after, teams) */
const B=(lbl,cls,attrs)=>'<button type="button" class="p-btn '+(cls||'sec')+'" '+(attrs||'')+'>'+lbl+'</button>';
const ACTB=(lbl,cls,act,arg)=>B(lbl,cls,'data-p171="'+act+'"'+(arg!=null?' data-arg="'+X(arg)+'"':''));
const say=m=>{ const b=document.createElement('button'); b.type='button'; b.dataset.act='toast'; b.dataset.arg=m; b.style.display='none'; document.body.appendChild(b); b.click(); b.remove(); };   /* FB206: toast from code */
const TOAST=(lbl,cls,msg,aria)=>B(lbl,cls,'data-act="toast" data-arg="'+X(msg)+'"'+(aria?' aria-label="'+X(aria)+'"':''));
const ck=on=>'<label class="p-ck"><input type="checkbox" '+(on?'checked':'')+' aria-label="Select"><i>'+tick+'</i></label>';
const initials=n=>String(n).split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
const avatar=(n,z)=>{ z=z||32; if(typeof pAv==='function'){ try{ const h=pAv(n,z); if(h) return h; }catch(e){} } return '<span class="p-av" style="width:'+z+'px;height:'+z+'px">'+X(initials(n))+'</span>'; };
const who=(n,sub)=>'<div class="p-who">'+avatar(n,32)+'<span><b>'+X(n)+'</b>'+(sub?'<small>'+X(sub)+'</small>':'')+'</span></div>';
const head=(t,sub,acts)=>'<div class="p-head"><div class="tx"><h1 tabindex="-1">'+X(t)+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+(acts?'<div class="p-acts">'+acts+'</div>':'')+'</div>';
const srch=ph=>'<label class="p-in srch">'+I('search-sm',16)+'<input type="search" placeholder="'+X(ph)+'" aria-label="'+X(ph)+'"></label>';
const more=n=>'<button type="button" class="p-btn ic sm gh" aria-label="More'+(n?' for '+X(n):'')+'">'+I('dots-vertical',16)+'</button>';
const pager=()=>'<div class="p-foot"><label class="p-in"><select aria-label="Rows per page"><option>10</option><option>25</option><option>50</option></select></label>Rows per page<span class="sp"></span>Page 1 of 1<button type="button" class="p-btn ic sm sec" disabled aria-label="Previous page">'+I('chevron-left',16)+'</button><button type="button" class="p-btn ic sm sec" disabled aria-label="Next page">'+I('chevron-right',16)+'</button></div>';
const table=(cols,rows)=>'<table class="p-tbl"><thead><tr>'+cols.map(c=>'<th'+(c[1]?' class="'+c[1]+'"':'')+'>'+c[0]+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';

/* ---------- data ---------- */
const curSpace=()=>safe(()=>SPACES.find(x=>x.cur),null);
const orgName=()=>safe(()=>curSpace().name,'Square');
const me=()=>safe(()=>ME,'Hamza Mamba'), mail=()=>safe(()=>CXP[ME].mail,'hamza@syntroper.com');
const noCode=()=>document.body.classList.contains('es-nocode');
const isLight=()=>document.body.classList.contains('light');
const PEOPLE=[['Hamza Mamba','hamza@syntroper.com','Owner','Checkout, Platform','Now'],['Oliver Fox','oliver@syntroper.com','Admin','Platform','12 min ago'],['Sarah Reid','sarah@syntroper.com','Member','Checkout','1 hour ago'],['Priya Nair','priya@syntroper.com','Member','Payments','3 hours ago'],['Sara Ahmed','sara@syntroper.com','Member','Checkout','Yesterday'],['Daniel Kim','daniel@syntroper.com','Member','Platform','Yesterday'],['Maya Chen','maya@syntroper.com','Viewer','Payments','2 days ago'],['Leo Grant','leo@syntroper.com','Viewer','No team yet','Invited']];
const P={bsync:'daily',bsorg:true,area:null,page:null,tab:'overview',bill:{seats:18,extra:0,seat:[1,1,1,1,1,0,0,0],credits:{used:18420,total:25000},auto:true,cycle:'mo',card:'4759',exp:'08/2029',plan:(window.V2_FREE||/[?&]free\b/.test(location.search))?'free':'live'},stab:'all',sbx:{0:true},read:false,notif:[true,true,true,false,true],tick:0};
const AREAS={
  org:{title:()=>orgName(),sub:()=>'Organization · '+safe(()=>ORG.members,261)+' members',
    logo:()=>{ const sp=curSpace(); if(sp&&typeof spaceAv==='function'){ try{ return spaceAv(sp,32); }catch(e){} } return '<span class="lg">'+I('building-07',18)+'</span>'; },
    nav:[['Organization',[['teams','Teams','users-01'],['members','Members','user-01'],['billing','Billing','credit-card-02'],['activity','Activity','activity'],['apps','Sources','database-01']]]] /* FB190 (16 Dec, Hamza): Business system › General + Sharing removed */},
  me:{title:()=>'My account',sub:()=>mail(),logo:()=>avatar(me(),32),
    nav:[['Account',[['profile','My account','user-01'],['security','Security','shield-tick'],['notifications','Notifications','bell-01'],['hotkeys','Hotkeys','keyboard-01'],['themes','Themes','palette']]]]}};


/* FB177 (Hamza): Teams stress test — a big, logical hierarchy (6 top teams, sub-teams two levels deep, 64 people) */
const P171_STRESS='<script>addEventListener("load",function(){ try{'+
  'var ES=window.__es; if(!ES) return; var ST=ES.ST,COLORS=ES.COLORS,paint=ES.paint;'+
  'var F=["Sarah","Omar","Priya","Liam","Amy","Noah","Zoe","Ryan","Mia","Ethan","Hana","Lucas","Grace","Ben","Aisha","Daniel","Elena","Felix","Ines","Jonas","Kofi","Lena","Marco","Nadia","Oscar","Paula","Quinn","Rosa","Sven","Tara","Umar","Vera"],'+
  'L=["Reed","Haddad","Nair","Carter","Nguyen","Brooks","Kim","Shah","Lopez","Wu","Sato","Silva","Obi","Ito","Khan","Meyer","Rossi","Novak"],M=[];'+
  'for(var k=0;k<64;k++){ var n=F[k%F.length]+" "+L[(k*7)%L.length]; M.push({id:"s"+k,n:n,e:n.split(" ")[0].toLowerCase()+"."+n.split(" ")[1].toLowerCase()+"@square.com",role:k%9===0?"Admin":"Member",c:COLORS[k%COLORS.length]}); }'+
  'ST.set.members=M; var q=0, mem=function(c){ var r=[]; for(var j=0;j<c;j++){ r.push(["s"+(q%64),j===0?"Team admin":j===1?"Architect":j%4===3?"Viewer":"Contributor"]); q++; } return r; };'+
  /* FB191: each sub-team is owned by one member of its parent (rotates through the parent's first members) */'var T=[], kidN={}, add=function(n,c,owns,par,cnt){ var o=null; if(par!=null){ var k=kidN[par]=(kidN[par]||0)+1, pm=T[par].mem; o=pm[(k-1)%Math.min(pm.length,3)][0]; } T.push({n:n,c:c,owns:owns,parent:par,own:o,mem:mem(cnt)}); return T.length-1; };'+
  'var com=add("Commerce","#0d9488","Storefront, Checkout",null,4), co=add("Checkout","#0d9488","Cart, Orders",com,6); add("Payments","#db2777","Payments, Refunds",co,5); add("Fraud and risk","#e11d48","Risk",co,3);'+
  'var sf=add("Storefront","#14b8a6","Catalog, Search",com,5); add("Search","#0891b2","Search",sf,4); add("Catalog","#0284c7","Catalog, Pricing",sf,4);'+
  'var ful=add("Fulfilment","#ea580c","Warehouse, Shipping",null,3); add("Warehouse","#f97316","Warehouse, Stock",ful,6); add("Shipping","#d97706","Shipping",ful,4); add("Returns","#ca8a04","Returns",ful,3);'+
  'var pl=add("Platform","#2563eb","Inventory, Customers",null,4), inf=add("Infrastructure","#3b82f6","AWS, Kubernetes",pl,5); add("Site reliability","#6366f1","On-call, SLOs",inf,4); add("Data platform","#7c3aed","Analytics, Kafka",pl,5); add("Developer experience","#8b5cf6","CI/CD",pl,3);'+
  'var fin=add("Finance systems","#16a34a","Ledger, Tax",null,3); add("Ledger","#22c55e","Ledger",fin,4); add("Tax","#65a30d","Tax",fin,3);'+
  'var cu=add("Customer","#c026d3","Accounts, Loyalty",null,3); add("Support tools","#a21caf","Service desk",cu,4); add("Loyalty","#db2777","Loyalty, Offers",cu,3);'+
  'add("Security","#475569","IAM, Audit",null,4);'+
  'ST.set.teams=T; paint(); }catch(e){ console.error("p171 stress",e); } });<\/script>';
/* ---------- the empty-state map inside Teams ---------- */
let esDoc=null;
function esSrc(){ if(esDoc!=null) return esDoc; let h=''; try{ h=JSON.parse($('#p171es').textContent); }catch(e){}
  if(!h||h==='@P171ES@') return esDoc='';
  const inj='<script>window.ES_MODE="map";<\/script><style id="p171in">#rail,#rev,#onb{display:none!important}'+
    '#cv{left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important}'+
    'html.p-dark{--canvas:#000000;--panel:#131417;--surface:#202226;--surface-strong:#2B2D33;--border:#24262A;--border-strong:#34373E;--line:#41444C;--text:#F5F5F5;--text-2:#B4B6BC;--text-3:#92959D;--accent:#FFFFFF;--accent-hover:#E4E4E7}'+
    'html.p-light{--canvas:#EEEEEE;--panel:#FFFFFF;--surface:#F4F4F4;--surface-strong:#E3E3E3;--border:#E3E3E3;--border-strong:#D4D4D8;--line:#D4D4D8;--text:#0A0A0A;--text-2:#52525B;--text-3:#71717A;--accent:#000000;--accent-hover:#1C1C1C}'+
    'html,body{background:var(--canvas)!important}'+
    /* FB173: the map sits straight on the V2 canvas: no intro card, no frame, no Open Galaxy, transparent background */
    ':root{color-scheme:normal!important}html,body,#cv,.cv{background:transparent!important;background-image:none!important}.mtop{display:none!important}[data-a=galaxy]{display:none!important}.ft:not(:has(>:not([data-a=galaxy]):not(.sp))){display:none!important}<\/style>';
  h=h.indexOf('<head>')>=0?h.replace('<head>','<head>'+inj):inj+h; const j=h.lastIndexOf('</body>'); return esDoc=j>0?h.slice(0,j)+P171_STRESS+h.slice(j):h+P171_STRESS; }
function mapTheme(){ const f=$('.p171 .p-map iframe'); if(!f) return; try{ const d=f.contentDocument; if(!d||!d.documentElement) return; const L=isLight();
  d.documentElement.classList.toggle('p-light',L); d.documentElement.classList.toggle('p-dark',!L); if(d.body) d.body.classList.toggle('light',L); }catch(e){} }

/* ---------- pages ---------- */
const PAGES={
  /* FB180 (16 Dec, Hamza): the gear on the business system card opens settings in this layer; Square's own settings sit under Business system */
  bsgen(){ const nm=X(safe(()=>document.querySelector('#cPanel > .card.sys .sys-h b').textContent,'Square'));
    return head('General','Name, owner and sync schedule for '+nm+'.','')+
      '<section class="b-card p-set"><label class="p-fd"><span>Name</span><span class="p-fr"><span class="p-in"><input value="'+nm+'" aria-label="Business system name"></span>'+TOAST('Save','pri','Name saved.')+'</span></label>'+
      '<label class="p-fd"><span>Owner team</span><span class="p-in"><select aria-label="Owner team">'+['Checkout team','Payments team','Platform team','Storefront team'].map(t=>'<option>'+t+'</option>').join('')+'</select></span><small>A business system is always owned by a team.</small></label>'+
      '<div class="p-fd"><span>Sync schedule</span><span class="b-seg" role="radiogroup" aria-label="Sync schedule">'+[['daily','Daily'],['push','On every push'],['manual','Manual only']].map(c=>'<button type="button" role="radio" aria-checked="'+(P.bsync===c[0])+'" class="'+(P.bsync===c[0]?'on':'')+'" data-p171="bsync" data-arg="'+c[0]+'">'+c[1]+'</button>').join('')+'</span></div></section>'+
      '<div class="p-h2">Danger zone</div><section class="b-card p-set">'+
      '<div class="b-line first"><span><b>Archive business system</b><small>Hides it from the list and stops syncing. Nothing is deleted, and you can restore it.</small></span>'+TOAST('Archive','sec','Archiving is not part of this prototype.')+'</div>'+
      '<div class="b-line"><span><b>Delete business system</b><small>Removes its Galaxy, questions and sync history. Repositories are not changed.</small></span>'+TOAST(I('trash-01',16)+'Delete','gh b-cancel','Deleting is not part of this prototype.')+'</div></section>'; },
  bsshare(){ const roles=['Owner','Can edit','Can edit','Can view','Can view'];
    return head('Sharing','Who can open this business system.',TOAST(I('plus',16)+'Invite people','pri','Invites are sent from Members.'))+
      '<section class="b-card p-set"><div class="b-line first"><span><b>Everyone in '+X(orgName())+'</b><small>Members of the organization can view the Galaxy, stories and specs.</small></span><button type="button" class="p-sw" role="switch" aria-checked="'+!!P.bsorg+'" aria-label="Everyone in the organization can view" data-p171="bsorg"></button></div>'+
      '<div class="b-line"><span><b>Link</b><small>'+X('app.syntroper.com/square')+'</small></span>'+TOAST(I('link-03',16)+'Copy link','sec','Link copied.')+'</div></section>'+
      '<div class="p-h2">People with access</div>'+table([['Person'],['Teams'],['Access'],['','r']],PEOPLE.slice(0,5).map((p,i)=>'<tr><td><div class="p-who">'+avatar(p[0],28)+'<span><b>'+X(p[0])+'</b><small>'+X(p[1])+'</small></span></div></td><td>'+X(p[3])+'</td><td>'+roles[i]+'</td><td class="r">'+(i?TOAST('Remove','gh','Access removed for '+p[0]+'.'):'')+'</td></tr>')); },
  teams(){ return head('Teams','Who owns which part of '+X(orgName())+'. Drag to move around, scroll to zoom.',
      TOAST(I('users-plus',16)+'Invite members','sec','Hover a team on the map and choose Add members.')+TOAST(I('plus',16)+'Create team','pri','Hover the organization card on the map and press + to add a team.'))+
      '<div class="p-map"><iframe title="Teams map"></iframe></div>'; },
  members(){ return head('Members',PEOPLE.length+' people in '+X(orgName())+'.',srch('Search members')+TOAST(I('user-plus-01',16)+'Invite member','pri','Invitation sent.'))+
      '<div class="p-box">'+table([[ck(),'w0'],['Member'],['Role'],['Teams'],['Last active'],['','r']],
        PEOPLE.map(p=>'<tr><td class="w0">'+ck()+'</td><td>'+who(p[0],p[1])+'</td><td>'+X(p[2])+'</td><td>'+X(p[3])+'</td><td>'+(p[4]==='Invited'?'<span class="p-chip">Invited</span>':X(p[4]))+'</td><td class="r">'+more(p[0])+'</td></tr>'))+pager()+'</div>'; },
  /* FB177 billing (Hamza, refs: Claude / FireBoard / Untitled UI): Overview · Plans · Seats · Invoices.
     Tables have no box, radius or side strokes: only dividers between rows. */
  billing(){ const t=P.tab||'overview', B2=P.bill;
    const used=9+B2.seat.filter(Boolean).length, tot=B2.seats, pct=Math.round(used/tot*100), cr=B2.credits, crPct=Math.round(cr.used/cr.total*100);
    const money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
    const bar=(p,warn)=>'<div class="b-bar'+(warn?' warn':'')+'"><i style="width:'+Math.min(100,p)+'%"></i></div>';
    const tabs='<div class="p-tabs" role="tablist" aria-label="Billing">'+[['overview','Overview'],['plans','Plans'],['seats','Seats'],['invoices','Invoices']].map(x=>'<button type="button" role="tab" class="p-tab '+(t===x[0]?'on':'')+'" aria-selected="'+(t===x[0])+'" data-p171="btab" data-arg="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
    const INV=[['INV-2026-0012','4 Dec 2026','Founding Live Context · Dec',249,'Paid'],['INV-2026-0011','4 Nov 2026','Founding Live Context · Nov',249,'Paid'],['INV-2026-0010','24 Oct 2026','AI credits · 10,000',20,'Paid'],['INV-2026-0009','4 Oct 2026','Founding Live Context · Oct',249,'Paid'],['INV-2026-0008','18 Sep 2026','2 extra seats',38,'Paid'],['INV-2026-0007','4 Sep 2026','Founding Live Context · Sep',249,'Refunded'],
      ['INV-2026-0006','4 Aug 2026','Founding Live Context · Aug',249,'Paid'],['INV-2026-0005','21 Jul 2026','AI credits · 10,000',20,'Paid'],['INV-2026-0004','4 Jul 2026','Founding Live Context · Jul',249,'Paid'],['INV-2026-0003','4 Jun 2026','Founding Live Context · Jun',249,'Paid'],['INV-2026-0002','12 May 2026','3 extra seats',57,'Paid'],['INV-2026-0001','4 May 2026','Founding Live Context · May',249,'Paid']];
    const invRows=L=>L.map(r=>'<tr><td><div class="b-inv">'+I('file-04',16)+'<span><b>'+r[0]+'</b><small>'+X(r[2])+'</small></span></div></td><td>'+r[1]+'</td><td>'+money(r[3])+'</td><td><span class="p-chip '+(r[4]==='Paid'?'ok':'')+'">'+(r[4]==='Paid'?I('check',12):'')+r[4]+'</span></td>'+
      '<td class="r" style="white-space:nowrap">'+TOAST(I('eye',16),'gh ic sm','Opening '+r[0]+'.','View '+r[0])+TOAST(I('download-01',16),'gh ic sm','Downloading '+r[0]+'.pdf','Download '+r[0])+'</td></tr>');
    /* FB187: one invoices block on Overview and Invoices. The billing card stays full height; only the table scrolls (header sticks), pager pinned under it */
    const invTable=L=>table([['Invoice'],['Date'],['Amount'],['Status'],['','r']],invRows(L));
    const invBlock=ttl=>'<div class="b-invs"><div class="b-filt'+(ttl?' ttl':'')+'">'+(ttl?'<b>Invoices</b><span class="sp"></span>'+srch('Search invoices'):srch('Search invoices')+'<span class="sp"></span>')+B(I('calendar',16)+'All time','sec')+B(I('filter-lines',16)+'Status','sec')+TOAST(I('download-01',16)+'Download all','sec','Preparing a zip of '+INV.length+' invoices.')+'</div>'+
      '<div class="b-invsc">'+invTable(INV)+'</div>'+pager()+'</div>';
    let h=head('Billing','Your plan, AI credits, seats and invoices for '+X(orgName())+'.','')+tabs;
    if(t==='overview'&&B2.plan==='free'){   /* FB206: Free organization */
      const FP=window.SyntroperPlans;
      h+='<section class="b-card b-plan"><div class="b-ph"><div><div class="b-k">Current plan</div><h2>Free <span class="p-chip">Context snapshot</span></h2><p>One AWS account snapshot, 2 workloads and up to 5 members. Upgrade for Azure, unlimited workloads and up to 20 seats.</p></div>'+
          '<div class="b-price"><b>$0</b><small>free forever</small></div></div>'+
        '<div class="b-meta"><span>'+I('users-01',16)+'<b>5 of 5</b> members</span><span>'+I('layers-three-01',16)+'<b>2 of 2</b> workloads</span><span>'+I('cloud-01',16)+'AWS only</span></div>'+
        '<div class="b-bar g206"><i style="width:100%"></i></div>'+
        '<div class="b-acts"><span class="sp"></span>'+ACTB('Compare plans','sec','btab','plans')+ACTB(I('zap',16)+'Upgrade plan','pri','bupg','live')+'</div></section>'; }
    else if(t==='overview'){
      h+='<section class="b-card b-plan"><div class="b-ph"><div><div class="b-k">Current plan</div><h2>Founding Live Context <span class="p-chip">'+(P.bill.cycle==='yr'?'Yearly':'Monthly')+'</span></h2><p>Live context for your AWS accounts, refreshed on a schedule. For small teams.</p></div>'+
          '<div class="b-price"><b>'+(P.bill.cycle==='yr'?'$2,390':'$249')+'</b><small>'+(P.bill.cycle==='yr'?'per year':'per month')+'</small></div></div>'+
        '<div class="b-meta"><span>'+I('calendar',16)+'Renews on <b>4 Jan 2027</b></span><span>'+I('file-04',16)+'Next invoice <b>'+money(249+B2.extra*19)+'</b></span><span>'+I('users-01',16)+'<b>'+used+' of '+tot+'</b> seats used</span></div>'+
        bar(pct,pct>=90)+
        '<div class="b-acts">'+ACTB('Cancel plan','gh b-cancel','bdlg','cancel')+'<span class="sp"></span>'+ACTB('Compare plans','sec','btab','plans')+ACTB(I('zap',16)+'Upgrade plan','pri','btab','plans')+'</div></section>'+
        '<div class="b-two">'+
        '<section class="b-card"><div class="b-h"><b>AI credits</b><span class="sp"></span>'+ACTB(I('plus',16)+'Buy credits','sec','bdlg','credits')+'</div>'+
          '<div class="b-big">'+(cr.total-cr.used).toLocaleString('en-US')+'<small> credits left</small></div><p class="p-sub">'+cr.used.toLocaleString('en-US')+' of '+cr.total.toLocaleString('en-US')+' used this period · resets 4 Jan</p>'+bar(crPct,crPct>=80)+
          '<div class="b-line"><span><b>Auto-reload</b><small>Add 10,000 credits ($20) when fewer than 2,000 are left</small></span><button type="button" class="p-sw" role="switch" aria-checked="'+!!B2.auto+'" aria-label="Auto-reload credits" data-p171="bauto"></button></div></section>'+
        '<section class="b-card"><div class="b-h"><b>Payment method</b><span class="sp"></span>'+ACTB('Update','sec','bdlg','card')+'</div>'+
          '<div class="b-cc"><span class="p-visa">VISA</span><span><b>Visa ending in '+B2.card+'</b><small>Expires '+B2.exp+' · Default</small></span></div>'+
          '<div class="b-line"><span><b>Billing email</b><small>'+X(mail())+'</small></span>'+TOAST('Edit','gh','Billing email can be changed in the full product.')+'</div>'+
          '<div class="b-line"><span><b>Billing address</b><small>'+X(orgName())+' Inc. · 1955 Broadway, Oakland CA 94612 · VAT US-82-1234567</small></span>'+TOAST('Edit','gh','Billing address can be changed in the full product.')+'</div></section></div>'+
        invBlock(true); }
    if(t==='plans'){   /* FB206: the shared plan cards (source/plans.js), identical to onboarding's "Choose your plan" */
      const FP=window.SyntroperPlans, order=['free','live','msp','ent'], cur=B2.plan;
      h+=(FP?FP.cards({key:'billing',cycle:B2.cycle,current:cur,noRedraw:true,onCycle:c=>{ B2.cycle=c; paint(false); },
          onPick:id=>{ if(id==='ent') return say('Our team will email you within one working day.'); if(order.indexOf(id)<order.indexOf(cur)) return say('Downgrades take effect at the end of the billing period.'); billAct('bupg',id); }}):'')+
        '<div class="p-h2">Need more?</div><div class="b-two">'+
        '<section class="b-card b-row"><span class="b-ic">'+I('stars-02',18)+'</span><span><b>AI credits</b><small>10,000 credits for $20. They never expire.</small></span>'+ACTB('Buy credits','sec','bdlg','credits')+'</section>'+
        '<section class="b-card b-row"><span class="b-ic">'+I('user-plus-01',18)+'</span><span><b>Extra seats</b><small>$19 per seat per month, prorated.</small></span>'+ACTB('Buy seats','sec','bdlg','seats')+'</section></div>'; }
    if(t==='seats'){ const inv=PEOPLE.filter(p=>p[4]==='Invited').length;
      h+='<div class="b-stats">'+[['Total seats',tot],['Assigned',used],['Available',Math.max(0,tot-used)],['Pending invites',inv]].map(s=>'<div><span class="p-sub">'+s[0]+'</span><b>'+s[1]+'</b></div>').join('')+'</div>'+bar(pct,pct>=90)+
        '<div class="p-h2">Members<span class="sp"></span>'+srch('Search members')+ACTB(I('plus',16)+'Buy seats','pri','bdlg','seats')+'</div>'+
        table([['Member'],['Role'],['Seat'],['Last active'],['','r']],PEOPLE.map((p,i)=>{ const on=B2.seat[i], invd=p[4]==='Invited';
          const st=invd?'<span class="p-chip">Invited</span>':on?'<span class="p-chip ok">'+I('check',12)+'Assigned</span>':'<span class="p-chip">No seat</span>';
          const act=i===0?'<span class="p-mut">You</span>':invd?ACTB('Revoke invite','gh','bseat',i):on?ACTB('Remove seat','gh','bseat',i):ACTB('Assign seat','sec','bseat',i);
          return '<tr><td>'+who(p[0],p[1])+'</td><td>'+X(p[2])+'</td><td>'+st+'</td><td>'+X(p[4])+'</td><td class="r">'+act+'</td></tr>'; })); }
    if(t==='invoices'){
      h+=invBlock(); }
    return h; },
  activity(){ const E=[['Oliver Fox','github','connected the <b>acme/shipping-rates</b> repository','12 min ago'],['Sarah Reid','users-01','invited <b>3 people</b> to the Checkout team','1 hour ago'],['Hamza Mamba','refresh-cw-01','started a scan of <b>'+X(orgName())+'</b>','3 hours ago'],['Priya Nair','message-text-square-01','commented on <b>Complete Checkout</b>','Yesterday'],['Daniel Kim','play-square','created the story <b>How an order flows end to end</b>','Yesterday'],['Maya Chen','calendar','changed the scan schedule to <b>every night</b>','2 days ago'],['Leo Grant','user-plus-01','joined <b>'+X(orgName())+'</b>','3 days ago']];
    return head('Activity','Everything that changed in '+X(orgName())+'.',ACTB(I('check',16)+'Mark all as read','sec','read'))+
      '<div class="p-feed">'+E.map((e,i)=>'<div class="p-ev '+(P.read||i>3?'read':'')+'"><span class="p-av">'+avatar(e[0],32)+'<span class="src">'+(e[1]==='github'?gh(12):I(e[1],12))+'</span></span><div class="tx"><b>'+X(e[0])+'</b> '+e[2]+'<span class="tm">'+e[3]+'</span></div><span class="un" aria-label="Unread"></span></div>').join('')+'</div>'; },
  apps(){ const none=noCode();
    const cols=[[ck(),'w0'],['Source'],['Status'],['Type'],['Last activity'],['','r']];
    const rows=[['github','GitHub','square-dev · 3 repositories','Source code','12 min ago'],['aws','AWS','Production · us-east-1','Cloud','1 hour ago']];
    return head('Sources','The tools Syntroper reads to map '+X(orgName())+'.',B(I('calendar',16)+'All time','sec')+B(I('filter-lines',16)+'Filters','sec')+srch('Search sources')+ACTB(I('plus',16)+'Add source','pri','addint'))+
      '<div class="p-box">'+(none?table(cols,[])+'<div class="p-empty"><span class="ei">'+I('database-01',22)+'</span><b>No sources connected yet</b><p>Connect GitHub, AWS or Azure so Syntroper can map your system.</p>'+ACTB(I('plus',16)+'Add source','pri','addint')+'</div>'
        :table(cols,rows.map(r=>'<tr><td class="w0">'+ck()+'</td><td><div class="p-who"><span class="p-logo">'+LOGO[r[0]]+'</span><span><b>'+r[1]+'</b><small>'+r[2]+'</small></span></div></td><td><span class="p-chip ok"><span class="dot"></span>Connected</span></td><td>'+r[3]+'</td><td>'+r[4]+'</td><td class="r">'+more(r[1])+'</td></tr>')))+pager()+'</div>'; },
  profile(){ return head('My profile','How you appear to people in '+X(orgName())+'.',TOAST('Save changes','pri','Profile saved.'))+
      '<div class="p-fld" style="margin-bottom:24px"><label>Profile photo</label><div style="display:flex;align-items:center;gap:12px">'+avatar(me(),64)+TOAST(I('upload-01',16)+'Upload photo','sec','Choose a PNG or JPG under 2 MB.')+TOAST('Remove','gh','Photo removed.')+'</div></div>'+
      '<div class="p-grid2"><div class="p-fld"><label for="p171nm">Name</label><span class="p-in"><input id="p171nm" value="'+X(me())+'"></span></div>'+
      '<div class="p-fld"><label for="p171em">Email address</label><span class="p-in">'+I('mail-01',16)+'<input id="p171em" type="email" value="'+X(mail())+'"></span></div>'+
      '<div class="p-fld"><label for="p171ap">Authentication provider</label><span class="p-in ro">'+LOGO.google+'<input id="p171ap" value="Google" readonly></span></div>'+
      '<div class="p-fld"><label for="p171id">Account ID</label><span class="p-in ro mono"><input id="p171id" value="c2d06f1-ed93-41e3-8591d61d0v512" readonly>'+TOAST(I('clipboard',16),'gh ic sm','Account ID copied.','Copy account ID')+'</span></div></div>'; },
  notifications(){ const R=[['Team activity','Updates from everyone in your organization'],['Mentions and replies','When someone mentions you or replies to your comment'],['Scan finished','When a scan of a business system completes or fails'],['Package and contract updates','New versions of packages, APIs and events you use'],['Weekly summary','A Monday email with what changed last week']];
    return head('Notifications','Choose what Syntroper tells you about.','')+'<div class="p-rows">'+R.map((r,i)=>'<div class="p-row"><div class="tx"><b>'+r[0]+'</b><small>'+r[1]+'</small></div><button type="button" class="p-sw" role="switch" aria-checked="'+P.notif[i]+'" aria-label="'+X(r[0])+'" data-p171="notif" data-arg="'+i+'"></button></div>').join('')+'</div>'; },
  hotkeys(){ const K=[['Search',['⌘','K']],['Ask Syntroper',['⌘','J']],['Show or hide the sidebar',['⌘','B']],['Zoom in',['+']],['Zoom out',['−']],['Fit to screen',['⇧','1']],['Add a comment',['C']],['Close a panel',['Esc']]];
    return head('Hotkeys','Keyboard shortcuts you can use anywhere in Syntroper.','')+'<div class="p-rows">'+K.map(k=>'<div class="p-row"><div class="tx"><b>'+k[0]+'</b></div><span class="p-kbd">'+k[1].map(c=>'<kbd>'+c+'</kbd>').join('')+'</span></div>').join('')+'</div>'; },
  themes(){ const L=isLight(); const pv=(bg,c1,c2)=>'<div class="pv" style="background:'+bg+'"><i style="width:34%;background:'+c1+'"></i><i style="flex:1;background:'+c2+'"></i></div>';
    return head('Themes','Pick how Syntroper looks on this device.','')+'<div class="p-themes">'+
      '<button type="button" class="p-th '+(!L?'on':'')+'" aria-pressed="'+!L+'" data-p171="theme" data-arg="dark">'+pv('#000000','#131417','#0B0B0C')+'Dark</button>'+
      '<button type="button" class="p-th '+(L?'on':'')+'" aria-pressed="'+L+'" data-p171="theme" data-arg="light">'+pv('#EEEEEE','#FFFFFF','#F7F7F7')+'Light</button>'+
      '<button type="button" class="p-th" aria-pressed="false" data-p171="theme" data-arg="system"><div class="pv" style="background:linear-gradient(90deg,#000 50%,#EEE 50%)"><i style="width:34%;background:#131417"></i><i style="flex:1;background:#fff"></i></div>System</button></div>'; },
  stories(){ const ALL=[['How an order flows end to end','Complete Checkout','2h ago','code'],['Logistics API for new backend hires','Shipping','Just now','code'],['Payments: retries and refunds','Payments','Yesterday','code'],['The storefront in five minutes','Storefront','3 days ago','code'],
      ['Where checkout runs on AWS','Checkout workload','Today','cloud'],['Payments failover across regions','Payments workload','Last week','cloud']];
    const T=[['all','All stories'],['code','Codebase'],['cloud','Cloud']], cur=P.stab||'all', S=ALL.filter(s=>cur==='all'||s[3]===cur);
    const kind=s=>s[3]==='cloud'?I('cloud-01',12):I('atom-01',12);
    const tabs='<div class="p-tabs" role="tablist" aria-label="Story type">'+T.map(t=>'<button type="button" role="tab" class="p-tab '+(cur===t[0]?'on':'')+'" aria-selected="'+(cur===t[0])+'" data-p171="stab" data-arg="'+t[0]+'">'+t[1]+'<span class="p-ct">'+ALL.filter(s=>t[0]==='all'||s[3]===t[0]).length+'</span></button>').join('')+'</div>';
    const access='<span class="p-acc" title="Everyone in the organization · editing locked">'+I('building-07',16)+I('lock-01',16)+'</span>';
    const acts=s=>TOAST(I('share-07',16),'gh ic sm','Link copied.','Share '+s[0])+more(s[0]);
    const body=true /* FB174: cards approved */
      ? '<div class="p-scards">'+S.map(s=>'<article class="p-sc"><div class="p-sc-th '+s[3]+'"><span class="p-sc-play">'+I('play-square',22)+'</span><span class="p-sc-acts">'+acts(s)+'</span></div>'+
          '<div class="p-sc-bd"><b>'+X(s[0])+'</b><span class="p-chip">'+kind(s)+X(s[1])+'</span><div class="p-sc-mt"><span class="p-sc-own">'+avatar(me(),20)+'You</span><span class="p-sc-dot"></span>'+access+'<span class="sp"></span><span class="p-mut">'+s[2]+'</span></div></div></article>').join('')+'</div>'
      : '<div class="p-box">'+table([[ck(),'w0'],['Story'],['Owner'],['Access'],['Last updated'],['','r']],S.map(s=>
        '<tr><td class="w0">'+ck()+'</td><td><div class="p-who p-story"><span class="p-thumb">'+I('play-square',18)+'</span><span><b>'+X(s[0])+'</b><span class="p-chip">'+kind(s)+X(s[1])+'</span></span></div></td>'+
        '<td><div class="p-who">'+avatar(me(),24)+'<span style="color:var(--v2-text)">You</span></div></td><td>'+access+'</td><td>'+s[2]+'</td>'+
        '<td class="r" style="white-space:nowrap">'+acts(s)+'</td></tr>'))+pager()+'</div>';
    return head('Stories','Every architecture story you can open in '+X(orgName())+'.',srch('Search stories')+TOAST(I('plus',16)+'New story','pri','Pick a use case on the Galaxy, then choose Record story.'))+tabs+body; },
  snap(){ /* FB196: final open sandbox (Sandbox_Snapshot_Final.html): status + actions on the title line, counts in the subtitle, files in an edge-to-edge dark well */
    const R=[['Payments platform · Q3 backup','Payments','26 Aug 2026',16,[['snt-iam-roles-stack.yaml',73,63],['snt-staging-stack.yaml',42,37],['snt-dev-stack.yaml',17,41],['snt-vpc-stack.yaml',22,31],['snt-networking-stack.yaml',12,24],['snt-notification-stack.yaml',12,18]]],
      ['Checkout staging · before the Stripe change','Checkout','2 Sep 2026',9,[['checkout-api-stack.yaml',48,61],['checkout-queue-stack.yaml',19,22],['stripe-webhooks-stack.yaml',14,17],['checkout-db-stack.yaml',31,28],['checkout-cdn-stack.yaml',9,11],['checkout-iam-stack.yaml',26,19]]],
      ['Platform networking audit','Platform','14 Sep 2026',5,[['core-vpc-stack.yaml',38,44],['transit-gateway-stack.yaml',21,26],['dns-stack.yaml',8,12],['edge-firewall-stack.yaml',16,19]]]];
    const n=r=>r[4].reduce((a,f)=>a+f[2],0);
    return head('Sandboxes','A sandbox bundles YAML files and gets its own workload classification, separate from the live AWS scan.',TOAST(I('plus',16)+'Create sandbox','pri','Drop CloudFormation or Terraform files to create a sandbox.'))+
      '<div style="display:flex;gap:8px;margin-bottom:12px">'+srch('Search sandboxes')+'<span style="flex:1"></span>'+B(I('filter-lines',16)+'Filters','sec')+'</div>'+
      '<div class="p-box p-sbxs">'+R.map((r,i)=>'<div class="p-sbx p196 '+(P.sbx[i]?'open':'')+'"><button type="button" class="hd" data-p171="sbx" data-arg="'+i+'" aria-expanded="'+!!P.sbx[i]+'"><span class="chv">'+I('chevron-right',16)+'</span>'+
        '<span class="tx"><b>'+X(r[0])+'<span class="p-chip ok"><span class="dot"></span>Completed</span></b><small>'+avatar(r[1],16)+'<span>'+X(r[1])+' team · '+X(r[2])+'<span class="op"> · '+r[3]+' workloads · '+n(r)+' items</span></span></small></span>'+
        '<span class="mt">'+I('file-04',14)+r[4].length+' files · '+n(r)+' items · '+r[3]+' workloads</span></button>'+
        '<span class="acts">'+TOAST(I('arrow-up-right',16)+'Open in Workload','pri','Opening '+r[0]+' in Workloads.')+TOAST(I('plus',16)+'Add files','sec','Drop YAML files to add them.')+more(r[0])+'</span>'+
        '<div class="bd"><div><div class="p-well"><div class="p-h2">Files<span class="ct">'+r[4].length+'</span><span class="sp"></span>'+TOAST(I('download-01',16)+'Download all','gh','Downloading '+r[4].length+' files.')+'</div>'+
        '<div class="p-files">'+r[4].map(f=>'<div class="p-file">'+I('file-04',16)+'<span class="nm">'+X(f[0])+'</span><span class="sz">'+f[2]+' items · '+f[1]+' KB</span>'+more(f[0])+'</div>').join('')+'</div></div></div></div></div>').join('')+'</div>'; }
};
const TITLES={bsgen:'General',bsshare:'Sharing',teams:'Teams',members:'Members',billing:'Billing',activity:'Activity',apps:'Sources',profile:'My account',security:'Security',notifications:'Notifications',hotkeys:'Hotkeys',themes:'Themes',stories:'Stories',snap:'Sandboxes'};

/* ---------- shell ---------- */
let card=null, side=null;
function host(){ return $('#vCodona'); }
function ensure(){ const h=host(); if(!h) return false;
  if(!card||!card.isConnected){ card=document.createElement('section'); card.className='p171'; card.setAttribute('aria-label','Page'); h.appendChild(card); }
  if(!side||!side.isConnected){ side=document.createElement('aside'); side.className='p171side'; side.setAttribute('aria-label','Settings menu'); h.appendChild(side); }
  return true; }
function place(){ if(!P.area||!card) return; const h=host(), pn=$('#cPanel'); if(!h) return; const hr=h.getBoundingClientRect();
  const nvs=pn&&pn.querySelector(':scope > section:not(.sys)'); let pr=pn?pn.getBoundingClientRect():null; const nr=nvs?nvs.getBoundingClientRect():null; if(!pr||pr.width<40||pr.height<40) pr={left:hr.left+12,right:hr.left+12,top:hr.top+12,bottom:hr.bottom-12,width:0,height:hr.height-24};
  const m=Math.max(8,Math.round(pr.left-hr.left)), top=Math.round(pr.top-hr.top), bot=Math.round(hr.bottom-pr.bottom);
  const left=pr.width>40?Math.round(pr.right-hr.left)+8:m;
  const st=card.style; st.left=left+'px'; st.top=top+'px'; st.right=m+'px'; st.bottom=Math.max(8,bot)+'px';
  const sysC=pn&&pn.querySelector(':scope > .sys'), sr=sysC?sysC.getBoundingClientRect():null;
  const LAY=window.P171_LAYOUT||'';
  if(LAY&&side&&sr&&sr.height>20&&P.area!=='sys'){ const s2=side.style, t0=Math.round(sr.top-hr.top);
    if(LAY==='center'){ const sw=Math.min(280,Math.round(sr.width)), gap=12, pad=32, W=Math.round(hr.width)-2*m, ww=Math.max(480,Math.min(1200,W-sw-gap-2*pad)), gw=sw+gap+ww, gl=m+Math.max(0,Math.round((W-gw)/2));
      st.left=m+'px'; card.style.setProperty('--v182-ml',Math.max(0,gl+sw+gap-m-pad)+'px'); card.style.setProperty('--v182-w',ww+'px');
      s2.left=gl+'px'; s2.top=(top+48)+'px'; s2.width=sw+'px'; s2.bottom='auto'; s2.maxHeight=Math.max(120,Math.round(hr.height-top-48-Math.max(8,bot)))+'px'; }
    else { s2.left=Math.round(sr.left-hr.left)+'px'; s2.top=t0+'px'; s2.width=Math.round(sr.width)+'px'; s2.bottom='auto'; s2.maxHeight=Math.max(120,Math.round(hr.height-t0-Math.max(8,bot)))+'px';
      const rr=side.getBoundingClientRect(); if(rr.width>40) st.left=Math.round(rr.right-hr.left)+8+'px'; } }
  else if(side&&sr&&sr.height>20&&P.area!=='sys'){ const s2=side.style, t2=Math.round(sr.bottom-hr.top)+10; s2.left=Math.round(sr.left-hr.left)+'px'; s2.top=t2+'px'; s2.width=Math.round(sr.width)+'px'; s2.bottom='auto'; s2.maxHeight=Math.max(120,Math.round(hr.height-t2-Math.max(8,bot)))+'px'; }
  else if(side){ const s2=side.style, q=nr&&nr.width>40?nr:pr; s2.left=Math.round(q.left-hr.left)+'px'; s2.top=Math.round(q.top-hr.top)+'px'; s2.width=Math.round(q.width)+'px'; s2.bottom='auto'; s2.maxHeight=Math.max(120,Math.round(hr.height-top-Math.max(8,bot)))+'px'; } }
function sideHTML(){ const A=AREAS[P.area]; if(!A) return '';
  return '<div class="cd nv">'+(window.P171_BACK?'<button type="button" class="it bk2" data-p171="close">'+I('arrow-left',18)+'<span>Back to Galaxy</span></button><div class="v182-sep"></div>':'')+'<nav aria-label="'+X(A.title())+'">'+A.nav.map(g=>'<div class="sec">'+X(g[0])+'</div>'+g[1].map(it=>'<button type="button" class="it '+(P.page===it[0]?'on':'')+'" '+(P.page===it[0]?'aria-current="page"':'')+' data-p171="go" data-arg="'+it[0]+'">'+I(it[2],18)+'<span>'+X(it[1])+'</span></button>').join('')).join('')+'</nav></div>'; }
function paint(focus){ if(!ensure()) return; const B=document.body;
  const sys=P.area==='sys';
  B.setAttribute('data-p171page',P.page||'');
  B.classList.add('p171-on'); B.classList.toggle('p171-side',!sys); B.classList.toggle('p171-sys',sys);
  B.classList.toggle('p171-stories',sys&&P.page==='stories'); B.classList.toggle('p171-snap',sys&&P.page==='snap');
  side.hidden=sys; if(!sys) side.innerHTML=sideHTML();
  const fill=P.page==='teams'&&!EXT.teams;
  card.dataset.page=P.page; card.dataset.btab=P.page==='billing'?(P.tab||'overview'):''; card.innerHTML='<div class="p-scroll'+(fill?' fill':'')+'"><div class="p-wrap'+(P.page==='billing'?' wide':'')+'">'+(PAGES[P.page]?PAGES[P.page]():'')+'</div></div>';
  card.setAttribute('aria-label',TITLES[P.page]||'Page');
  if(fill){ const f=$('.p-map iframe',card), src=esSrc(); if(f){ if(src){ f.addEventListener('load',mapTheme); f.srcdoc=src; } else f.replaceWith(Object.assign(document.createElement('div'),{className:'p-empty',innerHTML:'<b>Teams map</b><p>The map is added when the prototype is built.</p>'})); } }
  place(); if(EXT.after) try{ EXT.after(P.page); }catch(x){ console.error('p205 after',x); } requestAnimationFrame(()=>{ card.classList.add('in'); if(!sys) side.classList.add('in'); });
  if(focus){ const h1=$('h1',card); if(h1) h1.focus({preventScroll:true}); } }
function closeMenus(){ try{ if(S.nav&&S.nav.me){ S.nav.me=false; render(); } }catch(e){} try{ if(S.cx) S.cx.pop=null; }catch(e){} }
function open(area,page){ closeMenus(); if(P.area!==area||P.page!==page) P.tab='overview'; P.area=area; P.page=page; paint(true);
  clearInterval(P.tick); P.tick=setInterval(place,300); }
function close(){ if(!P.area) return; P.area=null; P.page=null; clearInterval(P.tick); const B=document.body;
  ['p171-on','p171-side','p171-sys','p171-stories','p171-snap'].forEach(c=>B.classList.remove(c)); B.removeAttribute('data-p171page');
  if(card){ card.classList.remove('in'); card.innerHTML=''; delete card.dataset.page; } if(side){ side.classList.remove('in'); side.innerHTML=''; } dlgClose(); }
addEventListener('resize',place);

/* ---------- dialog: add a source (FB172: Apps/Integrations are called Sources) ---------- */
let dlg=null;
function dlgOpen(){ dlgClose(); dlg=document.createElement('div'); dlg.className='p171dlg'; dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true'); dlg.setAttribute('aria-label','Add a source');
  const L=[['github','GitHub','Repositories, branches and dependency files','Source code'],['aws','AWS','Accounts, workloads and regions','Cloud'],['azure','Azure','Subscriptions and resource groups','Cloud'],['confluence','Confluence','Architecture docs linked to the Galaxy','Docs']];
  const on=k=>!noCode()&&(k==='github'||k==='aws');
  dlg.innerHTML='<div class="pn"><div class="dh"><h3>Add a source</h3><span class="sp"></span>'+srch('Search sources')+'<button type="button" class="p-btn ic gh" data-p171="dclose" aria-label="Close">'+I('x-close',18)+'</button></div>'+
    [['Source code',['github']],['Cloud',['aws','azure']],['Docs',['confluence']]].map(g=>'<div class="p-dsec">'+g[0]+'</div><div class="p-intg">'+g[1].map(k=>{ const r=L.find(x=>x[0]===k);
      return '<div class="p-ig"><span class="p-logo">'+LOGO[k]+'</span><span class="tx"><b>'+r[1]+'</b><small>'+r[2]+'</small></span>'+(on(k)?'<span class="p-chip ok">'+I('check',12)+'Connected</span>':TOAST('Connect','sec',r[1]+' connection opens in a new window.'))+'</div>'; }).join('')+'</div>').join('')+'</div>';
  document.body.appendChild(dlg); requestAnimationFrame(()=>dlg&&dlg.classList.add('in')); const i=$('input',dlg); if(i) i.focus(); }
function dlgClose(){ if(dlg){ const d=dlg; dlg=null; d.classList.remove('in'); setTimeout(()=>d.remove(),180); } }

/* ---------- FB177 billing dialogs: buy credits, buy seats, update card, cancel plan ---------- */
function billDlg(kind){ dlgClose(); const B2=P.bill; dlg=document.createElement('div'); dlg.className='p171dlg b-dlg'; dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true');
  const T={credits:'Buy AI credits',seats:'Buy seats',card:'Update payment method',cancel:'Cancel your plan?'}[kind]; dlg.setAttribute('aria-label',T);
  let b='';
  if(kind==='credits'){ const PK=[[10000,20],[50000,90],[100000,160]]; if(P.bpk==null) P.bpk=0;
    b='<p class="p-sub" style="font-size:14px;line-height:22px">Credits are used by agents and AI chat. They never expire and are shared by the whole organization.</p><div class="b-packs" role="radiogroup" aria-label="Credit pack">'+
      PK.map((k,i)=>'<button type="button" role="radio" aria-checked="'+(P.bpk===i)+'" class="b-pk '+(P.bpk===i?'on':'')+'" data-p171="bpk" data-arg="'+i+'"><b>'+k[0].toLocaleString('en-US')+'</b><small>credits</small><span>$'+k[1]+'</span>'+(i===2?'<em>Best value</em>':'')+'</button>').join('')+'</div>'+
      '<div class="b-sum"><span>Charged to Visa ending in '+B2.card+'</span><b>$'+PK[P.bpk][1]+'.00</b></div>'+
      '<div class="b-da">'+ACTB('Cancel','gh','dclose')+ACTB('Buy '+PK[P.bpk][0].toLocaleString('en-US')+' credits','pri','bok','credits')+'</div>'; }
  if(kind==='seats'){ if(!P.bq) P.bq=2;
    b='<p class="p-sub" style="font-size:14px;line-height:22px">Each seat lets one member use Codona and Arcus. New seats are prorated until 4 Jan 2027.</p>'+
      '<div class="b-qty"><span><b>Seats</b><small>$19 per seat / month</small></span><span class="b-step">'+ACTB(I('minus',16),'sec ic','bq','-1')+'<b aria-live="polite">'+P.bq+'</b>'+ACTB(I('plus',16),'sec ic','bq','1')+'</span></div>'+
      '<div class="b-sum"><span>'+B2.seats+' → '+(B2.seats+P.bq)+' seats · due today (prorated)</span><b>$'+(P.bq*12.67).toFixed(2)+'</b></div>'+
      '<div class="b-da">'+ACTB('Cancel','gh','dclose')+ACTB('Buy '+P.bq+' seat'+(P.bq>1?'s':''),'pri','bok','seats')+'</div>'; }
  if(kind==='card'){
    b='<div class="p-fld"><label for="bcn">Card number</label><span class="p-in">'+I('credit-card-02',16)+'<input id="bcn" inputmode="numeric" placeholder="1234 1234 1234 1234"></span></div>'+
      '<div class="p-grid2" style="margin-top:12px"><div class="p-fld"><label for="bce">Expiry</label><span class="p-in"><input id="bce" placeholder="MM / YY"></span></div><div class="p-fld"><label for="bcc">CVC</label><span class="p-in"><input id="bcc" inputmode="numeric" placeholder="123"></span></div></div>'+
      '<div class="p-fld" style="margin-top:12px"><label for="bcname">Name on card</label><span class="p-in"><input id="bcname" value="'+X(me())+'"></span></div>'+
      '<label class="p-ck" style="margin-top:12px"><input type="checkbox" checked><i>'+tick+'</i>Make this the default card</label>'+
      '<div class="b-da">'+ACTB('Cancel','gh','dclose')+ACTB('Save card','pri','bok','card')+'</div>'; }
  if(kind==='cancel'){
    b='<p class="p-sub" style="font-size:14px;line-height:22px">Founding Live Context stays active until <b style="color:var(--v2-text)">4 Jan 2027</b>. After that '+X(orgName())+' moves to Free: one account snapshot, no scheduled refresh, and unused AI credits are kept.</p>'+
      '<div class="b-da">'+ACTB('Keep my plan','sec','dclose')+TOAST('Cancel plan','pri b-danger','Your plan will end on 4 Jan 2027.')+'</div>'; }
  dlg.innerHTML='<div class="pn"><div class="dh"><h3>'+T+'</h3><span class="sp"></span><button type="button" class="p-btn ic gh" data-p171="dclose" aria-label="Close">'+I('x-close',18)+'</button></div>'+b+'</div>';
  document.body.appendChild(dlg); requestAnimationFrame(()=>dlg&&dlg.classList.add('in')); dlg._k=kind; }
function billAct(a,g){ const B2=P.bill;
  if(a==='bdlg'){ billDlg(g); return true; }
  if(a==='bseat'){ const i=+g; if(PEOPLE[i][4]==='Invited'){ PEOPLE[i][4]='Revoked'; PEOPLE.splice(i,1); B2.seat.splice(i,1); paint(false); return true; }
    if(!B2.seat[i]&&9+B2.seat.filter(Boolean).length>=B2.seats){ billDlg('seats'); return true; } B2.seat[i]=B2.seat[i]?0:1; paint(false); return true; }
  if(a==='bcycle'){ B2.cycle=g; paint(false); return true; }
  if(a==='bupg'){ const FP=window.SyntroperPlans; if(!FP) return true;   /* FB206: upgrade = Stripe Checkout, then back on Billing with the new plan */
    FP.checkout({plan:g,cycle:B2.cycle,email:mail(),org:orgName(),onPaid:r=>{ B2.plan=r.plan; B2.cycle=r.cycle; P.tab='overview'; paint(false);
      try{ window.dispatchEvent(new CustomEvent('syn-plan',{detail:r})); }catch(x){} }}); return true; }
  if(a==='bauto'){ B2.auto=!B2.auto; paint(false); return true; }
  if(a==='bpk'){ P.bpk=+g; billDlg('credits'); return true; }
  if(a==='bq'){ P.bq=Math.max(1,Math.min(50,(P.bq||2)+(+g))); billDlg('seats'); return true; }
  if(a==='bok'){ if(g==='credits'){ B2.credits.total+=[10000,50000,100000][P.bpk||0]; }
    if(g==='seats'){ B2.seats+=P.bq; B2.extra+=P.bq; P.bq=2; }
    if(g==='card'){ const v=(($('#bcn')||{}).value||'').replace(/\D/g,''); B2.card=v.length>=4?v.slice(-4):'4242'; B2.exp=(($('#bce')||{}).value||'12/30').replace(/\s/g,'')||'12/30'; }
    dlgClose(); paint(false); return true; }
  return false; }

/* ---------- events (window capture: before the Codona handlers) ---------- */
addEventListener('click',e=>{ const t=e.target; if(!(t instanceof Element)) return;
  const mine=t.closest('[data-p171]');
  if(mine){ e.preventDefault(); e.stopPropagation(); const a=mine.dataset.p171, g=mine.dataset.arg;
    if(a==='close') return close();
    if(a==='go'){ P.page=g; P.tab='overview'; return paint(true); }
    if(a==='btab'){ P.tab=g; return paint(false); }
    if(a==='bsync'){ P.bsync=g; return paint(false); }
    if(a==='bsorg'){ P.bsorg=!P.bsorg; mine.setAttribute('aria-checked',P.bsorg); return; }
    if(a==='stab'){ P.stab=g; return paint(false); }
    if(billAct(a,g)) return;
    if(a==='read'){ P.read=true; return paint(false); }
    if(a==='notif'){ P.notif[+g]=!P.notif[+g]; mine.setAttribute('aria-checked',P.notif[+g]); return; }
    if(a==='sbx'){ P.sbx[+g]=!P.sbx[+g]; const r=mine.closest('.p-sbx'); r.classList.toggle('open',!!P.sbx[+g]); mine.setAttribute('aria-expanded',!!P.sbx[+g]); return; }
    if(a==='theme'){ const want=g==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):g; if((want==='light')!==isLight()){ try{ ACT.theme(); }catch(x){ document.body.classList.toggle('light'); } } return; }
    if(a==='addint') return dlgOpen();
    if(a==='dclose') return dlgClose();
    if(EXT.act&&EXT.act(a,g,mine,e)) return;
    return; }
  if(dlg&&t===dlg){ dlgClose(); return; }
  if(t.closest('.p171,.p171side,.p171dlg')) return;
  const gear=t.closest('#cPanel > .card.sys .bs-gear');
  if(gear){ e.preventDefault(); e.stopPropagation(); return P.area&&P.area!=='sys'?close():open('org','teams'); }
  const org=t.closest('[data-nvp="org"]'), apps=t.closest('[data-fnv="apps"]'), acc=t.closest('[data-nvp="me"]');
  if(org||apps||acc){ e.preventDefault(); e.stopPropagation(); return open(acc?'me':'org',acc?'profile':apps?'apps':'teams'); }
  const row=t.closest('#cPanel .row.fnv-i');
  if(row&&!row.classList.contains('es-lock')){ const k=row.getAttribute('data-nvp');
    if(k==='stories'||k==='snap'){ e.preventDefault(); e.stopPropagation(); return open('sys',k); }
    if(P.area) close(); return; }
  if(P.area==='sys'&&t.closest('#cPanel,#rail,.nvp-rail,#cCrumb')) close();
  if(P.area&&P.area!=='sys'&&t.closest('#rail,.nvp-rail')&&!t.closest('[data-act="nvme"],.tb-menu,[data-act="theme"]')) close();
},true);
addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if(EXT.esc&&EXT.esc()){ e.stopPropagation(); return; } if(dlg){ dlgClose(); e.stopPropagation(); return; } if(P.area&&!document.querySelector('.tb-menu')){ close(); e.stopPropagation(); } },true);
/* theme changes from anywhere repaint the open page (themes picker, map colours) */
let wasLight=isLight();
new MutationObserver(()=>{ const L=isLight(); if(L===wasLight) return; wasLight=L; if(P.area){ mapTheme(); if(P.page==='themes') paint(false); } }).observe(document.body,{attributes:true,attributeFilter:['class']});
/* Organization settings links elsewhere in Codona open the same page */
try{ const was=ACT.cxorg; ACT.cxorg=function(a){ open('org',({members:'members',users:'members',billing:'billing',activity:'activity',integrations:'apps',apps:'apps'})[a]||'teams'); }; ACT.cxorg.__was=was; }catch(e){}
/*@P205@*/
window.P171={open,close,state:()=>({area:P.area,page:P.page,tab:P.tab}),openTab:(area,page,tab)=>{ open(area,page); P.tab=tab; paint(false); },bill:()=>P.bill,repaint:()=>{ if(P.area) paint(false); }};
})();
