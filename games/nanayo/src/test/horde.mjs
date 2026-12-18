import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(600);
for(const cfg of [{st:1,outer:1,spk:1,ammo:150},{st:1,outer:0,spk:0,ammo:150},{st:0,outer:1,spk:1,ammo:60}]){
const r=await p.evaluate((cfg)=>{const g=__ny,TS=g.TS,IN=g.IN;g.newRun(false);const H=[31,31];g.weps.pistol=1;g.weps.shotgun=1;g.weps.rifle=1;g.inv.ammo=cfg.ammo;g.inv.wood=300;g.inv.stone=300;g.inv.iron=40;g.inv.food=5;g.inv.band=4;
 g.P.x=H[0]*TS+16;g.P.y=H[1]*TS+16;const ring=[];for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const c=Math.max(Math.abs(x),Math.abs(y));ring.push([H[0]+x,H[1]+y,c])}
 const put=(x,y,b)=>{const i=g.idx(x,y);if(!g.blk[i]){g.blk[i]=b;g.bhp[i]=b===4?200:b===5?480:90}};
 for(const [x,y,c] of ring){if(c===2)put(x,y,cfg.st?5:4);if(c===3&&cfg.outer)put(x,y,4);if(c===4&&cfg.spk)put(x,y,6)}
 g.T=6*120+70;let t=0;g.bot=()=>{const P=g.P;IN.mx=(H[0]*TS+16-P.x)/40;IN.my=(H[1]*TS+16-P.y)/40;if(P.hp<50)g.useItem('band');if(P.food<40)g.useItem('food');
  for(const [x,y,c] of ring){if(c!==2&&c!==3)continue;const i=g.idx(x,y),bb=g.blk[i];if(c===2&&!bb){g.bsel=g.inv.stone>=4?5:4;g.buildAt(x,y)}else if(bb===4&&g.bhp[i]<100||bb===5&&g.bhp[i]<240)g.buildAt(x,y)}
  if(g.inv.iron>=2&&g.inv.ammo<30)g.craftAmmo()};
 while(g.state==='play'&&t<80){g.step(1/60);t+=1/60}return{why:g.endWhy||'alive',T:Math.round(g.T),hp:Math.round(g.P.hp),kills:g.kills,ammo:g.inv.ammo,wood:g.inv.wood,stone:g.inv.stone,Z:g.Z.length}},cfg);
console.log(JSON.stringify(cfg),JSON.stringify(r))}
console.log(errs);await b.close();
