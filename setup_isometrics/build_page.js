const out=require('./gen.js');const fs=require('fs');
const T=[['code','Map your code','Connect GitHub, pick repositories and run the first scan.'],['cloud','Add cloud sources','Bring in AWS accounts so Codona can see what runs where, and what it costs.'],['team','Bring your team in','Invite people, set roles and build the team structure.']];
const html=`<!doctype html><html><head><meta charset="utf-8"><title>Codona V2 · Setup isometrics</title><style>
body{margin:0;background:#000;color:#fff;font-family:Inter,system-ui,Arial,sans-serif;padding:40px}
h1{font-size:15px;font-weight:500;margin:0 0 4px}p.sub{margin:0 0 28px;color:#8c8c8c;font-size:13px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:24px}
.tile{border:1px solid #262626;border-radius:16px;overflow:hidden}.tile svg{display:block;width:100%;height:auto}
.cap{padding:16px 20px 20px;border-top:1px solid #262626}.cap b{display:block;font-size:15px;font-weight:600;margin-bottom:4px}.cap span{font-size:13px;color:#8c8c8c}
</style></head><body><h1>Setup graphics · flat isometric</h1><p class="sub">Black fill, one white 1.5px stroke, no gradients or shading. Background dots fade out from the centre.</p><div class="grid">${T.map(([k,t,d])=>`<div class="tile">${out[k].s}<div class="cap"><b>${t}</b><span>${d}</span></div></div>`).join('')}</div></body></html>`;
fs.writeFileSync('/sessions/relaxed-eloquent-cerf34a84c/mnt/syntroper-prototype/Codona_V2_Setup_Isometrics.html',html);console.log('ok')
