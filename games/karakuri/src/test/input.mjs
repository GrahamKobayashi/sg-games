import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900},hasTouch:true,isMobile:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(800);
await p.evaluate(()=>localStorage.setItem('karakuri_v1','{"seen":1}'));await p.tap('#new');await p.waitForTimeout(300);
const cdp=await p.context().newCDPSession(p);const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
// find iron tile screen pos
const pos=await p.evaluate(()=>{const k=__kr;for(let i=0;i<k.MW*k.MH;i++)if(k.ore[i]==='iore'){const x=i%k.MW,y=i/k.MW|0;return{x,y}}});
const scr=await p.evaluate(({x,y})=>{const c=document.getElementById('c');return null},pos);
await p.tap('.tb[data-t="drill"]');
const sp=await p.evaluate(({x,y})=>{// replicate wx
 return {sx:(x*40+20-__camX())*1,sy:0}},pos).catch(()=>null);
// use page-side transform via elementFromPoint isn't possible; expose by evaluating ZM/cam via a tile scan
const tap=async(sx,sy)=>{await T('touchStart',[{x:sx,y:sy,id:1}]);await p.waitForTimeout(40);await T('touchEnd',[]);await p.waitForTimeout(60)};
// scan screen to find iron tile by checking a test tap result is too slow; instead compute from known defaults
const z=0.68,W=430,H=900;const camX=(20+1.5)*40,camY=(20+1.5)*40+60;const toS=(tx,ty)=>[(tx*40+20-camX)*z+W/2,(ty*40+20-camY)*z+H/2];
let [sx,sy]=toS(pos.x,pos.y);await tap(sx,sy);
const n1=await p.evaluate(()=>__kr.ents.length);
await p.tap('.tb[data-t="belt"]');
const [ax,ay]=toS(pos.x-2>=0?pos.x:pos.x,pos.y+6);await T('touchStart',[{x:ax,y:ay,id:1}]);for(let i=1;i<=8;i++){await T('touchMove',[{x:ax+i*27*z*40/27/2,y:ay,id:1}]);await p.waitForTimeout(20)}await T('touchEnd',[]);
const n2=await p.evaluate(()=>__kr.ents.filter(e=>e.t==='belt').map(e=>e.d).join(''));
console.log('drill placed',n1,'belts',n2,errs);await b.close();
