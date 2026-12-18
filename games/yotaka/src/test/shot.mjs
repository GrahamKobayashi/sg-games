import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,tag,touch] of [[430,900,'p',true],[1280,760,'l',false]]){
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/../../index.html');await p.waitForTimeout(900);
await p.screenshot({path:`/tmp/yt_${tag}_title.png`});
await p.evaluate(()=>localStorage.setItem('yotaka_v1','{"seen":1}'));await p.click('#camp');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/yt_${tag}_brief.png`});
await p.click('#bGo');await p.waitForTimeout(200);
await p.evaluate(()=>{const g=__yt;g.startMission(3);let cd=0,tg=null;g.bot=()=>{g.fireHeld=false;cd-=1/60;if(cd<=0){cd=.4;const L=g.leader();let best=null,bs=0;for(const z of g.zs){const d=Math.hypot(z.x-L.x,z.y-L.y);if(d<220&&d>60&&300/d>bs){bs=300/d;best=z}}tg=best;g.setW(Math.random()<.5?0:1)}if(tg){g.cam.x=tg.x;g.cam.y=tg.y;g.aim={x:tg.x,y:tg.y};g.fireHeld=true}};for(let i=0;i<60*40;i++)g.tick(1/60);g.bot=null;const L=g.leader();g.cam.x=L.x+40;g.cam.y=L.y+30;g.aim={x:L.x+20,y:L.y+10};g.setW(2);g.tick(1/60)});
await p.waitForTimeout(150);await p.screenshot({path:`/tmp/yt_${tag}_play.png`});
console.log(tag,errs);await p.close()}
await b.close();
