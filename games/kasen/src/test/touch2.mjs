import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [w,h]=(process.argv[2]||'390x844').split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{beginPlay({map:'quarry',mode:'tdm',goal:99,time:180,en:['rifle'],k:0,pick:'hayate',allies:[],title:'t'});G.units.filter(u=>u.team===1).forEach(u=>{u.hp=0;u.alive=false;u.rsp=999})});
await p.waitForTimeout(500);
const cdp=await ctx.newCDPSession(p);const tp=(id,x,y)=>({x,y,id});
const s0=await p.evaluate('[G.player.x,G.player.z]');
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(1,80,h-200)]});
for(let i=0;i<8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(1,80,h-200-i*8)]});await p.waitForTimeout(50)}
await p.waitForTimeout(900);const s1=await p.evaluate('[G.player.x,G.player.z]');
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
console.log('stick up: dx',(s1[0]-s0[0]).toFixed(2),'dz',(s1[1]-s0[1]).toFixed(2),'rot',await p.evaluate('CAM.rot'),errs.join(' '));await b.close();
