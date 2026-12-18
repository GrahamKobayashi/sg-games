// ============ 画面 ============
let TOUCH=matchMedia('(pointer:coarse)').matches;
function placeButtons(){for(const id of['fire','w1','w2','w3','pal'])$(id).classList.toggle('on',TOUCH&&state==='play');for(let i=0;i<3;i++)$('w'+(i+1)).classList.toggle('sel',wsel===i)}
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);placeButtons()}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('yotaka_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('yotaka_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.best)a.push(`最高 作戦${r.best}まで成功`);if(r.done)a.push(`全作戦完了 ${r.done}回`);if(r.civ)a.push(`救った人 累計${r.civ}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の作戦: ${d}`);return a.join('　')}
function brief(i){const m=daily?{...MISSIONS[4],n:'今日の作戦'}:MISSIONS[i];$('bT').textContent=daily?'今日の作戦':`作戦${i+1}　${m.n}`;
  const lines=[`目標: 地上班を護衛し、生存者を${m.obj}か所で救出、回収地点まで送り届ける。`,`予想される敵: 屍 約${m.pop}体`+(m.run?'、走る屍':'')+(m.brute?'、大型の屍':'')+(m.horde?`。約${m.horde}秒ごとに群れ`:''),'注意: 爆風は味方も巻き込む。照準が赤い時は撃つな。'];
  if(i===0&&!daily)lines.push('ヒント: 25mmは撃ち続けると過熱する。指を離して冷ませ。');if(i===1&&!daily)lines.push('ヒント: 群れには105mm。着弾まで一秒半、先を狙え。');
  $('bTx').innerHTML=lines.map(s=>`<div>${s}</div>`).join('');show('sBrief');setTimeout(()=>$('bGo').focus(),40)}
$('bGo').onclick=()=>{initAudio();engine(true);show(null);startMission(mi);genMap();placeButtons()};
onWin=({civ,sol,bonus})=>{setTimeout(()=>{if(daily){finishDaily(true,civ);return}if(mi>=MISSIONS.length-1){campaignDone();return}
  show('sShop');$('shT').textContent=`作戦${mi+1} 成功`;$('shS').textContent=`救出 ${civ}人、班員 ${sol}/4 帰還。報酬 ¥${bonus}。`;shopUI();setTimeout(()=>$('next').focus(),40)},1200)};
function shopUI(){$('cash').textContent='¥'+money;$('shop').innerHTML=UPS.map(u=>{const l=up[u.id]||0,mx=l>=u.max,c=Math.round(u.c*Math.pow(1.6,l));return`<button class="it" data-id="${u.id}" ${mx||money<c?'disabled':''}><b>${u.n} <i>${l}/${u.max}</i></b><span>${u.d}</span><em>${mx?'最大':'¥'+c}</em></button>`}).join('');
  for(const b of $('shop').querySelectorAll('.it'))b.onclick=()=>{const u=UPS.find(u=>u.id===b.dataset.id),l=up[u.id]||0,c=Math.round(u.c*Math.pow(1.6,l));if(money>=c&&l<u.max){money-=c;up[u.id]=l+1;sfx.ready();shopUI()}}}
$('next').onclick=()=>brief(mi+1);
function saveEnd(){const r=loadRec();r.best=Math.max(r.best||0,cleared);r.civ=(r.civ||0)+mc;saveRec(r);return r}
function campaignDone(){const r=saveEnd();r.done=(r.done||0)+1;saveRec(r);endScreen('帰投',`八つの作戦を終え、夜鷹は夜明けの空へ帰った。救った人 ${totC}人。`,true)}
function finishDaily(won,civ){const r=loadRec();r.day=r.day||{};const sc=won?`成功・救出${civ}`:'失敗';r.day[today()]=r.day[today()]||sc;saveRec(r);endScreen(won?'作戦成功':'作戦失敗',won?`今日の作戦を成功。救出 ${civ}人、撃破 ${mk}。`:'地上班は全滅した。',won)}
onEnd=()=>{setTimeout(()=>{if(daily){finishDaily(false,0);return}saveEnd();endScreen('作戦失敗',`作戦${mi+1}「${M.n}」で地上班が全滅した。`,false)},1500)};
function endScreen(t,s,won){show('sEnd');$('endT').textContent=t;$('endS').textContent=s;$('eM').textContent=cleared;$('eC').textContent=totC;$('eK').textContent=totK;
  $('retry').style.display=won?'none':'';const d=new Date();const bar=daily?'':MISSIONS.map((m,i)=>i<cleared?'🟩':i===cleared&&!won?'💥':'⬛').join('');
  $('shareTx').textContent=`夜鷹 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の作戦 '+(won?'成功':'失敗'):'作戦記録'}\n${bar}${bar?'\n':''}救出 ${daily?mc:totC}　撃破 ${daily?mk:totK}`;$('rec2').textContent=recText();$('rec').textContent=recText()}
function newCampaign(d){daily=d;seed=d?today():(R()*1e9|0);money=0;up={};totK=0;totC=0;cleared=0;mi=0;brief(0)}
$('camp').onclick=()=>firstTime(()=>newCampaign(false));$('daily').onclick=()=>firstTime(()=>newCampaign(true));
$('retry').onclick=()=>{totK-=mk;brief(mi)};$('toTitle').onclick=()=>{state='title';show('sTitle')};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow')}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{$('copy').textContent='選択して写してください'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('rec').textContent=recText();
// ============ 入力 ============
function setW(i){wsel=i;placeButtons()}
function togglePal(){cv.classList.toggle('bh');$('pal').textContent=cv.classList.contains('bh')?'黒熱':'白熱'}
addEventListener('keydown',e=>{if(e.code==='KeyM')setMute(!muted);if(state!=='play')return;if(e.code==='Digit1')setW(0);if(e.code==='Digit2')setW(1);if(e.code==='Digit3')setW(2);if(e.code==='KeyQ')togglePal();if(e.code==='Space'){e.preventDefault();fireHeld=true}
  const pan={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(pan){keyPan[e.code]=pan}});
addEventListener('keyup',e=>{if(e.code==='Space')fireHeld=false;delete keyPan[e.code]});
const keyPan={};
addEventListener('wheel',e=>{if(state==='play')setW((wsel+(e.deltaY>0?1:2))%3)},{passive:true});
let drag=null,mouseIn=false;
cv.addEventListener('pointerdown',e=>{initAudio();if(e.pointerType==='touch'){if(!TOUCH){TOUCH=true;placeButtons()}drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  TOUCH&&(TOUCH=false,placeButtons());mouseIn=true;aimS={x:e.clientX,y:e.clientY};if(e.button===0)fireHeld=true});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'){if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;panScreen(-dx*1.15,-dy*1.15)}return}mouseIn=true;aimS={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerType==='touch'){if(drag&&drag.id===e.pointerId)drag=null;return}if(e.button===0)fireHeld=false});
function panScreen(dx,dy){const c=cosr(),s=sinr();cam.x+=(dx*c+dy*s)/Z;cam.y+=(-dx*s+dy*c)/Z;cam.x=clamp(cam.x,0,WS);cam.y=clamp(cam.y,0,WS)}
const fb=$('fire');fb.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();fireHeld=true;fb.classList.add('down')});for(const ev of['pointerup','pointercancel','pointerleave'])fb.addEventListener(ev,()=>{fireHeld=false;fb.classList.remove('down')});
for(let i=0;i<3;i++)$('w'+(i+1)).addEventListener('pointerdown',e=>{e.preventDefault();setW(i)});$('pal').addEventListener('pointerdown',e=>{e.preventDefault();togglePal()});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null;
function step(dt){if(state==='play'){if(TOUCH||!mouseIn)aimS={x:W/2,y:H/2};else{// 画面端で視点を流す
    const mx=W*.28,my=H*.28;let px=0,py=0;if(aimS.x<mx)px=aimS.x-mx;if(aimS.x>W-mx)px=aimS.x-(W-mx);if(aimS.y<my)py=aimS.y-my;if(aimS.y>H-my)py=aimS.y-(H-my);panScreen(px*dt*3,py*dt*3)}
    for(const k in keyPan)panScreen(keyPan[k][0]*400*dt,keyPan[k][1]*400*dt);
    // 視点がずれすぎたら班の方へ少し寄せる（離れすぎ防止）
    const L=leader();if(L){const d=Math.hypot(L.x-cam.x,L.y-cam.y),lim=Math.min(W,H)/Z*.9;if(d>lim){cam.x=lerp(cam.x,L.x,dt*.8);cam.y=lerp(cam.y,L.y,dt*.8)}}
    aimW=s2w(aimS.x,aimS.y);if(botF)botF()}
  gameTick(dt)}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;acc+=dt;let k=0;while(acc>=1/60&&k++<5){step(1/60);acc-=1/60}if(k>=5)acc=0;render()}
resize();requestAnimationFrame(frame);
window.__yt={get msgs(){return msgs},get state(){return state},get zs(){return zs},get hum(){return hum},get mi(){return mi},get phase(){return phase},get money(){return money},set money(v){money=v},get cam(){return cam},set aim(p){aimW=p;const s=w2s(p.x,p.y);aimS=s},get aimW(){return aimW},set fireHeld(v){fireHeld=v},setW,get wsel(){return wsel},get rl(){return rl},get over(){return over},get clip(){return clip},
  newCampaign,startMission:i=>{daily=false;startMission(i);genMap();show(null)},tick:step,set bot(f){botF=f},leader,get mk(){return mk},get cleared(){return cleared},get ffWarn(){return ffWarn},show,get route(){return route},get wpi(){return wpi},get hold(){return hold},w2s,togglePal,get up(){return up},set mouseIn(v){mouseIn=v}};
}
