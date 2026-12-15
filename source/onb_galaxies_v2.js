/* FB159 · Galaxies V2 animations (Hamza's "Syntroper — Mapping studies", 15 Dec 2026), drawing code unchanged, wrapped as a module.
   ONB_ANIM(canvas) -> {names, dur, play(i), stop()}. Views: 0 Galaxy·Dots 1 Galaxy·Blocks 2 Node network 3 Radial galaxy 4 Branching map
   5 Flow graph 6 Block field 7 Signals 8 System map. White on black (canvas = gray/975). Rebuild with build_onboarding.py. */
window.ONB_ANIM=function(canvas){
const c=canvas.getContext('2d',{alpha:false}),pi=Math.PI,T=2*pi
let seed=81274,W,H
const rand=()=>((seed=seed*16807%2147483647)/2147483647),gauss=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(T*rand()),cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=cl(x),x*x*(3-2*x)),list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const gw=1440,gh=1040,layer=document.createElement('canvas')
layer.width=gw;layer.height=gh
const lc=layer.getContext('2d'),im=lc.createImageData(gw,gh),pix=new Uint32Array(im.data.buffer),light=new Float32Array(gw*gh),stars=[]
function star(r,a,h,b,delay){
 stars.push(r*Math.cos(a),r*Math.sin(a),h,b,delay,gauss()*160,gauss()*160,gauss()*85)
}
function arm(r,k){
 return k*pi/2+.32*Math.sin(k*4.1)+(3.8+.22*Math.sin(k*4))*Math.log(1+r/80)+.14*Math.sin(r*.021+k)+.07*Math.cos(k*11+r*.036)
}
for(let i=0;i<138000;i++){
 let k=i%4,r=35+rand()**1.28*520,a=arm(r,k),width=12+r*.075
 if(i%3===1)a=T*rand()
 else a+=gauss()*width/r*(i%3?1:2.3)
 let b=(.09+rand()**6*1.8)*(k%2?.64:1)*cl((560-r)/135)*(.65+.32*Math.sin(r*.073+k*13))
 if(Math.abs(Math.cos(a-arm(r,k)+.125))>.999)b*=.15
 star(r+gauss()*11,a,gauss()*(5+r*.011),b,.15+r*.009+rand()*1.35)
}
for(let j=0;j<480;j++){
 let r=60+rand()*425,k=j%4,a=arm(r,k)+gauss()*.079,size=2+rand()**2*15
 for(let i=0;i<105;i++)star(r+size*gauss(),a+gauss()*size/r,gauss()*size*.48,.085+rand()**5*1.7,r*.009+.7+rand()*.92)
}
for(let i=0;i<45000;i++){
 let r=Math.abs(gauss())*(i%4?42:129)
 star(r,rand()*T,gauss()*(i%5?19:45),rand()**3*.83,.05+rand()*1.6+r*.003)
}
for(let i=0;i<11000;i++)star(rand()*715,rand()*T,gauss()*138,rand()**4*1.6,rand()*5)
const field=new Float32Array(stars),tones=Uint32Array.from({length:4096},(_,i)=>0xff000000+65793*Math.round(255*(1-Math.exp(-i/137))))
const blocksLayer=document.createElement('canvas'),bc=blocksLayer.getContext('2d')
blocksLayer.width=180;blocksLayer.height=130
const blockData=bc.createImageData(180,130),bp=new Uint32Array(blockData.data.buffer),bins=new Float32Array(180*130)
function galaxy(t,pixel=false){
 let p=cl(t/16),stage=p+.009*Math.sin(p*8*pi),front=22+stage*655
 if(pixel)bins.fill(0)
 light.fill(0)
 let a=t*.034-.72,cs=Math.cos(a),sn=Math.sin(a),z=.55+.45*(1-(1-p)**1.6)
 for(let i=0;i<field.length;i+=8){
 let r2=field[i]*field[i]+field[i+1]*field[i+1]
 if(r2>front*front)continue
 let u=cl((stage*8.4-field[i+4]+.11)*.94)*cl((front-Math.sqrt(r2))/48)
 if(!u)continue
 let d=.095*(1-u)**3,x=field[i]+field[i+5]*d,y=field[i+1]+field[i+6]*d,h=field[i+2]+field[i+7]*d
 let X=(cs*x-sn*y)*z,Y=((sn*x+cs*y)*.54+h)*z
 let px=720+X*.941+Y*.338,py=520-X*.338+Y*.941
 if(px<2||px>gw-3||py<2||py>gh-3)continue
 let ix=px|0,iy=py|0,j=iy*gw+ix,dx=px-ix,dy=py-iy,b=field[i+3]*u*272
 if(pixel){bins[(iy>>3)*180+(ix>>3)]+=b;continue}
 light[j]+=b*(1-dx)*(1-dy);light[j+1]+=b*dx*(1-dy);light[j+gw]+=b*(1-dx)*dy;light[j+gw+1]+=b*dx*dy
 if(b>340)light[j]+=180;if(i%856===0&&u>.7){light[j]+=900;light[j-1]+=195;light[j+1]+=195;light[j-gw]+=195;light[j+gw]+=195}
 }
 if(pixel){
 for(let j=0;j<bins.length;j++)bp[j]=tones[Math.min(4095,Math.floor(6*Math.sqrt(bins[j])))]
 bc.putImageData(blockData,0,0)
 let s=Math.min(W/180,H/130)*1.1
 c.save();c.translate(W/2-90*s,H/2-65*s);c.imageSmoothingEnabled=false;c.drawImage(blocksLayer,0,0,s*180,s*130)
 c.fillStyle='#000';for(let i=0;i<180;i++)c.fillRect(i*s,0,s*.19,130*s)
 for(let i=0;i<130;i++)c.fillRect(0,i*s,s*180,s*.19)
 c.restore();return
 }
 for(let j=0;j<pix.length;j++)pix[j]=tones[Math.min(4095,light[j]|0)]
 lc.putImageData(im,0,0)
 let scale=Math.min(W/gw,H/gh)*1.12
 c.drawImage(layer,(W-gw*scale)/2,(H-gh*scale)/2,gw*scale,gh*scale)
}
function fit(w,h,k=1){
 let s=Math.min(W/w,H/h)*k;c.translate(W/2,H/2);c.scale(s,s);c.translate(-w/2,-h/2)
}
function rect(x,y,w,h,a=1,outline=false){
 c.globalAlpha=cl(a);if(outline){c.lineWidth=.7;c.strokeRect(x,y,w,h)}else c.fillRect(x,y,w,h)
}
function label(s,x,y,size=10,a=.75,face='monospace'){
 c.globalAlpha=a;c.font=size+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
}
function curve(x,y,X,Y,u,a=.7,w=1){
 u=cl(u);if(!u)return
 let d=(X-x)/2,e=Y-y
 c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+d*u,y,x+d*u*(2-u),y+e*u*u,x+d*(3*u-3*u*u+2*u*u*u),y+e*smooth(u))
 c.lineWidth=w;c.globalAlpha=cl(a);c.stroke()
}
const ys=[[283,313,329,375,421],[105,140,153,170,236,249,262,275,288,301,366,419,431,457,495,521,534,547,560,573,586,609,622,660,682],[105,145,157,184,210,288,301,314,327,340,353,366,379,392,405,432,445,458,497,529,542,555,568,581,594,621,634,660,682],[197,210,223,235,299,327,340,366,419,432,445,503,521,539,557,576,594,621,647,660,682],[340,421,457]]
const cols=ys.map((arr,j)=>arr.map((y,i)=>({x:[69,204,404,604,734][j],y,a:rand()>.48?.91:.32+rand()*.36,start:j*1.17+rand()*.82+i/arr.length*.84})))
const edges=[]
function join(j,pairs){
 for(let [i,k] of pairs){let p=cols[j][i],q=cols[j+1][k];edges.push({p,q,a:.29+rand()*.54})}
}
join(0,[[0,6],[0,10],[1,0],[1,3],[1,7],[1,12],[4,12],[4,14],[4,23]])
join(1,[[0,2],[3,2],[3,4],[3,7],[4,3],[4,9],[5,5],[6,2],[6,14],[6,11],[9,14],[12,5],[12,7],[12,14],[12,18],[14,18],[19,26],[20,18],[22,14],[22,16],[22,24],[24,21],[19,28]])
join(2,[[0,3],[1,6],[2,3],[5,0],[7,3],[7,4],[7,6],[7,7],[7,9],[9,1],[10,9],[11,10],[12,17],[15,19],[18,4],[18,9],[18,13],[19,20],[22,10],[26,13],[26,17],[26,20],[28,13]])
join(3,[[1,0],[4,0],[5,2],[7,0],[8,1],[8,2],[9,2],[13,1],[17,1]])
function stacks(t){
 fit(860,750,1.24-.24*smooth(t/5))
 for(let x=32;x<850;x+=66){rect(x,32,.6,686,.086);for(let y=32;y<730;y+=66)rect(x-1,y-1,2,2,.25)}
 for(let y=32;y<730;y+=66)rect(32,y,792,.6,.09)
 for(let {p,q,a} of edges){
 let start=Math.max(p.start,q.start-.97),end=Math.max(start+.45,q.start)
 curve(p.x+66,p.y,q.x,q.y,(t-start)/(end-start),a,1.12)
 }
 cols.forEach((col,j)=>{
 let x=col[0].x
 if(j>0&&j<4){rect(x,32,21,21,.59,true);label('0'+j,x+10,42,9)}
 for(let n of col){
 let u=smooth((t-n.start)*4)
 if(!u)continue
 rect(x,n.y-4,66*u,8,n.a)
 rect(x,n.y-4,66*u,8,.69*Math.exp(-3*(t-n.start)))
 }
 })
 label('406274',57,101,9);label('1752',62,114,9);label('4940086',54,127,9)
 label('GT8259',812,497,9);label('DX / 07',812,515,9)
 rect(32,717,792,1,.42);rect(32,712,792*cl(t/8),3,.97)
}
const blocks=[]
for(let row=0;row<18;row++){
 let x=10
 while(x<548){let w=12+Math.floor(rand()*6)*10;if(x+w>572)break
 blocks.push({x,y:95+row*18.6,w,outline:rand()<.24,delay:x/178+rand()*1.55})
 x+=w+4+Math.floor(rand()**2*53)
 }
}
const paths=[[[85,113,32],[197,188,33]],[[160,299,43],[272,244,48]],[[160,299,43],[272,318,33]],[[460,132,18],[524,188,44]],[[423,151,17],[524,188,44]],[[423,336,13],[498,299,32]],[[423,336,13],[552,374,32]],[[65,188,52],[160,299,43]],[[104,393,91],[272,318,33]],[[272,244,48],[423,151,17]],[[272,318,33],[423,336,13]]]
const active=[...paths.flat(),[85,225,20],[47,336,14],[85,336,32],[85,393,12],[272,188,18],[295,188,48],[254,262,14],[460,336,14],[555,169,13]]
function scatter(t){
 fit(680,490)
 for(let b of blocks){
 if(active.some(([x,y,w])=>Math.abs(y-b.y)<10&&x<b.x+b.w+3&&x+w+3>b.x))continue
 let u=smooth((t-b.delay)*3)
 rect(b.x,b.y-6,b.w*u,12,u*(b.outline?.32:.14),b.outline)
 }
 for(let [i,[p,q]] of paths.entries()){
 let u=t-.4-i*.48
 curve(p[0]+p[2],p[1],q[0],q[1],u*1.5,.57-.39*smooth(u-1.2),1)
 }
 for(let [i,[x,y,w]] of active.entries()){
 let u=t-(i<22?Math.floor(i/2)*.48+i%2*.52:i*.17)
 rect(x,y-6,w*smooth(u*4),12,.95-.72*smooth(u-2.1))
 }
 for(let [x,y,w,h,a] of [[10,42,446,1,.36],[10,33,75,2,.98],[121,52,150,3,.84],[531,33,112,2,.9],[604,52,1,293,.29],[641,70,1,384,.34],[640,70+350*cl(t/8),3,33,.98],[10,444,446,1,.28],[10,452,224*cl(t/6),3,.9]])rect(x,y,w,h,a)
}
const lines=list(15,i=>list(31,j=>rand()>.205))
function signals(t){
 fit(876,445)
 for(let i=0;i<15;i++)for(let j=0;j<31;j++){
 let x=60+j*24.5,y=112+15.35*i,u=smooth((t-i*.085-j*.082)*6)
 let small=!lines[i][j]
 rect(x+(small?10:0),y,u*(small?3.4:24.2),3.6,.88)
 }
 for(let [i,j] of [[6,5],[10,21],[14,6],[3,16],[8,12]]){
 let u=cl((t-1.55-i*.046)/5.22),x=60+24.5*((j+Math.floor(u*18)+smooth(u*18%1))%31),y=113.7+i*15.35
 if(!u)continue
 rect(x,y-7,24,14,.99);c.fillStyle='black';rect(x+10,y-2,4,4);c.fillStyle='white'
 }
}
const topics=[
['Source control','Repositories|Storefront|Checkout API|Order worker','Pull requests|Review queue|Approvals|Merge rules','Automation|Build|Test|Release'],
['Infrastructure','AWS|ECS services|S3 buckets|CloudFront','Azure|App Service|Functions|Key Vault','Networking|Private subnets|Load balancers|DNS records'],
['Services','Storefront|Catalog|Product search|Shopping cart','Checkout|Pricing|Tax service|Payment API','Fulfillment|Inventory|Shipping|Returns'],
['Storage','PostgreSQL|Orders|Products|Customers','Redis|Sessions|Cart cache|Rate limits','Events|Order placed|Stock reserved|Item shipped'],
['Identity','Accounts|Customers|Operators|Partners','Authentication|Single sign-on|Tokens|Sessions','Permissions|Roles|Policies|Audit logs'],
['Operations','Monitoring|Traces|Metrics|Logs','Reliability|Availability|Error budget|Latency','Incidents|Alerts|Escalations|Runbooks'],
['Delivery','Builds|Artifacts|Containers|Packages','Deployments|Staging|Production|Rollback','Quality|Unit tests|API tests|Browser tests'],
['Ownership','Teams|Commerce|Platform|Data','Documentation|API contracts|Decisions|Playbooks','Costs|Compute|Storage|Bandwidth']]
function tree(t){
 fit(1460,1120,.99+.31*(1-smooth(t/4.8)))
 function pill(x,y,s,u,root=false){
 if(u<=0)return
 let w=s.length*(root?7.6:6.15)+22,h=root?29:21
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,9)
 c.globalAlpha=cl(u);c.fillStyle='black';c.fill();c.fillStyle='white';c.lineWidth=root?1.25:.84;c.globalAlpha=.55*cl(u);c.stroke()
 label(s,x,y+.5,root?14:11.5,cl(u)*.95,'Arial')
 }
 let pills=[]
 topics.forEach(([name,...branches],i)=>{
 let k=i%4,dir=i<4?-1:1,dy=k*260-390,x=730+dir*(k===0||k===3?92:204),y=560+dy*(k===0||k===3?.64:.75),st=.08+i*.162
 curve(730,560,x,y,(t-st)/.84,.55,.95)
 pills.push([x,y,name,(t-st-.66)*5])
 branches.forEach((data,j)=>{
 let [title,...leaves]=data.split('|'),xx=730+dir*(386-(k===0||k===3?44:0)),yy=560+dy+(j-1)*82,bt=st+.82+j*.38
 curve(x,y,xx,yy,(t-bt)/.93,.48,.9)
 pills.push([xx,yy,title,(t-bt-.8)*5])
 leaves.forEach((leaf,l)=>{
 let X=730+dir*(609+(j===1?19:0)),Y=yy+(l-1)*25,lt=bt+.88+l*.25+Math.abs(dy)/520
 curve(xx,yy,X,Y,(t-lt)/.81,.46,.85)
 pills.push([X,Y,leaf,(t-lt-.69)*6])
 })
 })
 })
 pills.forEach(p=>pill(...p));pill(730,560,'Commerce Platform',1,true)
}
const mono=(()=>{const ctx=c,TAU=Math.PI*2;
let width,height,seed=3
const random=()=> (seed=seed*16807%2147483647)/2147483647,range=(a,b)=>a+(b-a)*random(),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),out=x=>1-(1-x)**3
function line(x,y,X,Y,w,a,b=0){
 ctx.beginPath();ctx.moveTo(x,y)
 if(b)ctx.quadraticCurveTo((x+X)/2-(Y-y)*b,(y+Y)/2+(X-x)*b,X,Y)
 else ctx.lineTo(X,Y)
 ctx.lineWidth=w;ctx.globalAlpha=a;ctx.stroke()
}
function dot(x,y,r,a,hollow=false){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.globalAlpha=a
 if(hollow){ctx.lineWidth=.7;ctx.stroke()}else ctx.fill()
}
function text(s,x,y,size,a=1,align='left',weight=400,face='Arial'){
 ctx.font=weight+' '+size+'px '+face;ctx.globalAlpha=a;ctx.textAlign=align;ctx.fillText(s,x,y)
}
// Rectangles sampled by hand from the portrait reference, centered on its two junctions.
const closeup=[
[308,284,14],[316,338,12],[335,365,27],[348,405,21],[290,429,26],[228,381,14],[228,366,10],[273,330,7],[348,323,16],[386,320,5],[419,356,14],[457,339,11],[468,355,9],[517,353,6],[555,331,6],[597,365,23],[517,405,14],[515,425,21],[424,416,16],[392,414,7],[366,438,14],[375,477,14],[337,496,8],[432,482,14],[473,498,15],[502,461,12],[548,509,15],[532,523,9],[577,500,8],[591,406,7],[543,433,7],[455,546,10],[402,564,8],[360,558,9],[321,531,6],[270,532,10],[217,515,5],[209,500,6],[222,488,8],[185,480,4],[168,409,9],[117,397,6],[99,456,7],[74,470,5],[162,364,6],[47,314,5],[244,305,8],[294,402,9],[282,393,5],[474,417,7],[437,296,6],[479,289,12],[529,291,6],[566,292,7],[560,193,10],[442,250,4],[399,254,5],[380,247,6],[334,211,12],[301,223,7],[297,182,15],[247,155,27],[251,197,9],[257,250,12],[332,270,8],[184,270,10],[183,259,10],[131,214,14],[85,216,37],[162,157,14],[144,122,14],[202,88,9],[251,93,10],[296,54,8],[188,35,9],[307,120,9],[368,135,7],[403,154,9],[466,95,7],[535,92,5],[405,20,12],[544,7,5],[26,77,10],[3,27,5],
[313,599,13],[270,604,8],[241,620,10],[210,599,9],[196,590,7],[167,579,10],[135,549,5],[107,563,6],[71,559,6],[99,625,13],[128,628,10],[148,609,8],[171,650,6],[183,662,5],[220,650,7],[241,666,19],[228,681,9],[192,696,37],[162,701,23],[121,704,5],[86,691,7],[43,727,10],[24,651,6],[15,636,5],[86,654,5],[217,735,32],[255,697,6],[299,676,12],[280,645,10],[289,628,9],[327,641,10],[391,626,9],[447,623,16],[438,600,4],[484,670,6],[550,689,16],[471,714,6],[470,735,6],[386,706,7],[357,731,10],[334,788,11],[278,773,10],[249,765,6],[203,818,8],[140,773,5],[108,791,6],[61,812,6],[174,838,6],[98,912,6],[183,944,11],[242,864,15],[278,877,10],[357,849,7],[427,820,29],[511,826,9],[421,856,15],[487,864,7],[505,911,14],[606,927,7]]
const boxes=[],links=[]
function add(x,y,h,time,parent,w=26,bend=range(-.26,.26)){
 let n={x,y,h,time,w};boxes.push(n)
 if(parent)links.push({p:parent,n,bend})
 return n
}
function nearest(arr,x,y){let best,d=Infinity;for(let p of arr){let r=(p.x-x)**2+(p.y-y)**2;if(r<d){d=r;best=p}}return best}
for(let [x,y,h] of closeup.sort((a,b)=>Math.hypot(a[0]-310,a[1]-350)-Math.hypot(b[0]-310,b[1]-350))){
 x-=310;y-=470
 let p=nearest(boxes,x,y),time=.06+Math.hypot(x,y+120)*.0027+random()*.16
 let n=add(x,y,h,Math.max(time,p?p.time+.045:0),p)
 let near=boxes.filter(v=>v!==n&&v!==p&&Math.hypot(v.x-x,v.y-y)<152)
 if(near.length&&random()<.82)links.push({p:near[Math.floor(random()*near.length)],n,bend:range(-.27,.27)})
}
let main=boxes.slice(),hubs=[]
for(let [x,y,count] of [[-860,-680,100],[-570,-530,58],[-1030,-294,94],[-540,-250,74],[-910,176,95],[-502,352,52],[-386,648,84],[68,780,79],[410,635,75],[720,394,86],[1040,180,63],[762,-110,110],[462,-365,60],[1130,-164,53],[-688,-994,68]]){
 let parent=nearest(main,x,y),start=1.25+Math.hypot(x,y)*.002+range(-.4,.3),hub=add(x,y,23,start,parent,26,0),local=[hub];hubs.push(hub)
 for(let j=0;j<count;j++){
 let a=range(0,TAU),r=Math.sqrt(random()),xx=x+Math.cos(a)*r*range(170,322),yy=y+Math.sin(a)*r*range(105,209)
 if(j<18){xx=x+38*(j%3-1);yy=y+26*(Math.floor(j/3)-3)}
 let p=nearest(local,xx,yy)
 if(Math.hypot(p.x-xx,p.y-yy)<21)continue
 let n=add(xx,yy,random()<.17?range(18,38):range(5,14),Math.max(p.time+.045,start+r*.89+random()*.6),random()<.18?hub:p,range(14,30),range(-.06,.06))
 local.push(n)
 if(random()<.24)links.push({p:main[Math.floor(random()*main.length)],n,bend:0})
 }
}
function network(t){
 let z=ease(clamp((t-1.55)/4.45)),k=Math.min(width/(640+z*2290),height/(970+z*1430))
 // Fill the opening frame, then pull back to show the complete network.
 k+=(Math.min(width/660,height/640)-k)*(1-z)
 ctx.translate(width/2,height/2);ctx.scale(k,k);ctx.translate(0,65)
 for(let {p,n,bend:b} of links){
 let u=out(clamp((t-n.time)/.42));if(!u)continue
 let x=n.x-p.x,y=n.y-p.y
 line(p.x,p.y,p.x+x*u-2*y*b*u*(1-u),p.y+y*u+2*x*b*u*(1-u),Math.max(.95,.51/k),.36,b*u)
 }
 for(let n of boxes){
 let u=out(clamp((t-n.time-.11)/.23));if(!u)continue
 ctx.globalAlpha=.9;ctx.fillRect(n.x-n.w*u/2,n.y-n.h*u/2,n.w*u,n.h*u)
 }
}
const ticks=Array.from({length:360},(_,i)=>({length:random()<.59?0:range(12,149),r:range(59,202),branch:random(),size:range(.7,2.4),delay:random()*.65}))
const words='auth.session orders.stream checkout.worker inventory.sync gateway.router payments.capture catalog.index dispatch.queue storage.replica users.profile billing.events search.documents'.split(' ')
function radial(t){
 let wide=width/height>1.04,k=Math.min(width/(wide?1090:428),height/(wide?1030:800))
 ctx.translate(width*(wide?.5:1.11),height*(wide?.5:.59))
 ctx.scale(k,k)
 let sweep=clamp(t/5.55)*TAU
 for(let r of [65,68,306,323]){
 ctx.beginPath();ctx.arc(0,0,r,1.55,1.55+sweep);ctx.globalAlpha=.31;ctx.lineWidth=.48;ctx.stroke()
 }
 for(let i=0;i<360;i++){
 let n=ticks[i],a=TAU*i/360,u=clamp((t-a*.87-n.delay*.32)/.44)
 if(!u)continue
 ctx.save();ctx.rotate(a+1.55)
 line(309,0,i%5?311:315,0,.65,.66*u)
 if(i%2===0){
 ctx.save();ctx.translate(319,0);ctx.rotate(-Math.PI/2)
 text(String(i%30+1).padStart(2,'0'),0,0,3.9,.84*u,'center',400,'monospace')
 text(String(100+i),0,5,3.5,.53*u,'center',400,'monospace');ctx.restore()
 }
 if(i%30===15){
 ctx.save();ctx.translate(286,0);ctx.rotate(-Math.PI/2)
 text(['AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER','JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY'][Math.floor(i/30)],0,0,7,.96*u,'center',600);ctx.restore()
 }
 let v=out(clamp((t-a*.87-n.delay)/.65))
 if(n.length&&v){
 let end=337+n.length*v
 line(337,0,end,0,.35,.48)
 if(n.length>108)dot(end,0,2,.57,true)
 let str=words[i%12]+' / '+words[(i+5)%12]+'   '+(10000+71*i)
 let left=Math.cos(a+1.55)<0
 ctx.save();ctx.translate(338,0);if(left)ctx.rotate(Math.PI)
 text(str.slice(0,Math.floor(n.length*v/2.5)),0,-.9,3.65,.81,left?'right':'left',400,'monospace');ctx.restore()
 }
 if(n.branch>.57&&v){
 let r=68+(n.r-49)*v
 line(68,0,r,0,.52,.54);dot(68,0,1,.79);dot(r,0,n.size,.9,n.branch>.9)
 if(n.branch>.74){let mid=68+(r-68)*.54;dot(mid,0,1.65,.96);line(mid,0,r-5,-4,.55,.62);dot(r-5,-4,1.1,.94)}
 }
 ctx.restore()
 }
}
const routes=[]
function branch(x,y,s,parent,delay){
 let n={x,y,s,parent,delay,end:x+s.length*4.6+7};routes.push(n);return n
}
function fan(p,x,y,names,start,step=19){
 names.split('|').forEach((s,i)=>branch(x,y+step*i,s,p,start+i*.082))
}
let root={end:140,y:526},home=branch(291,163,'GitHub',root,.05),docs=branch(291,333,'Actions',root,.25),pets=branch(300,462,'AWS',root,.43),chat=branch(316,643,'Azure',root,.64),user=branch(340,813,'Services',root,.81)
branch(204,722,'Logs',root,1.08)
fan(home,443,64,'Storefront|Notifications|Accounts|Identity|Catalog|Orders|Cart|Checkout|Payments|Inventory|Search',.85,19.5)
fan(docs,394,304,'Build|Unit tests|Release|Deploy',1.25)
let create=branch(423,423,'Compute',pets,1.49),edit=branch(429,488,'Data',pets,1.78)
let pet=branch(553,353,'ECS',create,2.28),health=branch(553,373,'EC2',create,2.48),proc=branch(553,392,'Lambda',create,2.69)
fan(pet,692,144,'Gateway|Orders|Checkout|Search|Catalog|Accounts|Workers|Webhooks',3.26,19.5)
fan(health,724,353,'Bastion|Runner|Proxy',3.74,19.5)
fan(proc,724,426,'Events',4.04)
fan(edit,661,468,'Aurora|Redis|DynamoDB|S3|Snapshots|Backups|Analytics|Event log',2.58,19.5)
let search=branch(400,620,'Search',chat,1.86),newchat=branch(400,642,'Queues',chat,2.05),users=branch(400,663,'Functions',chat,2.21)
fan(search,519,596,'Products|Accounts',2.64)
fan(users,521,666,'Invoice|Sync|Import|Archive',3.01,20)
let profile=branch(458,796,'APIs',user,2.32)
branch(458,814,'Events',user,2.57);branch(458,833,'Jobs',user,2.68)
fan(profile,634,742,'Customer|Orders|Inventory|Payment|Fulfillment|Notifications|Recommendations',3.22,19.5)
function tree(t){
 let k=Math.min(width/821,height/905)
 ctx.translate(width/2-410*k,height/2-460*k);ctx.scale(k,k)
 ctx.globalAlpha=clamp(t*7);ctx.lineWidth=.95;ctx.beginPath();ctx.roundRect(56,510,84,31,9);ctx.stroke()
 text('Syntroper',98,526,11,clamp(t*7),'center',600)
 for(let n of routes){
 let u=clamp((t-n.delay)/.76);if(!u)continue
 let a=n.parent.end,b=n.parent.y,c=n.x-6,d=n.y,m=(a+c)*.5
 let X=a+3*(m-a)*u*(1-u)+(c-a)*u**3,Y=b+(d-b)*ease(u)
 ctx.beginPath();ctx.moveTo(a,b);ctx.bezierCurveTo(a+(m-a)*u,b,a+(m-a)*(2*u-u*u),b+(d-b)*u*u,X,Y)
 ctx.lineWidth=.68;ctx.globalAlpha=.78;ctx.stroke()
 text(n.s,n.x,n.y,8.25,clamp((u-.77)*4.35))
 }
}

return [network,radial,tree].map((fn,i)=>t=>{width=W;height=H;ctx.textBaseline="middle";fn(t+(i===0?.19:0))})})();
const views=[galaxy,t=>galaxy(t,true),...mono,stacks,scatter,signals,tree],dur=[18,18,8,8,6.5,8,8,8,8],names=['Galaxy · Dots','Galaxy · Blocks','Node network','Radial galaxy','Branching map','Flow graph','Block field','Signals','System map']

let current=-1,t=0,last=0,raf=0,hold=0,lastView=-1
function resize(){let r=Math.min(devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*r),h=Math.round(canvas.clientHeight*r);if(w&&h&&(w!==W||h!==H)){W=canvas.width=w;H=canvas.height=h}}
function draw(){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle=c.strokeStyle='#fff';views[current](t)}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
/* FB160: view 0 (Galaxy·Dots) forms once (16s) and then keeps turning slowly for ever - its rotation is t*.034 rad/s,
   so t just keeps running. Other views still play once, hold 2.5s, replay. */
function frame(now){raf=requestAnimationFrame(frame);if(current<0||!W)return;if(now-last<(current<2?32:15))return;let dt=Math.min(.12,(now-last)/1000);last=now
 if(current===0){if(!still)t+=dt}
 else if(t>=dur[current]-.05){hold+=dt;if(hold>2.5){hold=0;t=0}}else t=Math.min(dur[current]-.05,t+dt)
 draw()}
new ResizeObserver(()=>{resize();if(current>=0&&W)draw()}).observe(canvas)
return {names,dur,
 /* play(i): same view as last time = carry on from where it was (no re-forming when you come back from the scan) */
 play(i){resize();if(i!==current){if(i!==lastView){t=still?dur[i]-.05:0;hold=0}current=i;lastView=i;last=performance.now()}if(!raf)raf=requestAnimationFrame(frame)},
 pause(){cancelAnimationFrame(raf);raf=0;current=-1},
 stop(){cancelAnimationFrame(raf);raf=0;current=-1;lastView=-1}}
}
