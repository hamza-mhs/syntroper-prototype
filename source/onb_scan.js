/* FB159 · the scan radial from Syntroper Onboarding V4 (progress-driven). scanGalaxy(percent) draws into #scanGalaxy; percent may be fractional.
   FB160 · 15 Dec 2026: no zoom (fixed scale), ticks/branches fade in over a longer eased window so nodes arrive smoothly, redrawn every frame. */
const scanGalaxy=(()=>{
const TAU=Math.PI*2
let ctx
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
const ticks=Array.from({length:360},(_,i)=>({length:random()<.59?0:range(12,149),r:range(59,202),branch:random(),size:range(.7,2.4),delay:random()*.65}))
const words='auth.session orders.stream checkout.worker inventory.sync gateway.router payments.capture catalog.index dispatch.queue storage.replica users.profile billing.events search.documents'.split(' ')
function radial(t){
 let wide=true,k=Math.min(width/(wide?1090:428),height/(wide?1030:800))
 ctx.translate(width*(wide?.5:1.11),height*(wide?.5:.59))
 ctx.scale(k,k)
 let sweep=clamp(t/6.8)*TAU
 for(let r of [65,68,306,323]){
 ctx.beginPath();ctx.arc(0,0,r,1.55,1.55+sweep);ctx.globalAlpha=.31;ctx.lineWidth=.48;ctx.stroke()
 }
 for(let i=0;i<360;i++){
 let n=ticks[i],a=TAU*i/360,u=ease(clamp((t-a*.87-n.delay*.32)/.9))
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
 let v=out(clamp((t-a*.87-n.delay)/1.2))
 if(n.length&&v){
 let end=337+n.length*v
 line(337,0,end,0,.35,.48*Math.min(1,v*2))
 if(n.length>108)dot(end,0,2,.57,true)
 let str=words[i%12]+' / '+words[(i+5)%12]+'   '+(10000+71*i)
 let left=Math.cos(a+1.55)<0
 ctx.save();ctx.translate(338,0);if(left)ctx.rotate(Math.PI)
 text(str.slice(0,Math.floor(n.length*v/2.5)),0,-.9,3.65,.81,left?'right':'left',400,'monospace');ctx.restore()
 }
 if(n.branch>.57&&v){
 let r=68+(n.r-49)*v
 let q=Math.min(1,v*1.6);line(68,0,r,0,.52,.54*q);dot(68,0,1,.79*q);dot(r,0,n.size*(.4+.6*q),.9*q,n.branch>.9)
 if(n.branch>.74){let mid=68+(r-68)*.54;dot(mid,0,1.65,.96*q);line(mid,0,r-5,-4,.55,.62*q);dot(r-5,-4,1.1,.94*q)}
 }
 ctx.restore()
 }
}

return function(percent){
 let el=document.getElementById('scanGalaxy')
 if(!el||!el.clientWidth)return
 let size=Math.round(el.clientWidth*Math.min(2.5,devicePixelRatio||1.5))
 if(el.width!==size)el.width=el.height=size
 width=height=size;ctx=el.getContext('2d')
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,size,size)
 ctx.fillStyle=ctx.strokeStyle='white';ctx.textBaseline='middle'
 radial(7.4*percent/100)
}
})()
