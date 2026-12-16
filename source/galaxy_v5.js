/* Galaxy V5 engine — FB191 (16 Dec 2026, Arsalan review #2).
   Built into the Explorer by build_galaxy_explorer.py. Placeholders @GROUPS@ @ROLES@ @DETAILS@ are filled from the team's V5 page.
   Every mark on the map means something. The legend ("How to read this") lists each one.
   Model: a use case belongs to exactly one bounded context and one actor persona.
          Use case <-> channel app is many-to-many. Persona <-> channel app is many-to-many. */
const DENSE=!!window.GX_DENSE, BUNDLE=!!window.GX_BUNDLE
@GROUPS@.split('\n').map(row=>{let [app,name,...cases]=row.split('|');return {app,name,cases}})
const types=['API call','Event','Partner API'],colors=DENSE?['#80ccff','#ff8eac','#ffc674']:['#71deff','#ff778d','#ffce73']
const BC='Bounded context' /* one place to rename to 'Business capability' */
const LN=['Channel apps','Use cases','APIs',BC+'s','Integration points','Integrations','Actor personas']
const plain=['Channel app','Use case','API',BC,'Integration point','Integration','Actor persona']
const ORDER=[6,0,1,2,3,4,5] /* outside to inside */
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
g.ucs.sort((x,y)=>PIDX[x.persona]-PIDX[y.persona]) /* a persona's use cases sit together inside each context */
}
/* ---- simulated traffic and health (moved before drawing: spoke length now shows traffic) ---- */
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
if(async)d=['EVENT  '+e.name,e.use==='Complete Checkout'?'Checkout announces that an order is complete. Orders saves it, Messaging queues a receipt and '+e.receivers.filter(n=>!['Orders','Messaging'].includes(n))[0]+' receives the update.':e.source+' announces “'+e.use+'” so '+e.receivers.join(' and ')+' can react without making the customer wait.',e.receivers.length+' of '+e.receivers.length+' subscribers acknowledged delivery','The update is waiting for another delivery attempt.']
if(key==='Messaging|Accounts|Verify email')d=['GET /v1/accounts/ac_2048/email','Messaging checks the address before sending a verification link.','200 OK · Address found','Verification is delayed.']
e.request=d[0];e.why=d[1];e.reply=e.level===2?'504 Gateway Timeout · No reply in 3 s':d[2];e.impact=e.level===2?d[3]:e.level===1?'The latest request succeeded but took longer than usual.':''
e.route=e.source+' → '+e.receivers.join(', ')
}
const spoke=e=>152+92*Math.log(e.count/100)/Math.log(49) /* traffic, log scale: 100 calls = short, 4,900 = long */

const $=id=>document.getElementById(id),panel=document.querySelector('article'),svg=$('canvas'),q=$('query')
let items=[],html='',pinned=null,filter=-1,gray=false
const ST=DENSE?'#aaa':'#777',SW=w=>DENSE?w*1.6:w
const pt=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)]
function arc(r,a,b,c,w=1,o=1){return '<path fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+pt(r,b)+'"/>'}
function line(r,s,a,c,w=1,o=1){return '<path stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="M'+pt(r,a)+' L'+pt(s,a)+'"/>'}
function dot(r,a,d,c,fill=c){let [x,y]=pt(r,a);return '<circle cx="'+x+'" cy="'+y+'" r="'+d+'" stroke="'+c+'" fill="'+fill+'"/>'}
function label(r,a,t,size,c,rad=false){let flip=rad?Math.cos(a*Math.PI/180)<0:Math.sin(a*Math.PI/180)>0
return '<text transform="translate('+pt(r,a)+') rotate('+(a+(rad?0:90)+(flip?180:0))+')" dy=".34em" font-size="'+size+'" text-anchor="'+(rad?(flip?'end':'start'):'middle')+'" fill="'+c+'" style="'+(rad?'':'letter-spacing:.4px;font-weight:600')+'">'+t.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'}
function add(layer,name,a,r,links,shape){let id=items.length,it={id,layer,name,a,r,links};items.push(it);html+='<g data="'+id+'">'+shape+'</g>';return it}
const uniq=a=>[...new Set(a)]
const GAP=10,TRK=452,TSTEP=7,PER=505
const appItem={},perItem={}
/* hierarchical edge bundling (V6): routes are pulled towards three bands. Calls bundle outermost, events in the middle, partners nearest the centre. */
const BAND=[78,56,34]
let beta=.85
function bundle(e,from,to,c,w,o){
let r=96+22*e.type,d=((to-from+540)%360)-180,b=r-(r-BAND[e.type])*Math.min(1,Math.abs(d)/100) /* neighbours bundle shallow, far routes dive to the band */
let P=[pt(r,from),pt(b+(r-b)*.4,from+d*.06)];for(let k of [.22,.4,.6,.78])P.push(pt(b,from+d*k));P.push(pt(b+(r-b)*.4,to-d*.06),pt(r,to))
let n=P.length-1,A=P[0],B=P[n]
P=P.map((p,i)=>[beta*p[0]+(1-beta)*(A[0]+(B[0]-A[0])*i/n),beta*p[1]+(1-beta)*(A[1]+(B[1]-A[1])*i/n)])
let s='M'+P[0]
for(let i=1;i<n-1;i++){let m=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];s+=' Q'+P[i]+' '+m}
s+=' Q'+P[n-1]+' '+P[n]
return '<path fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" d="'+s+'"/>'}
function render(){
items=[];html='';const step=(360-GAP)/groups.length,a0=-90+GAP/2,a1=a0+360-GAP
for(let r of [96,118,140])html+='<circle r="'+r+'" stroke="#ffffff" stroke-opacity=".16" fill="none" stroke-width="'+SW(.55)+'"/>'
if(BUNDLE)BAND.forEach(r=>html+='<circle r="'+r+'" stroke="#ffffff" stroke-opacity=".08" fill="none" stroke-width=".5" stroke-dasharray="1 3"/>')
const segs={}
groups.forEach((g,i)=>{
let a=a0+i*step,b=a+step,m=a+step/2,related=connections.filter(e=>e.source===g.name||e.receivers.includes(g.name))
add(3,g.name,m,281,related,arc(264,a+1,b-1,ST,SW(.55))+arc(280,a+1,b-1,'transparent',31)+label(280,m,g.name,7.4,'#fff')+line(289,321,a,'#ccc',.65)+(i===groups.length-1?line(289,321,b,'#ccc',.65):''))
let u=(step-2)/g.ucs.length
g.ucs.forEach((c,j)=>{let t=a+1+u*(j+.5),n=c.links.length;c.t=t
c.item=add(1,c.name,t,385,c.links,line(328,446,t,'transparent',8)+line(326,337+n*3,t,'#aaa',SW(.65))+label(343+n*3,t,c.name,7.6,'#eee',true))
c.apiItem=add(2,c.api,t,315,c.links,line(309,318,t,'white',SW(.8))+arc(315,t-u*.45,t+u*.45,'transparent',13))})
for(let j=0;j<g.ucs.length;){let k=j;while(k+1<g.ucs.length&&g.ucs[k+1].persona===g.ucs[j].persona)k++
;(segs[g.ucs[j].persona]??=[]).push([a+1+u*j,a+1+u*(k+1)]);j=k+1}
let ends=related.slice().sort((x,y)=>g.ucs.findIndex(c=>c.name===x.use)-g.ucs.findIndex(c=>c.name===y.use))
ends.forEach((e,j)=>{
let t=a+1+(step-2)*(j+.5)/ends.length,r=96+22*e.type,out=e.source===g.name,s=spoke(e),c=colors[e.type]
if(out){e.from=t;e.to??={}}else (e.to??={})[g.name]=t
add(4,g.name+' · '+(out?'Out':'In')+' · '+e.name,t,s,[e],line(r,s,t,"#ddd",SW(.58),out?.68:.31)+line(s-7,s,t,c,SW(1.05))+line(r,s,t,'transparent',1.8)+dot(s,t,out?1.15:.85,c,out?c:(DENSE?'#080809':'#030304'))+dot(r,t,.65,c))
if(out)add(5,e.name,t,r,[e],dot(r,t,.6,'#ddd')+dot(r,t,1.7,'transparent'))
})
})
APPS.forEach((app,k)=>{let r=TRK+k*TSTEP,ucs=UCS.filter(u=>u.apps.includes(app)),s=arc(r,a0,a1,'#ffffff',.4,.13)+arc(r,a0,a1,'transparent',6)
for(let u of ucs)s+=dot(r,u.t,1.25,'#d8d8dc')
s+=label(r,-90,app,6.2,'#cfcfd3')
appItem[app]=add(0,app,-90,r,uniq(ucs.flatMap(u=>u.links)),s)})
PERSONAS.forEach(([p])=>{let sg=segs[p];if(!sg)return;let s=''
for(let [x,y] of sg){s+=arc(PER,x+.3,y-.3,'#c2c2c6',SW(2),.6)+arc(PER,x,y,'transparent',14)
if((y-x)*Math.PI/180*(PER+10)>p.length*3.7)s+=label(PER+10,(x+y)/2,p,6,'#b9b9bd')}
perItem[p]=add(6,p,(sg[0][0]+sg[0][1])/2,PER,uniq(UCS.filter(u=>u.persona===p).flatMap(u=>u.links)),s)})
$('map').innerHTML=html+label(0,-90,'Codona',9,'#aaa')
}
render()
const nodes=[...document.querySelectorAll('g[data]')]
const PTS=new Map();for(let n of items)if(n.layer===4||n.layer===5)(PTS.get(n.links[0])||PTS.set(n.links[0],[]).get(n.links[0])).push(n)
const CTX=Object.fromEntries(items.filter(n=>n.layer===3).map(n=>[n.name,n]))
for(let u of UCS){u.item.uc=u;u.apiItem.uc=u}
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
let z=1,x=0,y=0,scale=1
function update(){scale=Math.min(innerWidth-12,innerHeight-(innerWidth<=950?150:20))/1100*z
$('pan').setAttribute('transform','translate('+(innerWidth/2+x)+','+(innerHeight/2+y+(innerWidth<=950?40:0))+') scale('+scale+')');$('fit').textContent=Math.round(z*100)+'%'}
function zoom(k,dx=0,dy=0){let next=Math.max(.6,Math.min(10,z*k));x=dx+(x-dx)*next/z;y=dy+(y-dy)*next/z;z=next;update()}
$('fit').onclick=()=>{x=y=0;z=1;update()};$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(.74)
onresize=update;update()
svg.onwheel=e=>{last=null;tip.replaceChildren();e.preventDefault();zoom(Math.exp(-e.deltaY*.0014),e.clientX-innerWidth/2,e.clientY-innerHeight/2-(innerWidth<=950?40:0))}
let drag,moved,last
svg.onpointerdown=e=>{drag=[e.clientX-x,e.clientY-y];moved=false}
onpointerup=()=>drag=null
const palette=['#b6fa59','#ffbf55','#ff585f'],states=['Healthy','Slow','Failing'],tip=$('tip')
@ROLES@
for(let n of items){n.level=Math.max(0,...n.links.map(e=>e.level));n.ranked=[...n.links].sort((a,b)=>b.level-a.level||b.ms-a.ms)}
function status(l,group=false){return '<span class="state" style="color:'+palette[l]+'"><i style="background:currentColor"></i>'+(group&&l?l===2?'Failures detected':'Slow requests':states[l])+'</span>'}
function metrics(values){return '<div class="metrics">'+values.map(([v,k])=>'<span><strong>'+v+'</strong>'+k+'</span>').join('')+'</div>'}
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1)
const pct=(t,b)=>t?((t-b)*100/t).toFixed(2)+'%':'—'
function explain(e){
return '<div class="cap"><small>'+types[e.type]+'</small>'+status(e.level)+'</div><div class="route">'+e.route+'</div><p>'+e.why+'</p><code>'+e.request+'<br><span style="color:'+palette[e.level]+'">↳ '+e.reply+'</span></code>'+(e.impact?'<p style="color:'+palette[e.level]+'">'+e.impact+'</p>':'')
}
const ucsOf=n=>UCS.filter(u=>n.layer===0?u.apps.includes(n.name):n.layer===6?u.persona===n.name:u.ctx===n.name)
function summary(n){
let L=n.links,e=n.ranked[0],broad=n.layer===0||n.layer===3||n.layer===6,total=L.reduce((s,l)=>s+l.count,0),bad=L.reduce((s,l)=>s+l.errors,0),out=L.filter(l=>l.source===n.name).length
let title=n.layer===4?n.name.split(' · ').slice(0,2).join(' · '):n.layer===5?e.use:n.name
let s='<div class="cap" style="margin:0"><small>'+plain[n.layer]+'</small>'+(L.length?status(n.level,broad||L.length>1):'')+'</div><h2>'+title+'</h2>'
if(broad){
let ucs=ucsOf(n),ctxs=uniq(ucs.map(u=>u.ctx)),pers=uniq(ucs.map(u=>u.persona)),apps=uniq(ucs.flatMap(u=>u.apps)),bc=BC.toLowerCase()+(ctxs.length>1?'s':'')
s+='<p>'+(n.layer===3?'Manages '+(roles[n.name]||n.name.toLowerCase())+'. '+out+' outgoing and '+(L.length-out)+' incoming connections. Its use cases are performed by '+list(pers)+' in '+list(apps)+'.'
:n.layer===0?'Used by '+list(pers)+'. Exposes '+ucs.length+' use cases from '+ctxs.length+' '+bc+'.'
:'Performs '+ucs.length+' use cases across '+ctxs.length+' '+bc+', using '+list(apps)+'.')+'</p>'+metrics([[ucs.length,'Use cases'],[L.length,'Connections'],[pct(total,bad),'Success']])
if(L.length)s+='<div class="row">'+states.map((v,i)=>'<span style="color:'+palette[i]+'">'+L.filter(l=>l.level===i).length+' '+v.toLowerCase()+'</span>').join('')+'</div><div class="note">'+(n.level?'Needs attention':'Example connection')+' · '+e.use+'</div>'
}else{
if(n.layer<=2){let u=n.uc;s+='<p>'+u.ctx+' · '+(n.layer===2?u.name:u.api)+'</p><p class="muted">Performed by '+u.persona+' · in '+list(u.apps)+'</p>'}
if(L.length){s+=metrics([[total.toLocaleString(),'Attempts'],[bad,'Failures'],[pct(total,bad),'Success']])
if(L.length>1)s+='<span class="muted">'+L.length+' connections · '+(n.level?'most affected':'slowest')+' shown</span>'}
}
return L.length?s+explain(e)+'<div class="row muted"><span>Last '+(e.type===1?'delivery':'response')+' · '+e.ms.toLocaleString()+' ms</span><span>Simulated · 15 min</span></div>':s+'<p class="muted">No integrations. This use case is served inside its own '+BC.toLowerCase()+'.</p>'
}
let health=false,rank=-1,trail=[]
function tint(){
nodes.forEach((el,i)=>{let n=items[i];if(n.layer!==4&&n.layer!==5)return
for(let p of el.querySelectorAll('path,circle'))for(let attr of ['stroke','fill']){
let orig=p.getAttribute('data-'+attr)||p.getAttribute(attr)
if(!orig||['transparent','none','#030304','#080809','#ddd'].includes(orig))continue
p.setAttribute('data-'+attr,orig);p.setAttribute(attr,health?palette[n.level]:orig)
}})
$('typeMode').classList.toggle('active',!health);$('healthMode').classList.toggle('active',health)
document.querySelector('footer').style.display=health?'none':''
}
function mode(v){health=v;rank=-1;gray=false;svg.style.filter='';document.querySelector('footer').style.filter='';select();tint()}
$('typeMode').onclick=()=>mode(false);$('healthMode').onclick=()=>mode(true)
for(let i of [0,1,2]){
let btn=document.createElement('button')
btn.innerHTML='<i style="background:'+palette[i]+'"></i>'+connections.filter(e=>e.level===i).length+' '+states[i]
btn.onclick=()=>{let old=rank;mode(true);if(old===i)return;rank=i;btn.classList.add('on');show();panel.innerHTML='<div class="actions"><button onclick="select()">Close ×</button></div><small>Simulated · last 15 min</small><h2>'+states[i]+' connections</h2>';rows(connections.filter(l=>l.level===i))}
$('healthList').append(btn)}
$('try').onclick=()=>select(items.find(n=>n.name==='Messaging'&&n.layer===3))
function rows(list){
for(let e of list){
let btn=document.createElement('button');btn.innerHTML='<div class="row"><strong>'+e.use+'</strong>'+status(e.level)+'</div><div>'+e.route+'</div><div class="muted">'+types[e.type]+' · '+e.ms+' ms · '+e.errors+' failed of '+e.count+'</div>'
let n=(PTS.get(e)||[]).find(n=>n.layer===5)
btn.onmouseenter=()=>show(n);btn.onmouseleave=()=>show(pinned);btn.onclick=()=>go(n);panel.append(btn)
}}
function go(n){if(pinned)trail.push(pinned);select(n,true)}
const DEG='<div class="deg"><span><i></i>Direct</span><span><i style="opacity:.5"></i>Through integrations</span><span><i style="opacity:.22"></i>Next hop</span></div>'
function select(it,keep=false){
if(!keep)trail=[]
rank=-1;last=null;tip.replaceChildren();pinned=it;filter=-1;document.querySelectorAll('.on').forEach(el=>el.classList.remove('on'))
q.value=it?.name||'';q.blur();$('clear').hidden=!it;$('results').replaceChildren();panel.replaceChildren();show(it)
if(!it)return
panel.innerHTML='<div class="actions">'+(trail.length?'<button id="back">← Back</button>':'')+'<button id="locate">Locate ↗</button><button id="exit">Close ×</button></div>'+summary(it)+DEG
panel.scrollTop=0
$('exit').onclick=()=>select()
if($('back'))$('back').onclick=()=>select(trail.pop(),true)
$('locate').onclick=()=>{let [u,v]=pt(it.r,it.a);z=it.layer===0||it.layer===6?1.6:2.7;update();x=-u*scale-(innerWidth>950?145:0);y=-v*scale-(innerWidth<=950?innerHeight*.19:0);update()}
let broad=it.layer===0||it.layer===3||it.layer===6
if(broad){
let ul=ucsOf(it)
let more=document.createElement('details');more.innerHTML='<summary>Explore '+ul.length+' use cases</summary>'
for(let u of ul){let n=u.item,btn=document.createElement('button');btn.innerHTML='<div class="row">'+n.name+(n.links.length?status(n.level):'<span class="muted">'+u.ctx+'</span>')+'</div>';btn.onclick=()=>go(n);more.append(btn)}
panel.append(more)}
if(it.layer===4||it.layer===5){
let e=it.links[0]
panel.insertAdjacentHTML('beforeend','<div class="note">Triggered by</div><code>'+e.api+'</code><small>Follow the route</small>')
for(let name of [e.source,...e.receivers]){
let n=CTX[name]
let btn=document.createElement('button');btn.innerHTML='<div class="row">'+name+'<span class="muted">'+(name===e.source?'Sender':n?e.type===1?'Subscriber':'Receiver':'External partner')+(n?' ↗':'')+'</span></div>'
if(n)btn.onclick=()=>go(n);else btn.disabled=true;panel.append(btn)}
}else if(it.links.length){panel.insertAdjacentHTML('beforeend','<div class="note">All connections · Issues first</div>');rows(it.ranked)}
}
function preview(it,e){
if(it!==last){last=it;show(it||pinned);tip.innerHTML=it&&it!==pinned?summary(it)+'<div class="note">Click to pin and explore</div>':''}
if(!tip.textContent)return
let w=tip.offsetWidth,h=tip.offsetHeight
tip.style.left=Math.max(8,e.clientX+w+24>innerWidth?e.clientX-w-15:e.clientX+15)+'px'
tip.style.top=Math.max(6,Math.min(innerHeight-h-8,e.clientY-h*.35))+'px'
}
const OP={1:1,2:.5,3:.22}
function route(e,c,w,o){let s=''
for(let t of Object.values(e.to||{})){
if(BUNDLE)s+=bundle(e,e.from,t,c,w,o)
else{let r=96+22*e.type,d=((t-e.from+540)%360)-180;s+=arc(r,e.from+Math.min(0,d),e.from+Math.max(0,d),c,w,o)}
s+=dot(96+22*e.type,t,w*1.5,c,'#030304')}
return s}
function show(it){
let G=it?degrees(it):null
nodes.forEach((el,i)=>{let n=items[i];el.style.opacity=G?(OP[G.D.get(n)]??.06):rank>=0?(n.links.some(e=>e.level===rank)?1:.06):filter<0?1:filter<7?(n.layer===filter?1:.18):n.links.some(e=>e.type===filter-7)?1:.14})
let paths=''
if(BUNDLE&&!it)for(let e of connections){if(e.from==null)continue;let c=health?palette[e.level]:colors[e.type]
if(rank>=0&&e.level!==rank)continue;if(filter>=7&&e.type!==filter-7)continue
paths+=route(e,c,.5,filter>=0&&filter<7?.05:.32).replace(/<circle[^>]*\/>/g,'')}
if(it){
paths+=dot(it.r,it.a,6,'white','none')
for(let [e,d] of G.E){if(d>2||e.from==null)continue;let c=health?palette[e.level]:colors[e.type]
paths+=route(e,c,d===1?2.4:1.2,d===1?1:.5)}}
$('trace').innerHTML=paths}
function target(e){return items[e.target.closest('g[data]')?.getAttribute('data')]}
svg.onpointermove=e=>{
if(drag){last=null;if(Math.hypot(e.clientX-drag[0]-x,e.clientY-drag[1]-y)>3||moved){moved=true;x=e.clientX-drag[0];y=e.clientY-drag[1];update();$('tip').textContent=''}return}
preview(target(e),e)}
svg.onpointerleave=()=>{tip.replaceChildren();last=null;show(pinned)}
svg.onclick=e=>{if(!moved)select(target(e))}
$('clear').onclick=()=>{select();q.focus()}
q.onfocus=()=>{q.select();search()}
function search(){
$('results').replaceChildren();$('clear').hidden=!q.value
let term=q.value.trim().toLowerCase(),list=items.filter(n=>(n.name+' '+(n.layer===5?n.links[0].route:'')).toLowerCase().includes(term)).sort((a,b)=>Number(b.name.toLowerCase()===term)-Number(a.name.toLowerCase()===term)||ORDER.indexOf(a.layer)-ORDER.indexOf(b.layer))
for(let n of list.slice(0,250)){let btn=document.createElement('button');btn.innerHTML='<div>'+n.name+'</div><div class="row muted">'+plain[n.layer]+(n.links.length?status(n.level):'')+'</div>';btn.onclick=()=>{select(n);$('fit').click()};$('results').append(btn)}
if(!list.length)$('results').textContent='No matches'}
q.oninput=search
q.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('aside'))$('results').replaceChildren()})
onkeydown=e=>{if(e.key==='Escape')select();if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}}
;[...ORDER.map(l=>[0,l]),...types.map((t,i)=>[1,i])].forEach(([isType,v],k)=>{
let btn=document.createElement('button'),name=isType?types[v]:LN[v],count=isType?connections.filter(e=>e.type===v).length:items.filter(n=>n.layer===v).length
btn.innerHTML=(isType?'<i style="background:'+colors[v]+'"></i>':'<em>0'+(k+1)+'</em>')+name+'<span style="float:right;color:#999;font-size:11px">'+count+'</span>'
let f=isType?7+v:v
btn.onclick=()=>{let old=filter;select();filter=old===f?-1:f;btn.classList.toggle('on',filter===f);show()}
;(isType?document.querySelector('footer'):$('key')).append(btn)})
$('mono').onclick=()=>{if(health)mode(false);gray=!gray;document.body.style.filter='';svg.style.filter=gray?'grayscale(1)':'';document.querySelector('footer').style.filter=svg.style.filter}
if(BUNDLE){let r=document.createElement('div');r.className='beta';r.innerHTML='<span>Bundling <b>'+beta.toFixed(2)+'</b></span><input type="range" min="0" max="1" step=".05" value="'+beta+'">'
r.querySelector('input').oninput=ev=>{beta=+ev.target.value;r.querySelector('b').textContent=beta.toFixed(2);show(pinned)};$('healthList').after(r);show()}
/* ---- "How to read this": every visual rule, meaningful or not ---- */
@LEGEND@
$('howto').onclick=()=>{select();panel.innerHTML='<div class="actions"><button id="exit">Close ×</button></div>'+LEGEND;$('exit').onclick=()=>select()}
if(!window.GX_EMBED_NOLEGEND)$('howto').click()
