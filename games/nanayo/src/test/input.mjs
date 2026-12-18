import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:430,height:900},hasTouch:true,isMobile:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(800);
await p.evaluate(()=>localStorage.setItem('nanayo_v1','{"seen":1}'));await p.tap('#free');await p.waitForTimeout(1500);
const cdp=await p.context().newCDPSession(p);const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
const x0=await p.evaluate(()=>__ny.P.x);await T('touchStart',[{x:100,y:500,id:1}]);for(let i=1;i<6;i++){await T('touchMove',[{x:100+i*10,y:500,id:1}]);await p.waitForTimeout(30)}await p.waitForTimeout(500);await T('touchEnd',[]);const x1=await p.evaluate(()=>__ny.P.x);
// build button
const bb=await p.evaluate(()=>{const s=Math.max(.8,Math.min(1.25,430/420));return[430-16-56*s-112*s,900-20-50*s+10*s]});
await T('touchStart',[{x:bb[0],y:bb[1],id:2}]);await T('touchEnd',[]);await p.waitForTimeout(200);
const pal=await p.evaluate(()=>document.getElementById('pal').className);
const [px,py]=await p.evaluate(()=>[215+40*0,450]);// player center approx
await T('touchStart',[{x:215,y:450-45,id:3}]);await T('touchEnd',[]);await p.waitForTimeout(200);
console.log('moved',x0|0,x1|0,'pal',pal,'built',await p.evaluate(()=>__ny.built),errs);await b.close();
