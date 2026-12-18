/* Galaxy V7 engine — FB215 (17 Dec 2026, Arsalan review #3). Starts from galaxy_v5.js (V6 Bundled); V4–V6 keep that file.
   Built into the Explorer by build_galaxy_explorer.py. Placeholders (groups, roles, details) come from the team's V5 page.
   What changed from V6:
   · Purple (DS accent #8673F2) only ever means "selected". 1st degree white, 2nd lighter, everything else one quiet grey.
   · Green / orange / red only ever mean health, and the lens decides which health:
       Structure  = strategic health of the code (modern · obsolete or off-standard · critical risk)
       Performance = live health (contexts running · degraded · down, connections within · near · breaching SLA)
   · "Connection type / Health" toggle → Structure / Performance lenses. Structure gives the bundled integration rings the room;
     Performance gives it to the traffic spokes.
   · Hover is off while something is selected. Hold Shift to peek, let go to come back. Esc clears.
   · Scroll zooms. Ctrl + scroll steps one level in or out around the selection, which stays selected.
   · Selecting from the sidebar flies the map to it. The pin button does it on demand, and a purple pin marks it on the map.
   · Click an app's orbit line = the app. Click a dot on that line = that use case.
   · Sidebar: owning team, channel apps, persona, stack.
   · Centre = system name. Every orbit is labelled. Every bundled route now dips to its type's band (V6 let near neighbours skip it).
   · Colours button: change any hex live (kept until reload). */
const BUNDLE=true
@GROUPS@.split('\n').map(row=>{let [app,name,...cases]=row.split('|');return {app,name,cases}})
const types=['API call','Event','Partner API']
const C={sel:'#8673F2',ok:'#3FD68A',warn:'#FFA53D',bad:'#FF5A5F',api:'#71DEFF',evt:'#FF86C8',ptn:'#D6DAE0',dim:'#6F6F76'}
const colors=[C.api,C.evt,C.ptn],palette=[C.ok,C.warn,C.bad]
function syncColours(){colors.splice(0,3,C.api,C.evt,C.ptn);palette.splice(0,3,C.ok,C.warn,C.bad);document.documentElement.style.setProperty('--sel',C.sel);document.documentElement.style.setProperty('--dim',C.dim)}
const BC='Bounded context'
const LN=['Channel apps','Use cases','APIs',BC+'s','Integration points','Integrations','Actor personas']
const plain=['Channel app','Use case','API',BC,'Integration point','Integration','Actor persona']
const ORDER=[6,0,1,2,3,4,5]
const APPS=['Storefront','Mobile app','Merchant portal','Finance desk','Warehouse app','Service desk']
const PERSONAS=[['Shopper',['Storefront','Mobile app']],['Merchandiser',['Merchant portal']],['Marketing manager',['Merchant portal']],['Inventory manager',['Merchant portal','Warehouse app']],['Warehouse operative',['Warehouse app']],['Finance analyst',['Finance desk','Merchant portal']],['Fraud analyst',['Finance desk','Service desk']],['Support agent',['Service desk']]]
const PAPPS=Object.fromEntries(PERSONAS),PIDX=Object.fromEntries(PERSONAS.map((p,i)=>[p[0],i]))
const CTX_PERSONA={Catalog:'Shopper',Search:'Shopper',Cart:'Shopper',Checkout:'Shopper',Accounts:'Shopper',Loyalty:'Shopper',Reviews:'Shopper',Orders:'Shopper',Pricing:'Merchandiser',Offers:'Marketing manager',Stock:'Inventory manager',Analytics:'Merchandiser',Payments:'Finance analyst',Risk:'Fraud analyst',Tax:'Finance analyst',Ledger:'Finance analyst',Warehouse:'Warehouse operative',Fulfillment:'Warehouse operative',Shipping:'Warehouse operative',Returns:'Warehouse operative',Support:'Support agent',Messaging:'Marketing manager',Subscriptions:'Shopper','Gift cards':'Shopper'}
const UC_PERSONA={'List brands':'Merchandiser','Get price':'Shopper','Validate coupon':'Shopper','Report abuse':'Support agent','Reply to seller':'Merchandiser','View revenue':'Finance analyst','Audit payments':'Finance analyst','Track refunds':'Finance analyst','Measure retention':'Marketing manager','Get stock report':'Inventory manager','Authorize payment':'Shopper','Verify card':'Shopper','Tokenize card':'Shopper','Retry payment':'Shopper','Issue refund':'Support agent','Resolve dispute':'Fraud analyst','Calculate tax':'Shopper','Validate VAT':'Shopper','Get availability':'Shopper','View backlog':'Inventory manager','Hold shipment':'Fraud analyst','Quote delivery':'Shopper','Check postcode':'Shopper','Track parcel':'Shopper','Confirm delivery':'Shopper','Report delay':'Support agent','Get proof':'Support agent','Open return':'Shopper','Print return label':'Shopper','Approve return':'Support agent','Refund order':'Support agent','Exchange item':'Shopper','Send refund notice':'Support agent','Retry delivery':'Support agent','Record bounce':'Support agent','Freeze card':'Support agent','Audit usage':'Finance analyst','List renewals':'Finance analyst'}
const ONLY={'Compare items':['Storefront'],'Apply facets':['Storefront'],'Merge carts':['Storefront'],'Sort by price':['Storefront'],'View collection':['Storefront'],'Save search':['Storefront'],'Upload photo':['Mobile app'],'Change phone':['Mobile app'],'Redeem points':['Mobile app'],'Claim bonus':['Mobile app'],'Move stock':['Warehouse app'],'Reconcile count':['Warehouse app'],'Set reorder level':['Merchant portal'],'List shortages':['Merchant portal'],'Track refunds':['Merchant portal'],'Audit payments':['Finance desk']}
function appsOf(ctx,name,p){if(ONLY[name])return ONLY[name]
if(p==='Finance analyst')return ctx==='Analytics'?['Merchant portal','Finance desk']:['Finance desk']
if(p==='Fraud analyst')return ctx==='Risk'||ctx==='Payments'?['Finance desk','Service desk']:['Finance desk']
if(p==='Inventory manager')return ctx==='Fulfillment'?['Warehouse app']:PAPPS[p]
return PAPPS[p]}
/* ---- V7 dummy ownership and stack (simulated, like everything else here) ---- */
const TEAM_OF={Catalog:'Storefront team',Search:'Storefront team',Reviews:'Storefront team',Cart:'Basket & checkout',Checkout:'Basket & checkout','Gift cards':'Basket & checkout',Accounts:'Identity',Loyalty:'Identity',Subscriptions:'Identity',Pricing:'Pricing & offers',Offers:'Pricing & offers',Analytics:'Pricing & offers',Payments:'Payments',Risk:'Payments',Tax:'Payments',Ledger:'Payments',Orders:'Fulfilment',Stock:'Fulfilment',Warehouse:'Fulfilment',Fulfillment:'Fulfilment',Shipping:'Fulfilment',Returns:'Fulfilment',Support:'Customer care',Messaging:'Customer care'}
const APP_TEAM={Storefront:'Storefront team','Mobile app':'Mobile team','Merchant portal':'Merchant tools','Finance desk':'Payments','Warehouse app':'Fulfilment','Service desk':'Customer care'}
const GOLD=[0,'Node 20 · TypeScript','On the golden path: supported runtime, tests passing, no open vulnerabilities.']
const TECH={Search:[1,'Elasticsearch 6.8 · Java 11','Elasticsearch 6 is past end of life. No open vulnerabilities yet, upgrade not planned.'],
Loyalty:[1,'PHP 7.4 monolith','Off the golden path: PHP is not an approved runtime and test coverage is 31%.'],
Tax:[1,'SOAP adapter · Java 8','SOAP/XML contract to the tax vendor. Java 8 is on extended support only.'],
Analytics:[1,'Python 3.9 · Airflow 1','Airflow 1 is no longer maintained. Fails the pipeline standard.'],
'Gift cards':[1,'Python 3.8','Python 3.8 is end of life. Works, but off the approved runtimes.'],
Ledger:[2,'WCF service · .NET Framework 4.5','.NET Framework 4.5 is out of support, so it gets no security updates.'],
Shipping:[2,'BizTalk Server 2013 · SOAP','Carrier middleware on BizTalk 2013, out of support. SOAP services from 2012.'],
Payments:[2,'Node 16 · token library 8.5','Unpatched critical vulnerability in the token library, and Node 16 is out of support.']}
const tech=ctx=>TECH[ctx]||GOLD
const S_STATES=['Modern','Obsolete','Critical risk'],RUN=['Running','Degraded','Down'],states=['Within SLA','Near SLA','Breaching SLA']
const connections=[],UCS=[]
const slug=s=>s.toLowerCase().replaceAll(' ','-')
const context=s=>groups.find(g=>g.name.toLowerCase()===s).name
for(let g of groups){
g.ucs=g.cases.map(entry=>{
let [name,spec]=entry.split(':'),[internal,vendor]=spec.split('!'),[calls,event]=internal.split('+')
let method=/^(Get|List|Check|Read|View|Track|Find|Search|Browse|Compare|Suggest|Look|Download|Export|Measure|Audit|Review|Filter|Sort) /.test(name)?'GET':/^(Edit|Update|Change|Set|Adjust) /.test(name)?'PATCH':/^(Delete|Remove|Clear) /.test(name)?'DELETE':'POST'
let api=method+' /v1/'+slug(g.name)+'/'+slug(name),persona=UC_PERSONA[name]||CTX_PERSONA[g.name]
let u={name,ctx:g.name,api,persona,apps:appsOf(g.name,name,persona),links:[]}
function link(type,receivers,title){let e={source:g.name,use:name,type,receivers,name:title,api};connections.push(e);u.links.push(e)}
if(calls)for(let target of calls.split(','))link(0,[context(target)],name==='Complete Checkout'?(target==='payments'?'Authorize payment':'Reserve stock'):context(target)+' · '+name)
if(event)link(1,event.split(',').map(context),name==='Complete Checkout'?'checkout.completed':slug(g.name)+'.'+slug(name).replaceAll('-','.'))
if(vendor)link(2,[vendor],vendor+' · '+name)
UCS.push(u);return u})
g.ucs.sort((x,y)=>PIDX[x.persona]-PIDX[y.persona])
}
UCS.forEach((u,i)=>u.i=i)
/* ---- simulated traffic and health ---- */
function slugify(s){return s.toLowerCase().replaceAll(' ','-')}
@DETAILS@
const hash=s=>Array.from(s).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)
for(let e of connections){
let to=e.receivers[0],h=hash(e.source+e.use+e.type+to),key=[e.source,to,e.use].join('|'),async=e.type===1
e.level=key==='Accounts|Messaging|Reset password'||key==='Messaging|SendGrid|Send receipt'||e.use==='Print return label'&&e.type===0?2:key==='Messaging|Accounts|Verify opt-in'||key==='Checkout|Payments|Complete Checkout'||h%43===1?1:0
if(e.use==='Send SMS'&&to==='Accounts')e.level=0
e.count=100+h%4801;e.errors=e.level===2?Math.ceil(e.count*.184):e.level===1?Math.ceil(e.count*.012):h%2
e.ms=e.level===2?3000:e.level===1?820+h%570:24+h%181
let route=slugify(to),read=/^(Get|View|Read|Check|Track|List|Find|Search|Browse|Verify|Compare|Review|Audit|Look) /.test(e.use)
let d=details[key]||[(read?'GET':'POST')+' /v1/'+route+'/'+slugify(e.use),e.source+' '+(read?'requests information from ':'sends a request to ')+to+' for “'+e.use+'”.',read?'200 OK · Requested data returned':'200 OK · Request processed','“'+e.use+'” may be delayed until '+to+' responds.']
if(async)d=['Event '+e.name,e.use==='Complete Checkout'?'Checkout announces that an order is complete. Orders saves it, Messaging queues a receipt and '+e.receivers.filter(n=>!['Orders','Messaging'].includes(n))[0]+' receives the update.':e.source+' announces “'+e.use+'” so '+e.receivers.join(' and ')+' can react without making the customer wait.',e.receivers.length+' of '+e.receivers.length+' subscribers acknowledged delivery','The update is waiting for another delivery attempt.']
if(key==='Messaging|Accounts|Verify email')d=['GET /v1/accounts/ac_2048/email','Messaging checks the address before sending a verification link.','200 OK · Address found','Verification is delayed.']
e.request=d[0];e.why=d[1];e.reply=e.level===2?'504 Gateway Timeout · No reply in 3 s':d[2];e.impact=e.level===2?d[3]:e.level===1?'The latest request succeeded but took longer than usual.':''
e.route=e.source+' → '+e.receivers.join(', ')
}
/* runtime of a context = the worst reply it gave as a receiver (it is the one answering) */
const RUNLV={};for(let g of groups)RUNLV[g.name]=Math.max(0,...connections.filter(e=>e.receivers.includes(g.name)).map(e=>e.level))
const spoke=e=>152+92*Math.log(e.count/100)/Math.log(49)

const $=id=>document.getElementById(id),panel=document.querySelector('article'),svg=$('canvas'),q=$('query')
let items=[],html='',pinned=null,filter=-1,gray=false,lens='s',nodes=[],PTS,CTX
const ST='#777'
const pt=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)]
function arc(r,a,b,c,w=1,o=1,k=''){return '<path'+(k?' data-k="'+k+'"':'')+' fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+pt(r,b)+'"/>'}
function line(r,s,a,c,w=1,o=1){return '<path stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' L'+pt(s,a)+'"/>'}
function dot(r,a,d,c,fill=c,extra=''){let [x,y]=pt(r,a);return '<circle'+extra+' cx="'+x+'" cy="'+y+'" r="'+d+'" stroke="'+c+'" fill="'+fill+'"/>'}
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;')
function label(r,a,t,size,c,rad=false,knock=false){let flip=rad?Math.cos(a*Math.PI/180)<0:Math.sin(a*Math.PI/180)>0
return '<text transform="translate('+pt(r,a)+') rotate('+(a+(rad?0:90)+(flip?180:0))+')" dy=".34em" font-size="'+size+'" text-anchor="'+(rad?(flip?'end':'start'):'middle')+'" fill="'+c+'" style="'+(rad?'':'font-weight:600;')+(knock?'paint-order:stroke;stroke:#030304;stroke-width:3px;stroke-linejoin:round':'')+'">'+esc(t)+'</text>'}
function add(layer,name,a,r,links,shape){let id=items.length,it={id,layer,name,a,r,links};items.push(it);html+='<g data="'+id+'">'+shape+'</g>';return it}
const uniq=a=>[...new Set(a)]
const GAP=12,TRK=452,TSTEP=7,PER=505
let appItem={},perItem={}
/* lens geometry: Structure gives the bundled rings the room, Performance gives it to the traffic spokes */
const GEO={s:{ring:[150,196,242],band:[118,84,50]},p:{ring:[96,118,140],band:[78,56,34]}}
const RR=t=>GEO[lens].ring[t],BAND=()=>GEO[lens].band
let beta=.85
/* hierarchical edge bundling: the hierarchy is root → connection type → context, so every route between two contexts goes
   through its type's band (V6 let near neighbours bundle shallow, which is why some skipped the dotted ring). */
function bundle(e,from,to,c,w,o){
let r=RR(e.type),d=((to-from+540)%360)-180,b=BAND()[e.type]
let P=[pt(r,from),pt(b+(r-b)*.45,from+d*.08)];for(let k of [.25,.5,.75])P.push(pt(b,from+d*k));P.push(pt(b+(r-b)*.45,to-d*.08),pt(r,to))
let n=P.length-1,A=P[0],B=P[n]
P=P.map((p,i)=>[beta*p[0]+(1-beta)*(A[0]+(B[0]-A[0])*i/n),beta*p[1]+(1-beta)*(A[1]+(B[1]-A[1])*i/n)])
let s='M'+P[0]
for(let i=1;i<n-1;i++){let m=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];s+=' Q'+P[i]+' '+m}
s+=' Q'+P[n-1]+' '+P[n]
return '<path fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="'+s+'"/>'}
/* health of anything, in the current lens: 0 good, 1 warn, 2 bad, -1 none */
function hl(n){
if(lens==='s'){if(n.layer===3)return tech(n.name)[0];if(n.layer===1||n.layer===2)return tech(n.uc.ctx)[0]
if(n.layer===4||n.layer===5){let e=n.links[0];return Math.max(...[e.source,...e.receivers].map(x=>CTX[x]?tech(x)[0]:0))}
return Math.max(0,...ucsOf(n).map(u=>tech(u.ctx)[0]))}
if(n.layer===3)return RUNLV[n.name]
if(n.layer===1||n.layer===2)return n.links.length?n.level:RUNLV[n.uc.ctx]
return n.links.length?n.level:-1}
const ucLv=u=>lens==='s'?tech(u.ctx)[0]:u.links.length?Math.max(...u.links.map(e=>e.level)):RUNLV[u.ctx]
function render(){
items=[];html='';appItem={};perItem={};for(let e of connections){e.from=null;e.to={}}
const step=(360-GAP)/groups.length,a0=-90+GAP/2,a1=a0+360-GAP,P=lens==='p'
for(let t of [0,1,2])html+='<circle r="'+RR(t)+'" stroke="#ffffff" stroke-opacity=".16" fill="none" stroke-width=".55"/>'
if(!P)BAND().forEach(r=>html+='<circle r="'+r+'" stroke="#ffffff" stroke-opacity=".1" fill="none" stroke-width=".5" stroke-dasharray="1 3"/>')
const segs={}
groups.forEach((g,i)=>{
let a=a0+i*step,b=a+step,m=a+step/2,related=connections.filter(e=>e.source===g.name||e.receivers.includes(g.name))
let cl=lens==='s'?tech(g.name)[0]:RUNLV[g.name]
add(3,g.name,m,281,related,arc(264,a+1,b-1,palette[cl],1.3,.95)+arc(280,a+1,b-1,'transparent',31)+label(280,m,g.name,7.4,'#fff')+line(289,321,a,'#ccc',.65)+(i===groups.length-1?line(289,321,b,'#ccc',.65):''))
let u=(step-2)/g.ucs.length
g.ucs.forEach((c,j)=>{let t=a+1+u*(j+.5),n=c.links.length;c.t=t
c.item=add(1,c.name,t,385,c.links,line(328,446,t,'transparent',8)+line(326,337+n*3,t,palette[ucLv(c)],1.1)+label(343+n*3,t,c.name,7.6,'#eee',true))
c.apiItem=add(2,c.api,t,315,c.links,line(309,318,t,'white',.8)+arc(315,t-u*.45,t+u*.45,'transparent',13))})
for(let j=0;j<g.ucs.length;){let k=j;while(k+1<g.ucs.length&&g.ucs[k+1].persona===g.ucs[j].persona)k++
;(segs[g.ucs[j].persona]??=[]).push([a+1+u*j,a+1+u*(k+1)]);j=k+1}
let ends=related.slice().sort((x,y)=>g.ucs.findIndex(c=>c.name===x.use)-g.ucs.findIndex(c=>c.name===y.use))
ends.forEach((e,j)=>{
let t=a+1+(step-2)*(j+.5)/ends.length,r=RR(e.type),out=e.source===g.name
if(out)e.from=t;else e.to[g.name]=t
let shape
if(P){let s=spoke(e),c=palette[e.level]
shape=line(r,s,t,c,.6,out?.75:.4)+line(s-7,s,t,c,1.1)+line(r,s,t,'transparent',1.8)+dot(s,t,out?1.15:.85,c,out?c:'#030304')+dot(r,t,.65,c)}
else{let c=colors[e.type] /* Structure: short stub to the context, the end sits on its type ring */
shape=line(r,258,t,'#9a9aa0',.4,out?.42:.22)+line(r,258,t,'transparent',1.8)+dot(r,t,out?1.25:1,c,out?c:'#030304')}
add(4,g.name+' · '+(out?'Out':'In')+' · '+e.name,t,P?spoke(e):r,[e],shape)
if(out)add(5,e.name,t,r,[e],dot(r,t,.6,'#ddd')+dot(r,t,1.7,'transparent'))
})
})
APPS.forEach((app,k)=>{let r=TRK+k*TSTEP,ucs=UCS.filter(u=>u.apps.includes(app)),s=arc(r,a0,a1,'#ffffff',.4,.13,'o')+arc(r,a0,a1,'transparent',6)
for(let u of ucs)s+=dot(r,u.t,1.25,'#d8d8dc','#d8d8dc',' data-k="d" data-u="'+u.i+'"')+dot(r,u.t,3,'transparent','transparent',' data-u="'+u.i+'"')
s+=label(r,-90,app,6.2,'#cfcfd3')
appItem[app]=add(0,app,-90,r,uniq(ucs.flatMap(u=>u.links)),s)})
PERSONAS.forEach(([p])=>{let sg=segs[p];if(!sg)return;let s=''
for(let [x,y] of sg){s+=arc(PER,x+.3,y-.3,'#c2c2c6',2,.6,'o')+arc(PER,x,y,'transparent',14)
if((y-x)*Math.PI/180*(PER+10)>p.length*3.7)s+=label(PER+10,(x+y)/2,p,6,'#b9b9bd')}
perItem[p]=add(6,p,(sg[0][0]+sg[0][1])/2,PER,uniq(UCS.filter(u=>u.persona===p).flatMap(u=>u.links)),s)})
/* orbit names, in the 12 o'clock gap (rings are full circles, so their names knock out the line) */
let ol='',O=(r,t,s=5.4)=>ol+=label(r,-90,t,s,'#8b8b91',false,true)
O(PER+12,'Actor personas');O(TRK-9,'Channel apps');O(392,'Use cases');O(315,'APIs');O(280,BC+'s')
if(P)O(200,'Integration points · length = traffic')
types.forEach((t,i)=>O(RR(i),t+'s'))
const sys=document.querySelector('aside h1')?.textContent||'System'
$('map').innerHTML=html+'<g pointer-events="none">'+ol+'</g>'+label(0,-90,sys,P?9:12,'#cfcfd3')
nodes=[...document.querySelectorAll('#map g[data]')]
PTS=new Map();for(let n of items)if(n.layer===4||n.layer===5)(PTS.get(n.links[0])||PTS.set(n.links[0],[]).get(n.links[0])).push(n)
CTX=Object.fromEntries(items.filter(n=>n.layer===3).map(n=>[n.name,n]))
for(let u of UCS){u.item.uc=u;u.apiItem.uc=u}
for(let n of items){n.level=Math.max(0,...n.links.map(e=>e.level));n.ranked=[...n.links].sort((a,b)=>b.level-a.level||b.ms-a.ms)}
}
/* ---- degrees of connection: 1 = direct, 2 = through integrations, 3 = the next hop ---- */
function degrees(it){
const D=new Map(),E=new Map(),put=(x,d)=>{if(x&&(!D.has(x)||D.get(x)>d))D.set(x,d)}
const conn=(e,d)=>{if(!E.has(e)||E.get(e)>d)E.set(e,d);(PTS.get(e)||[]).forEach(x=>put(x,d));[e.source,...e.receivers].forEach(n=>put(CTX[n],d))}
const ucD=(u,d)=>{put(u.item,d);put(u.apiItem,d)}
const touching=S=>connections.filter(e=>S.has(e.source)||e.receivers.some(r=>S.has(r)))
const far=(list,ex)=>{let s=new Set();list.forEach(e=>[e.source,...e.receivers].forEach(n=>{if(!ex.has(n)&&CTX[n])s.add(n)}));return s}
put(it,1);let L=it.layer
if(L===0||L===3||L===6){
let ucs=UCS.filter(u=>L===0?u.apps.includes(it.name):L===6?u.persona===it.name:u.ctx===it.name),c1=new Set(ucs.map(u=>u.ctx))
ucs.forEach(u=>{ucD(u,1);put(perItem[u.persona],1);put(CTX[u.ctx],1);if(L!==0)u.apps.forEach(a=>put(appItem[a],1))})
let e2=L===3?touching(c1):ucs.flatMap(u=>u.links);e2.forEach(e=>conn(e,2))
let s2=new Set(e2);touching(far(e2,c1)).filter(e=>!s2.has(e)).forEach(e=>conn(e,3))
}else if(L===1||L===2){let u=it.uc;ucD(u,1);put(perItem[u.persona],1);put(CTX[u.ctx],1);u.apps.forEach(a=>put(appItem[a],1))
u.links.forEach(e=>conn(e,2));let s2=new Set(u.links);touching(far(u.links,new Set([u.ctx]))).filter(e=>!s2.has(e)).forEach(e=>conn(e,3))
}else{let e=it.links[0],u=UCS.find(u=>u.links.includes(e));conn(e,1)
if(u){ucD(u,1);put(perItem[u.persona],2);u.apps.forEach(a=>put(appItem[a],2));u.links.forEach(x=>x!==e&&conn(x,2))}}
return {D,E}}
/* ---- camera ---- */
let z=1,x=0,y=0,scale=1,anim=0
const base=()=>Math.min(innerWidth-12,innerHeight-(innerWidth<=950?150:20))/1100
function update(){scale=base()*z
$('pan').setAttribute('transform','translate('+(innerWidth/2+x)+','+(innerHeight/2+y+(innerWidth<=950?40:0))+') scale('+scale+')');$('fit').textContent=Math.round(z*100)+'%'}
function zoom(k,dx=0,dy=0){cancelAnimationFrame(anim);let next=Math.max(.6,Math.min(10,z*k));x=dx+(x-dx)*next/z;y=dy+(y-dy)*next/z;z=next;update()}
function fly(tx,ty,tz,ms=420){cancelAnimationFrame(anim);let x0=x,y0=y,z0=z,t0=performance.now()
const f=now=>{let k=Math.min(1,(now-t0)/ms),s=1-Math.pow(1-k,3);x=x0+(tx-x0)*s;y=y0+(ty-y0)*s;z=z0+(tz-z0)*s;update();if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const LVZ=[1,1.6,2.7,4.4],LVN=['Whole system','Personas and channel apps','Contexts and use cases','Integration points']
const zFor=it=>it.layer===0||it.layer===6?LVZ[1]:it.layer===4||it.layer===5?LVZ[3]:LVZ[2]
function locate(it,tz=zFor(it)){if(!it)return;if((it.layer===0||it.layer===6)&&tz<=LVZ[1])return fly(innerWidth>950?-145:0,0,1) /* an orbit runs all the way round: show all of it */
let [u,v]=pt(it.r,it.a),s=base()*tz
fly(-u*s-(innerWidth>950?145:0),-v*s-(innerWidth<=950?innerHeight*.19:0),tz)}
$('fit').onclick=()=>fly(0,0,1);$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(.74)
onresize=update;update()
let pinT=0;const _upd=update;update=function(){_upd();clearTimeout(pinT);if(pinned)pinT=setTimeout(drawPin,120)}
function drawPin(){let g=$('v7pin');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='v7pin';g.setAttribute('pointer-events','none');$('pan').append(g)}g.innerHTML=pinned?pinMark(pinned):''}
let lastStep=0
function dive(dir){let i=LVZ.reduce((b,v,j)=>Math.abs(v-z)<Math.abs(LVZ[b]-z)?j:b,0),j=Math.max(0,Math.min(3,i+dir))
if(j===i&&Math.abs(LVZ[i]-z)<.05)return toast('Level '+(i+1)+' of 4 · '+LVN[i]+(dir>0?' · deepest':' · top'))
if(pinned&&j>0)locate(pinned,LVZ[j]);else if(j===0)fly(0,0,1);else{let k=LVZ[j]/z;fly(x*k,y*k,LVZ[j])}
toast('Level '+(j+1)+' of 4 · '+LVN[j]+(pinned?' · '+pinned.name.split(' · ')[0]+' stays selected':''))}
let tt=0;function toast(t){let el=$('v7toast');el.textContent=t;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),1600)}
svg.onwheel=e=>{last=null;tip.replaceChildren();e.preventDefault()
if(e.ctrlKey||e.metaKey){if(Math.abs(e.deltaY)<4||Date.now()-lastStep<420)return;lastStep=Date.now();dive(e.deltaY<0?1:-1);return}
zoom(Math.exp(-e.deltaY*.0014),e.clientX-innerWidth/2,e.clientY-innerHeight/2-(innerWidth<=950?40:0))}
let drag,moved,last,shift=false,lastEv=null
svg.onpointerdown=e=>{cancelAnimationFrame(anim);drag=[e.clientX-x,e.clientY-y];moved=false}
onpointerup=()=>drag=null
const tip=$('tip')
@ROLES@
const LSTATES=()=>lens==='s'?S_STATES:states
function status(l,kind){let S=kind==='ctx'&&lens==='p'?RUN:LSTATES();if(l<0)return '';return '<span class="state" style="color:'+palette[l]+'"><i style="background:currentColor"></i>'+S[l]+'</span>'}
function metrics(values){return '<div class="metrics">'+values.map(([v,k])=>'<span><strong>'+v+'</strong>'+k+'</span>').join('')+'</div>'}
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1)
const pct=(t,b)=>t?((t-b)*100/t).toFixed(2)+'%':'—'
const facts=r=>'<dl class="facts">'+r.filter(Boolean).map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
function explain(e){
return '<div class="cap"><small>'+types[e.type]+'</small>'+(lens==='p'?'<span class="state" style="color:'+palette[e.level]+'"><i style="background:currentColor"></i>'+states[e.level]+'</span>':'')+'</div><div class="route">'+e.route+'</div><p>'+e.why+'</p><code>'+e.request+'<br><span style="color:'+(lens==='p'?palette[e.level]:'#aaa')+'">↳ '+e.reply+'</span></code>'+(lens==='p'&&e.impact?'<p style="color:'+palette[e.level]+'">'+e.impact+'</p>':'')}
const ucsOf=n=>UCS.filter(u=>n.layer===0?u.apps.includes(n.name):n.layer===6?u.persona===n.name:u.ctx===n.name)
function summary(n){
let L=n.links,e=n.ranked[0],broad=n.layer===0||n.layer===3||n.layer===6,total=L.reduce((s,l)=>s+l.count,0),bad=L.reduce((s,l)=>s+l.errors,0),out=L.filter(l=>l.source===n.name).length
let title=n.layer===4?n.name.split(' · ').slice(0,2).join(' · '):n.layer===5?e.use:n.name
let s='<div class="cap" style="margin:0"><small>'+plain[n.layer]+'</small>'+status(hl(n),n.layer===3?'ctx':'')+'</div><h2>'+title+'</h2>'
if(broad){
let ucs=ucsOf(n),ctxs=uniq(ucs.map(u=>u.ctx)),pers=uniq(ucs.map(u=>u.persona)),apps=uniq(ucs.flatMap(u=>u.apps)),bc=BC.toLowerCase()+(ctxs.length>1?'s':'')
s+='<p>'+(n.layer===3?'Manages '+(roles[n.name]||n.name.toLowerCase())+'. '+out+' outgoing and '+(L.length-out)+' incoming connections.'
:n.layer===0?'Used by '+list(pers)+'. Exposes '+ucs.length+' use cases from '+ctxs.length+' '+bc+'.'
:'Performs '+ucs.length+' use cases across '+ctxs.length+' '+bc+', using '+list(apps)+'.')+'</p>'
if(n.layer===3){let T=tech(n.name);s+=facts([['Owned by',TEAM_OF[n.name]||'Unassigned'],['Stack',T[1]],['Strategic','<span style="color:'+palette[T[0]]+'">'+S_STATES[T[0]]+'</span> · '+T[2]],['Runtime','<span style="color:'+palette[RUNLV[n.name]]+'">'+RUN[RUNLV[n.name]]+'</span>'],['Personas',list(pers)],['Channel apps',list(apps)]])}
if(n.layer===0)s+=facts([['Owned by',APP_TEAM[n.name]],['Teams behind it',list(uniq(ctxs.map(c=>TEAM_OF[c])))]])
if(n.layer===6)s+=facts([['Channel apps',list(apps)],['Teams serving them',list(uniq(ctxs.map(c=>TEAM_OF[c])))]])
s+=metrics([[ucs.length,'Use cases'],[L.length,'Connections'],[lens==='p'?pct(total,bad):ctxs.length,lens==='p'?'Success':'Contexts']])
if(L.length&&lens==='p')s+='<div class="row">'+states.map((v,i)=>'<span style="color:'+palette[i]+'">'+L.filter(l=>l.level===i).length+' '+v.replace(/^\w/,c=>c.toLowerCase())+'</span>').join('')+'</div>'
}else{
if(n.layer<=2){let u=n.uc,T=tech(u.ctx);s+=facts([['Actor persona',u.persona],['Channel apps',list(u.apps)],[BC,u.ctx],['Owned by',TEAM_OF[u.ctx]||'Unassigned'],['API',u.api],lens==='s'&&['Stack',T[1]]])}
if(n.layer>=4){let src=e.source;s+=facts([['Sender',src+' · '+(TEAM_OF[src]||'')],['Receivers',e.receivers.map(r=>r+(TEAM_OF[r]?' · '+TEAM_OF[r]:' · partner')).join('<br>')]])}
if(L.length&&lens==='p'){s+=metrics([[total.toLocaleString(),'Attempts'],[bad,'Failures'],[pct(total,bad),'Success']])
if(L.length>1)s+='<span class="muted">'+L.length+' connections · '+(n.level?'most affected':'slowest')+' shown</span>'}
}
return L.length?s+explain(e)+(lens==='p'?'<div class="row muted"><span>Last '+(e.type===1?'delivery':'response')+' · '+e.ms.toLocaleString()+' ms</span><span>Simulated · 15 min</span></div>':''):s+'<p class="muted">No integrations. This use case is served inside its own '+BC.toLowerCase()+'.</p>'
}
let rank=-1,trail=[]
const LENSKEY={s:['<b>Structure</b> · strategic health of the code','Modern, on the golden path','Obsolete or off-standard','Critical risk: vulnerable or out of support'],
p:['<b>Performance</b> · live, simulated','Running · within SLA','Degraded · near SLA','Down · breaching SLA']}
function lensKey(){let K=LENSKEY[lens];$('lensKey').innerHTML=K[0]+[1,2,3].map(i=>'<span><i style="background:'+palette[i-1]+'"></i>'+K[i]+'</span>').join('')}
function setLens(v){let pid=pinned?.id;lens=v;rank=-1;gray=false;svg.style.filter='';render()
$('typeMode').classList.toggle('active',v==='s');$('healthMode').classList.toggle('active',v==='p')
document.querySelector('footer').style.display=v==='p'?'none':'';$('v7beta').style.display=v==='p'?'none':'';lensKey();healthButtons()
select(pid!=null?items[pid]:null,false,'keep')}
$('typeMode').textContent='Structure';$('healthMode').textContent='Performance'
$('typeMode').onclick=()=>setLens('s');$('healthMode').onclick=()=>setLens('p')
function healthButtons(){let H=$('healthList');H.replaceChildren()
for(let i of [0,1,2]){let btn=document.createElement('button')
let pool=lens==='s'?items.filter(n=>n.layer===3):connections,cnt=lens==='s'?pool.filter(n=>tech(n.name)[0]===i).length:pool.filter(e=>e.level===i).length
btn.innerHTML='<i style="background:'+palette[i]+'"></i>'+cnt+' '+(lens==='s'?S_STATES[i].toLowerCase()+' contexts':states[i].replace('Within','within').replace('Near','near').replace('Breaching','breaching'))
btn.onclick=()=>{let old=rank;select();if(old===i)return;rank=i;btn.classList.add('on');show()
panel.innerHTML='<div class="actions"><button id="exit">Close ×</button></div><small>'+(lens==='s'?'Structure lens':'Simulated · last 15 min')+'</small><h2>'+(lens==='s'?S_STATES[i]+' contexts':states[i]+' connections')+'</h2>';$('exit').onclick=()=>select()
if(lens==='s')for(let n of pool.filter(n=>tech(n.name)[0]===i)){let b=document.createElement('button'),T=tech(n.name);b.innerHTML='<div class="row"><strong>'+n.name+'</strong><span class="muted">'+(TEAM_OF[n.name]||'')+'</span></div><div class="muted">'+T[1]+'</div>';b.onclick=()=>go(n);panel.append(b)}
else rows(connections.filter(l=>l.level===i))}
H.append(btn)}}
$('try').onclick=()=>{let n=items.find(n=>n.name==='Messaging'&&n.layer===3);select(n);locate(n)}
function rows(list){
for(let e of list){
let btn=document.createElement('button');btn.innerHTML='<div class="row"><strong>'+e.use+'</strong>'+(lens==='p'?'<span class="state" style="color:'+palette[e.level]+'"><i style="background:currentColor"></i>'+states[e.level]+'</span>':'')+'</div><div>'+e.route+'</div><div class="muted">'+types[e.type]+(lens==='p'?' · '+e.ms+' ms · '+e.errors+' failed of '+e.count:'')+'</div>'
let n=(PTS.get(e)||[]).find(n=>n.layer===5)
btn.onclick=()=>go(n);panel.append(btn)
}}
function go(n){if(pinned)trail.push(pinned);select(n,true)}
const PIN='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 15s-5-4.6-5-8.5a5 5 0 0 1 10 0C13 10.4 8 15 8 15z" fill="currentColor"/><circle cx="8" cy="6.5" r="1.9" fill="#19191b"/></svg>'
const DEG='<div class="deg"><span><i style="background:var(--sel)"></i>Selected</span><span><i></i>Direct</span><span><i style="opacity:.5"></i>Through integrations</span></div>'
/* how: 'canvas' = clicked on the map (it's already under the pointer, don't move); 'keep' = lens switch; else fly to it */
function select(it,keep=false,how){
if(!keep)trail=[]
rank=-1;last=null;tip.replaceChildren();pinned=it||null;filter=-1;document.querySelectorAll('.on').forEach(el=>el.classList.remove('on'))
q.value=it?.name||'';q.blur();$('clear').hidden=!it;$('results').replaceChildren();panel.replaceChildren();show(it)
if(!it)return
if(how!=='canvas'&&how!=='keep')locate(it)
panel.innerHTML='<div class="actions">'+(trail.length?'<button id="back">← Back</button>':'')+'<button id="locate" class="pin" title="Show it on the map">'+PIN+'</button><button id="exit">Close ×</button></div>'+summary(it)+DEG
panel.scrollTop=0
$('exit').onclick=()=>select()
if($('back'))$('back').onclick=()=>select(trail.pop(),true)
$('locate').onclick=()=>locate(it)
let broad=it.layer===0||it.layer===3||it.layer===6
if(broad){let ul=ucsOf(it)
let more=document.createElement('details');more.innerHTML='<summary>Explore '+ul.length+' use cases</summary>'
for(let u of ul){let n=u.item,btn=document.createElement('button'),l=ucLv(u);btn.innerHTML='<div class="row">'+n.name+'<span class="state" style="color:'+palette[l]+'"><i style="background:currentColor"></i>'+(it.layer===3?'':u.ctx)+'</span></div>';btn.onclick=()=>go(n);more.append(btn)}
panel.append(more)}
if(it.layer===4||it.layer===5){let e=it.links[0]
panel.insertAdjacentHTML('beforeend','<div class="note">Triggered by</div><code>'+e.api+'</code><small>Follow the route</small>')
for(let name of [e.source,...e.receivers]){let n=CTX[name]
let btn=document.createElement('button');btn.innerHTML='<div class="row">'+name+'<span class="muted">'+(name===e.source?'Sender':n?e.type===1?'Subscriber':'Receiver':'External partner')+(n?' ↗':'')+'</span></div>'
if(n)btn.onclick=()=>go(n);else btn.disabled=true;panel.append(btn)}
}else if(it.links.length){panel.insertAdjacentHTML('beforeend','<div class="note">All connections'+(lens==='p'?' · issues first':'')+'</div>');rows(it.ranked)}
}
/* hover: only when nothing is selected, or while Shift is held */
function preview(it,e){
if(pinned&&!shift){if(last!==undefined&&last!==null){last=null;show(pinned)}tip.replaceChildren();return}
if(it!==last){last=it;show(it||pinned);tip.innerHTML=it&&it!==pinned?summary(it)+(pinned?'<div class="note">Peeking · let go of Shift to return to '+esc(pinned.name.split(' · ')[0])+'</div>':'<div class="note">Click to select and explore</div>'):''}
if(!tip.textContent)return
let w=tip.offsetWidth,h=tip.offsetHeight
tip.style.left=Math.max(8,e.clientX+w+24>innerWidth?e.clientX-w-15:e.clientX+15)+'px'
tip.style.top=Math.max(6,Math.min(innerHeight-h-8,e.clientY-h*.35))+'px'}
addEventListener('keydown',e=>{if(e.key==='Shift'&&!shift){shift=true;svg.classList.add('peek');if(pinned&&lastEv){last=null;preview(target(lastEv),lastEv)}}})
addEventListener('keyup',e=>{if(e.key==='Shift'){shift=false;svg.classList.remove('peek');if(pinned){last=null;tip.replaceChildren();show(pinned)}}})
addEventListener('blur',()=>{if(shift){shift=false;svg.classList.remove('peek');if(pinned)show(pinned)}})
const OP={1:1,2:.55,3:.3}
function route(e,c,w,o){let s=''
for(let t of Object.values(e.to||{})){s+=bundle(e,e.from,t,c,w,o);s+=dot(RR(e.type),t,w*1.5,c,'#030304')}
return s}
function pinMark(it){let r=it.layer===1||it.layer===2?324:it.layer===3?262:it.r,[u,v]=pt(r,it.a),k=17/(19.5*scale) /* about 17px tall at any zoom */
return '<g transform="translate('+u+','+v+') scale('+k+')"><path d="M0 0C-2-4-7-7.5-7-12.5a7 7 0 0 1 14 0C7-7.5 2-4 0 0z" fill="var(--sel)" stroke="#030304" stroke-width="1.2"/><circle cy="-12.5" r="2.6" fill="#030304"/></g>'}
const show=function(it){
let G=it?degrees(it):null,sel=pinned&&(!it||it===pinned)?pinned:it
nodes.forEach((el,i)=>{let n=items[i],d=G?G.D.get(n):0
let isSel=!!sel&&(n===sel||(sel.uc&&n.uc===sel.uc)),dimmed=G?!d:rank>=0?hl(n)!==rank:false
el.classList.toggle('sel',isSel);el.classList.toggle('dim',dimmed&&!isSel)
el.style.opacity=G?(d?OP[d]:.16):rank>=0?(dimmed?.12:1):filter<0?1:filter<7?(n.layer===filter?1:.18):n.links.some(e=>e.type===filter-7)?1:.14})
document.querySelectorAll('#map circle.selu').forEach(c=>c.classList.remove('selu'))
if(sel?.uc)document.querySelectorAll('#map circle[data-k="d"][data-u="'+sel.uc.i+'"]').forEach(c=>c.classList.add('selu'))
let paths=''
if(!it&&lens==='s')for(let e of connections){if(e.from==null)continue;let c=colors[e.type]
if(rank>=0&&![e.source,...e.receivers].some(r=>CTX[r]&&tech(r)[0]===rank))continue;if(filter>=7&&e.type!==filter-7)continue
paths+=route(e,c,.5,filter>=0&&filter<7?.05:.3).replace(/<circle[^>]*\/>/g,'')}
if(it){for(let [e,d] of G.E){if(d>2||e.from==null)continue;let c=lens==='p'?palette[e.level]:colors[e.type]
paths+=route(e,c,d===1?2.2:1.1,d===1?1:.5)}}
$('trace').innerHTML=paths;drawPin()}
function target(e){let d=e.target.closest&&e.target.closest('[data-u]');if(d)return UCS[+d.getAttribute('data-u')].item
return items[e.target.closest('g[data]')?.getAttribute('data')]}
svg.onpointermove=e=>{lastEv=e
if(drag){last=null;if(Math.hypot(e.clientX-drag[0]-x,e.clientY-drag[1]-y)>3||moved){moved=true;x=e.clientX-drag[0];y=e.clientY-drag[1];update();tip.textContent=''}return}
if(e.shiftKey&&!shift){shift=true;svg.classList.add('peek')}
preview(target(e),e)}
svg.onpointerleave=()=>{tip.replaceChildren();last=null;lastEv=null;show(pinned)}
svg.onclick=e=>{if(moved)return;let t=target(e);if(pinned&&shift&&!t)return;select(t,false,'canvas')}
$('clear').onclick=()=>{select();q.focus()}
q.onfocus=()=>{q.select();search()}
function search(){
$('results').replaceChildren();$('clear').hidden=!q.value
let term=q.value.trim().toLowerCase(),L=items.filter(n=>(n.name+' '+(n.layer===5?n.links[0].route:'')).toLowerCase().includes(term)).sort((a,b)=>Number(b.name.toLowerCase()===term)-Number(a.name.toLowerCase()===term)||ORDER.indexOf(a.layer)-ORDER.indexOf(b.layer))
for(let n of L.slice(0,250)){let btn=document.createElement('button'),l=hl(n);btn.innerHTML='<div>'+n.name+'</div><div class="row muted">'+plain[n.layer]+status(l,n.layer===3?'ctx':'')+'</div>';btn.onclick=()=>select(n);$('results').append(btn)}
if(!L.length)$('results').textContent='No matches'}
q.oninput=search
q.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('aside'))$('results').replaceChildren()})
onkeydown=e=>{if(e.key==='Escape'){select();tip.replaceChildren()}if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}}
function keyButtons(){$('key').querySelectorAll('button').forEach(b=>b.remove());document.querySelector('footer').replaceChildren()
;[...ORDER.map(l=>[0,l]),...types.map((t,i)=>[1,i])].forEach(([isType,v],k)=>{
let btn=document.createElement('button'),name=isType?types[v]:LN[v],count=isType?connections.filter(e=>e.type===v).length:items.filter(n=>n.layer===v).length
btn.innerHTML=(isType?'<i style="background:'+colors[v]+'"></i>':'<em>0'+(k+1)+'</em>')+name+'<span style="float:right;color:#999;font-size:11px">'+count+'</span>'
let f=isType?7+v:v
btn.onclick=()=>{let old=filter;select();filter=old===f?-1:f;btn.classList.toggle('on',filter===f);show()}
;(isType?document.querySelector('footer'):$('key')).append(btn)})}
$('mono').onclick=()=>{gray=!gray;svg.style.filter=gray?'grayscale(1)':'';document.querySelector('footer').style.filter=svg.style.filter}
/* ---- V7 chrome: lens key, bundling slider, toast, colours ---- */
document.head.insertAdjacentHTML('beforeend','<style>'+
':root{--sel:#8673F2;--dim:#6F6F76}'+
'#map g.sel text{fill:var(--sel)!important}#map g.sel path:not([stroke=transparent]){stroke:var(--sel)!important}'+
'#map g.sel [data-k=o]{opacity:1!important;stroke-width:1.2px}#map g.sel circle[data-k=d]{fill:#fff;stroke:#fff}'+
'#map circle.selu{fill:var(--sel)!important;stroke:var(--sel)!important;r:2.2px}'+
'#map g.dim text{fill:var(--dim)!important;font-weight:400!important}'+
'#canvas.peek{cursor:help}#cols svg,article .pin svg{width:13px;height:13px;display:block}#cols{display:flex;align-items:center}'+
'#lensKey{margin:10px 2px 0;font-size:11px;color:#8b8b91;line-height:1.5}#lensKey b{color:#ddd;font-weight:500}#lensKey span{display:flex;align-items:center;margin-top:3px}#lensKey i{width:6px;height:6px;margin-right:7px}'+
'.facts{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:10px 0;font-size:11.5px}.facts dt{color:#8b8b91}.facts dd{margin:0;color:#e6e6e8}'+
'article .actions .pin{color:var(--sel);padding:6px 10px;display:flex;align-items:center}'+
'#v7toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#262629;color:#eee;padding:7px 14px;border-radius:20px;font-size:12px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:9}#v7toast.on{opacity:1}'+
'#v7help{margin:8px 2px 0;font-size:11px;color:#6f6f76;line-height:1.55}#v7help kbd{font:inherit;color:#aaa;background:#1f1f21;border-radius:4px;padding:0 4px}'+
'.cols label{display:flex;align-items:center;justify-content:space-between;margin:6px 0;font-size:12px}.cols label:before{display:none}.cols input{width:34px;height:22px;padding:0;border:0;background:none;cursor:pointer}.cols code{display:inline;margin:0 8px 0 auto;padding:1px 6px}'+
'</style>')
$('mode').insertAdjacentHTML('afterend','<div id="lensKey"></div>')
document.body.insertAdjacentHTML('beforeend','<div id="v7toast"></div>')
$('try').insertAdjacentHTML('afterend','<div id="v7help"><kbd>Shift</kbd> peek while selected · <kbd>Esc</kbd> clear · <kbd>Ctrl</kbd>+scroll level</div>')
{let r=document.createElement('div');r.className='beta';r.id='v7beta';r.innerHTML='<span>Bundling <b>'+beta.toFixed(2)+'</b></span><input type="range" min="0" max="1" step=".05" value="'+beta+'">'
r.querySelector('input').oninput=ev=>{beta=+ev.target.value;r.querySelector('b').textContent=beta.toFixed(2);show(pinned)};$('healthList').after(r)}
{let b=document.createElement('button');b.id='cols';b.title='Colours';b.innerHTML='<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="5" cy="6" r="3.2" fill="#3FD68A"/><circle cx="11" cy="6" r="3.2" fill="#FFA53D"/><circle cx="8" cy="11" r="3.2" fill="#8673F2"/></svg>';$('mono').after(b)
const NAMES=[['sel','Selected'],['ok','Good'],['warn','Warning'],['bad','Critical'],['api','API call'],['evt','Event'],['ptn','Partner API'],['dim','Unrelated text']]
/* FB222 (18 Dec 2026, Hamza): hovering, focusing or changing a colour shows the map where that colour is used the most.
   Hexes are shown lower case: the Inter sentence-case rewriter turned "#FFA53D" into "#Ffa53d". */
b.onclick=()=>{if(!panel.querySelector('.cols'))colPid=pinned?pinned.id:null;select();colKey=null;panel.innerHTML='<div class="actions"><button id="exit">Close ×</button></div><small>Kept until you reload · hover a colour to see where it’s used</small><h2>Colours</h2><div class="cols">'+NAMES.map(([k,t])=>'<label data-k="'+k+'">'+t+'<code>'+C[k].toLowerCase()+'</code><input type="color" data-c="'+k+'" value="'+C[k].toLowerCase()+'"></label>').join('')+'</div><p class="colWhere muted"></p><button id="creset">Reset to defaults</button>'
$('exit').onclick=()=>{colKey=null;let p=colPid;colPid=null;select(p!=null?items[p]:null,false,'keep')}
$('creset').onclick=()=>{Object.assign(C,DEF);recolour();b.onclick()}
wireColours(panel)}}
const DEF={...C}
function recolour(){syncColours();render();lensKey();healthButtons();keyButtons();show(null)}
/* ---- colour context: where each colour shows the most ---- */
let colPid=null,colKey=null,colRaf=0
function quietLens(v){if(lens===v)return;lens=v;rank=-1;render();$('typeMode').classList.toggle('active',v==='s');$('healthMode').classList.toggle('active',v==='p')
document.querySelector('footer').style.display=v==='p'?'none':'';$('v7beta').style.display=v==='p'?'none':'';lensKey();healthButtons();if(typeof toast==='function')toast(v==='s'?'Structure lens · type colours show here':'Performance lens')}
/* the context run of contexts with health level i that is longest (ties: most use cases) */
function healthSpot(i){let ctxs=items.filter(n=>n.layer===3),lv=n=>lens==='s'?tech(n.name)[0]:RUNLV[n.name],hit=ctxs.filter(n=>lv(n)===i)
if(!hit.length)return null;if(hit.length>ctxs.length/2)return 'all'
let best=null,bs=-1;ctxs.forEach((n,j)=>{if(lv(n)!==i)return;let s=0;for(let d=-2;d<=2;d++){let m=ctxs[(j+d+ctxs.length)%ctxs.length];if(lv(m)===i)s+=d?1:1.5}if(s>bs){bs=s;best=n}});return best}
const CENTRE={layer:3,r:0,a:0}
function colourContext(k,move=true){
const pref=colPid!=null?items[colPid]:null
rank=-1;filter=-1;let where='',cam=null
if(k==='api'||k==='evt'||k==='ptn'){let t=['api','evt','ptn'].indexOf(k);quietLens('s');filter=7+t;show()
where=connections.filter(e=>e.type===t).length+' '+types[t].toLowerCase()+' routes and their ring, in the Structure lens';cam=()=>locate(CENTRE,1.9)}
else if(k==='ok'||k==='warn'||k==='bad'){let i=['ok','warn','bad'].indexOf(k);rank=i;show();let s=healthSpot(i),S=lens==='s'?S_STATES:RUN
let n=items.filter(x=>x.layer===3&&(lens==='s'?tech(x.name)[0]:RUNLV[x.name])===i).length
where=n+' '+S[i].toLowerCase()+' context'+(n===1?'':'s')+' with their use-case ticks'+(lens==='p'?', plus spokes '+states[i].toLowerCase():'')+(s&&s!=='all'?' · centred on '+s.name:'')
cam=()=>s==='all'||!s?fly(0,0,1):locate(s,LVZ[1])}
else{let it=pref||(k==='sel'?perItem['Shopper']:CTX['Support']);show(it)
where=k==='sel'?it.name+' shown selected, its whole '+plain[it.layer].toLowerCase()+' in this colour':'Everything not related to '+it.name+' (names of unrelated items)'
cam=()=>locate(it,k==='dim'?LVZ[2]:zFor(it))}
if(move&&cam)cam()
return where}
function wireColours(root){
const say=t=>{let w=root.querySelector('.colWhere');if(w)w.textContent=t?'Showing: '+t:''}
root.querySelectorAll('label[data-k]').forEach(l=>{let k=l.dataset.k
l.onpointerenter=()=>{if(colKey!==k){colKey=k;say(colourContext(k))}}})
root.querySelectorAll('input[data-c]').forEach(inp=>{let k=inp.dataset.c
inp.onfocus=()=>{if(colKey!==k){colKey=k;say(colourContext(k))}}
inp.oninput=()=>{C[k]=inp.value.toUpperCase();inp.previousSibling.textContent=inp.value.toLowerCase()
cancelAnimationFrame(colRaf);colRaf=requestAnimationFrame(()=>{recolour();let move=colKey!==k;colKey=k;say(colourContext(k,move))})}})}
/* ---- boot ---- */
syncColours();render();keyButtons();lensKey();healthButtons();show()
$('key').querySelector('small').textContent='7 layers · demo'
/* ---- "How to read this" ---- */
@LEGEND@
$('howto').onclick=()=>{select();panel.innerHTML='<div class="actions"><button id="exit">Close ×</button></div>'+LEGEND;$('exit').onclick=()=>select()}
if(!window.GX_EMBED_NOLEGEND)$('howto').click()
