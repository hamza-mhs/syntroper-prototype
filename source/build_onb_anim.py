"""FB159: rebuilds onb_galaxies_v2.js from ref_Syntroper-Galaxies-V2.html (Hamza's Galaxies V2 file)."""
import pathlib
g=(pathlib.Path(__file__).parent/"ref_Syntroper-Galaxies-V2.html").read_text(encoding="utf-8")
sc=g[g.find('<script>')+8:g.rfind('</script>')].lstrip()
core=sc[:sc.find('const rates=')]
first="const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false}),pi=Math.PI,T=2*pi"
assert core.startswith(first)
assert 'const views=' in core
core=core.replace(first,"const c=canvas.getContext('2d',{alpha:false}),pi=Math.PI,T=2*pi",1)
mod="""/* FB159 · Galaxies V2 animations (Hamza's "Syntroper — Mapping studies", 15 Dec 2026), drawing code unchanged, wrapped as a module.
   ONB_ANIM(canvas) -> {names, dur, play(i), stop()}. Views: 0 Galaxy·Dots 1 Galaxy·Blocks 2 Node network 3 Radial galaxy 4 Branching map
   5 Flow graph 6 Block field 7 Signals 8 System map. White on black (canvas = gray/975). Rebuild with build_onboarding.py. */
window.ONB_ANIM=function(canvas){
"""+core+"""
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
"""
(pathlib.Path(__file__).parent/'onb_galaxies_v2.js').write_text(mod,encoding='utf-8')
print('onb_galaxies_v2.js', len(mod))
