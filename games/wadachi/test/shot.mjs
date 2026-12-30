import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const W=+(process.env.W||1280),H=+(process.env.H||720),tag=process.env.TAG||'a';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H},hasTouch:!!process.env.TOUCH,isMobile:!!process.env.TOUCH});await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,900))});
if(process.env.OPT)await p.addInitScript(o=>{localStorage.setItem('wadachi_v1',JSON.stringify({v:1,co:'轍運送',opt:JSON.parse(o)}))},process.env.OPT);
const t0=Date.now();await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'index.html'),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__wd&&__wd.G.ready,null,{timeout:120000}).catch(()=>{});console.log('load',Date.now()-t0);await p.waitForTimeout(+(process.env.T0||4000));
if(process.env.TITLE)await p.screenshot({path:`shots/${tag}_title.png`});
const list=JSON.parse(process.env.LIST||'[]');for(const [n,code,wait] of list){try{const r=await p.evaluate(code);if(r!==undefined&&r!==null)console.log(n,JSON.stringify(r));}catch(e){console.log(n,'ERR',e.message.slice(0,400))}await p.waitForTimeout(wait||3000);await p.screenshot({path:`shots/${tag}_${n}.png`});}
console.log(JSON.stringify(await p.evaluate(()=>({st:__wd.G.state,fps:__wd.G.fps.toFixed(1),calls:__wd.R&&__wd.R.info.render.calls,tris:__wd.R&&__wd.R.info.render.triangles}))));console.log([...new Set(errs)].slice(0,10).join('\n'));process.exit(0);
