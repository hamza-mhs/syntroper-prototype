/* GX_DOTS · Codona V2 infinite dot grid (FB164 "B · Calm"), standalone so any galaxy page can use it.
   Dark V2 values: rgba(255,255,255,.12), 1px dot, 32px gap. As you zoom the gap grows from G to 2G; in the
   second half of each doubling new dots fade in only in the empty spaces, and at 2G the grid is exactly G again.
   The pattern depends only on frac(log2 zoom), so zooming loops forever with no visible reset.
   Usage: GX_DOTS(() => ({x, y, k}))  — x,y = screen position of the world origin, k = screen px per world unit. */
(function(){
  if(window.GX_DOTS) return;
  var G=32, R=1, C='255,255,255', A=.12;
  var ss=function(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  var md=function(v,s){return ((v%s)+s)%s};
  window.GX_DOTS=function(getCam,host){
    host=host||document.body; var key='';
    function dot(a){return 'radial-gradient(circle at '+R+'px '+R+'px,rgba('+C+','+(A*a).toFixed(4)+') '+R+'px,transparent '+(R+.6).toFixed(2)+'px)'}
    function frame(){
      var c=null; try{c=getCam()}catch(e){}
      if(c&&c.k>0&&isFinite(c.x)){
        var l=Math.log2(c.k), f=l-Math.floor(l), s=G*Math.pow(2,f), t=ss(.45,1,f), h=s/2;
        var L=[[1,0,0]]; if(t>.01) L.push([t,h,0],[t,0,h],[t,h,h]);
        var img=L.map(function(q){return dot(q[0])}).join(','),
            size=L.map(function(){return s.toFixed(3)+'px '+s.toFixed(3)+'px'}).join(','),
            pos=L.map(function(q){return md(c.x+q[1]-R,s).toFixed(2)+'px '+md(c.y+q[2]-R,s).toFixed(2)+'px'}).join(',');
        var k=img+size+pos;
        if(k!==key){key=k;
          host.style.setProperty('background-image',img,'important');
          host.style.setProperty('background-size',size,'important');
          host.style.setProperty('background-position',pos,'important');
          host.style.setProperty('background-repeat','repeat','important');
          host.style.setProperty('background-attachment','fixed','important');}
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
