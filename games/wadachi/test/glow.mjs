// 設定画面の光り方: いつも1つだけ・正しい項目・画面の中。運転に渡る操作とも一致するか
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0,n=0;
await Promise.all([['標準・未割当','standard',false],['標準・割当済','standard',true],['独自・割当済','',true]].map(async([name,map,axes])=>{
const p=await b.newPage({viewport:{width:1000+(axes?280:0),height:560}});await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());p.on('pageerror',e=>{bad++;console.log(e.message)});
const btn={horn:0,map:3,pause:8,up:4,range:11};
await p.addInitScript(([map,axes,btn])=>{const g=window.GP={id:'W',index:0,connected:true,mapping:map,axes:[.06,0,0,0,0,0,0,0,0,3.28],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[{...g,axes:g.axes.map((v,i)=>i===0?v+(Math.random()-.5)*.05:v),buttons:g.buttons.map(b=>({...b}))}];const o={};for(const k in btn)o[k]={id:'W',n:0,i:btn[k],kind:'b'};o.lookL={id:'W',n:0,i:9,kind:'h',v:.71};localStorage.setItem('wadachi_input',JSON.stringify({deg:180,axes:axes?{steer:{id:'W',n:0,i:0,kind:'a',left:-1,mid:0,right:1}}:{},btn:o}));localStorage.setItem('wadachi_v1',JSON.stringify({v:1,co:'x',opt:{q:0}}));},[map,axes,btn]);
await p.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>__wd.G.ready);await p.click('[data-a=wheel]');await p.waitForTimeout(300);
const look=()=>p.evaluate(()=>({lit:[...document.querySelectorAll('.bl .lit')].map(e=>{const r=e.getBoundingClientRect(),t=document.querySelector('#wnow').getBoundingClientRect().bottom;return e.querySelector('button').id.slice(2)+(r.top>=t&&r.bottom<=innerHeight?'':'[画面外]')}).join('+'),now:document.querySelector('#wnow').innerText.replace(/\s+/g,' ')}));
const ck=(t,got,want)=>{n++;if(got!==want){bad++;console.log('NG',name,t,'got',got,'want',want);}};
const tap=async(i,ms=90)=>{await p.evaluate(i=>{GP.buttons[i]={pressed:true,value:1}},i);await p.waitForTimeout(ms);const act=await p.evaluate(()=>Object.keys(__wd.IN.held).join('+'));await p.evaluate(i=>{GP.buttons[i]={pressed:false,value:0}},i);await p.waitForTimeout(250);return act;};
for(const [k,i] of [['horn',0],['range',11],['up',4],['pause',8],['map',3],['range',11],['horn',0]]){const act=await tap(i);const r=await look();ck('ボタン'+(i+1),r.lit,k);ck('運転側'+(i+1),act,k);}
if(map===''){await tap(6);const r=await look();ck('未設定',r.lit,'');console.log(r.now);}
await p.evaluate(()=>{GP.axes[9]=.71});await p.waitForTimeout(200);await p.evaluate(()=>{GP.axes[9]=3.28});await p.waitForTimeout(100);ck('十字',(await look()).lit,'lookL');
await p.evaluate(()=>{for(const i of [0,4])GP.buttons[i]={pressed:true,value:1}});await p.waitForTimeout(200);let r=await look();ck('同時',r.lit.includes('+'),false);console.log(name,r.now);if(axes)await p.screenshot({path:'shots/g_lit.png'});await p.evaluate(()=>{for(const i of [0,4])GP.buttons[i]={pressed:false,value:0}});await p.waitForTimeout(150);
await p.keyboard.press('l');await p.waitForTimeout(150);r=await look();ck('キーL',r.lit,'light');
// 割り当て: ホーンのボタンを「視点」へ移す。待つだけなら消えない
await p.click('#b_cam');await p.waitForTimeout(150);await tap(0,150);r=await look();ck('移す',r.lit,'cam');console.log(name,r.now);ck('ホーンは空',await p.evaluate(()=>!!__wd.IN.cfg.btn.horn),false);await tap(0);ck('移した後',(await look()).lit,'cam');
await p.click('#b_cam');await p.waitForTimeout(100);await p.click('#b_cam');ck('消す',await p.evaluate(()=>!!__wd.IN.cfg.btn.cam),false);}));
console.log(`${n-bad}/${n} OK`);process.exit(bad?1:0);
