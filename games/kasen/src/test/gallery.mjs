// node test/gallery.mjs WxH mobile outdir [maps...]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [vp,mob,out,...maps]=process.argv.slice(2);const [w,h]=vp.split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext(mob==='1'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/kasen/index.html');await p.waitForTimeout(1200);
const ML=maps.length?maps:['harbor','alley','lab','station','quarry','market','plant'];
const EN={harbor:['rifle','rush','sniper','gren','shield'],alley:['rifle','sniper','drone','rush','elite'],lab:['heavy','rush','gren','sniper','drone'],station:['boss','shield','rifle','gren','rush'],quarry:['boss2','elite','sniper','rush','gren'],market:['elite','rifle','rush','drone','rifle'],plant:['boss3','heavy','elite','shield','drone']};
for(const m of ML){
  await p.evaluate(([m,en])=>{SEEN.tut=1;beginPlay({map:m,mode:m==='lab'||m==='market'?'dom':'tdm',goal:99,time:180,en,k:3,pick:'hayate',allies:['kiri','iwaki','senri','temma'],title:'試験'});__ks.BOT.on=true},[m,EN[m]]);
  // 交戦するまで待つ（最大25秒）
  for(let i=0;i<25;i++){await p.waitForTimeout(1000);const c=await p.evaluate(()=>G.units.some(u=>u.team===1&&u.seen>.5&&u.alive&&Math.hypot(u.x-G.player.x,u.z-G.player.z)<14)&&G.player.alive);if(c&&i>4)break}
  await p.screenshot({path:`${out}/${m}_fight.png`});
  await p.evaluate(()=>{G.over=true;MODE='menu'});
}
console.log(vp,errs.join('\n'));await b.close();
