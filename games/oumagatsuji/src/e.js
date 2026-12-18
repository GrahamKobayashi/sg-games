
// ============ 流れ ============
let seed=0,daily=true,dayNo=today(),walkIdx=0,curId=null,used=new Set(),walkLog=[],holdWalk=false,turnT=0,stepT=0,stepPh=0,yawT=0,lookYaw=0,busy=false,miss=0,early=0,fxFollowI=0,botAuto=null;
const K={};let touchMode=false;
function loadRec(){try{return JSON.parse(localStorage.getItem('ouma_v1')||'{}')}catch(e){return{}}}
function saveRec(r){try{localStorage.setItem('ouma_v1',JSON.stringify(r))}catch(e){}}
function recText(){const r=loadRec(),d=r.days&&r.days[dayNo];const b=Object.keys(r.book||{}).length;
  return (d?`今日の辻：${d.walks}往で抜けた　`:'')+(r.clears?`抜けた日 ${r.clears}　`:'')+`異変帳 ${b} / ${ANOM.length}`}
$('rec').textContent=recText();
const SCR=['sTitle','sEnd','sBook'];
function show(id){for(const s of SCR)$(s).classList.toggle('on',s===id);$('hud').classList.toggle('on',!id)}
function progUI(){$('prog').innerHTML=Array.from({length:GOAL},(_,i)=>`<i class="${i<progress?'on':''}"></i>`).join('')+`<span>${daily?'今日の辻':'迷い路'}</span>`}
function hint(t,dur=4){const h=$('hint');h.textContent=t;h.classList.add('on');clearTimeout(hint.t);hint.t=setTimeout(()=>h.classList.remove('on'),dur*1000)}
function startRun(d){initAudio();daily=d;dayNo=today();seed=d?dayNo*7+3:(R()*1e9|0);walkIdx=0;progress=0;used=new Set();walkLog=[];miss=0;early=0;show(null);newWalk()}
function newWalk(){curId=walkPlan(seed,walkIdx,used);if(curId)used.add(curId);sc=buildWalk(seed,curId);
  cam.x=0;cam.z=-1.2;cam.yaw=0;lookYaw=0;yawT=0;turnT=0;busy=false;state='walk';festWarp=sc.fx.fest?1:0;fxFollowI=0;progUI();
  if(walkIdx===0)hint('まずは、いつもの路地を覚えよう。何もなければ、辻を進む。',6);else if(walkIdx===1)hint('いつもと違えば、引き返す。',4);
  $('fade').style.opacity=0}
function decide(claimAnom){if(busy)return;busy=true;const anom=!!curId,ok=claimAnom===anom;
  walkLog.push({i:walkIdx,id:curId,ok,claim:claimAnom});const r=loadRec();r.book=r.book||{};
  if(ok&&anom)r.book[curId]=1;saveRec(r);
  if(ok){progress++;sfx.good()}else{progress=0;if(anom)miss++;else early++;sfx.bad()}
  const done=progress>=GOAL;
  $('fadeT').innerHTML=done?'辻を抜けた<small>夕闇の向こうに、帰り道が見えた</small>':ok?`${'一二三四五六七'[progress-1]}つ目の辻<small>${claimAnom?'引き返して、正解だった':'何もなかった'}</small>`:'……路地が、最初に戻った<small>何かを見落としたか、見間違えたか</small>';
  $('fade').style.opacity=1;state='fade';
  setTimeout(()=>{walkIdx++;if(done)finish();else newWalk()},FASTF?0:1700)}
let FASTF=false;
function finish(){state='end';show('sEnd');sfx.clear();$('fade').style.opacity=0;
  const r=loadRec();r.days=r.days||{};const first=daily&&!r.days[dayNo];if(first){r.days[dayNo]={walks:walkIdx,miss,early};r.clears=(r.clears||0)+1}saveRec(r);
  const d=new Date();const mk=walkLog.map(w=>w.ok?'🏮':'⬛');const rows=[];for(let i=0;i<mk.length&&i<40;i+=10)rows.push(mk.slice(i,i+10).join(''));const marks=rows.join('\n')+(mk.length>40?'…':'');
  $('endT').textContent='辻を抜けた';$('endS').textContent=`${walkIdx} 往で七つの辻を越えた。見逃し ${miss}、早とちり ${early}。`+(daily?'明日はまた別の路地が開く。':'');
  $('shareTx').textContent=`逢魔ヶ辻 ${daily?(d.getMonth()+1)+'/'+d.getDate()+(first?'':'（再）'):'迷い路'}\n${marks}\n${walkIdx}往　見逃し${miss}　早とちり${early}`;
  $('walkLog').innerHTML=walkLog.map(w=>`<div><span>${w.i+1}往</span>${w.ok?'🏮':'⬛'}<span>${w.id?ANOM.find(a=>a.id===w.id).n:'異変なし'}${w.ok?'':w.claim?'（引き返した）':'（進んでしまった）'}</span></div>`).join('');
  $('rec').textContent=recText();setTimeout(()=>$('copy').focus(),50)}
function showBook(){const r=loadRec(),b=r.book||{};$('book').innerHTML=ANOM.map(a=>`<div class="${b[a.id]?'got':''}">${b[a.id]?a.n+(a.audio?'（音）':''):'？？？'}</div>`).join('');$('bookS').textContent=`見抜いた異変 ${Object.keys(b).length} / ${ANOM.length}。異変は部品の組み合わせで、毎日違う路地に現れる。`;show('sBook')}
$('daily').onclick=()=>startRun(true);$('free').onclick=()=>startRun(false);
$('bookBtn').onclick=showBook;$('bookBack').onclick=()=>show('sTitle');
$('toTitle').onclick=()=>{state='title';show('sTitle');$('rec').textContent=recText()};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
function turnBack(){if(state!=='walk'||busy)return;state='turn';turnT=0;sfx.turn()}
$('back').onclick=turnBack;
// 入力
addEventListener('keydown',e=>{K[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='KeyM')setMute(!muted);if((e.code==='KeyS'||e.code==='ArrowDown')&&state==='walk')turnBack();
  if(e.code==='Escape'&&(state==='walk')){state='title';show('sTitle');$('rec').textContent=recText()}});
addEventListener('keyup',e=>{K[e.code]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;holdWalk=false});
let mx=-1,ptr=null;
cv.addEventListener('mousemove',e=>{if(touchMode)return;mx=e.clientX/W});
cv.addEventListener('mouseleave',()=>{mx=-1});
cv.addEventListener('mousedown',e=>{if(e.button===0)holdWalk=true});addEventListener('mouseup',()=>{if(!touchMode)holdWalk=false});
cv.addEventListener('touchstart',e=>{e.preventDefault();touchMode=true;document.body.classList.add('touch');const t=e.changedTouches[0];ptr={id:t.identifier,x:t.clientX,y0:t.clientX,yaw:lookYaw,moved:false};holdWalk=true},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(ptr&&t.identifier===ptr.id){const dx=t.clientX-ptr.y0;if(Math.abs(dx)>14)ptr.moved=true;lookYaw=clamp(ptr.yaw-dx/W*2.2,-1,1)}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)if(ptr&&t.identifier===ptr.id){ptr=null;holdWalk=false}};cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
$('walk').addEventListener('touchstart',e=>{e.preventDefault();holdWalk=true},{passive:false});$('walk').addEventListener('touchend',()=>holdWalk=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden)holdWalk=false});

// ============ 更新 ============
function update(dt){T+=dt;if(!sc)return;
  if(state==='walk'){
    const walking=botAuto?botAuto():(holdWalk||K.KeyW||K.ArrowUp||K.Space);
    if(!touchMode){if(K.KeyA||K.ArrowLeft)lookYaw=Math.max(-1,lookYaw-dt*1.6);else if(K.KeyD||K.ArrowRight)lookYaw=Math.min(1,lookYaw+dt*1.6);else if(mx>=0)lookYaw=lerp(lookYaw,(mx-.5)*1.8,Math.min(1,dt*4))}
    cam.yaw=lerp(cam.yaw,lookYaw,Math.min(1,dt*6));
    if(walking){cam.z+=2.7*dt;stepPh+=dt*4.6;stepT-=dt;if(stepT<=0){stepT=.43;sfx.step(1,0);if(sc.fx.steps2)setTimeout(()=>sfx.step(.8,(R()-.5)*.6),170)}}
    cam.bob=lerp(cam.bob,walking?Math.sin(stepPh*2)*.025:0,Math.min(1,dt*8));
    if(sc.fx.follow){for(const l of sc.lan){if(!l.out&&(l.z<cam.z-1.5||(cam.z>sc.L*.45&&l.z<cam.z+6&&l.z>cam.z+4.5))){l.out=true;sfx.step(.3,l.x>0?.5:-.5)}}}
    if(cam.z>sc.L+2.8)decide(false);
  }else if(state==='turn'){turnT+=dt;const k=clamp(turnT/.9,0,1),e=k*k*(3-2*k);cam.yaw=lookYaw+e*Math.PI;cam.z-=dt*.4;if(turnT>1.25)decide(true)}
}
// ============ ループ ============
let last=performance.now();
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='title'||state==='end'){T+=dt;if(!sc||!sc.title){sc=genScene(today()*7+3);sc.title=1}cam.z=6+Math.sin(T*.05)*3;cam.yaw=Math.sin(T*.13)*.25;progress=0}else update(dt);
  render()}
requestAnimationFrame(frame);
// 検証用フック
window.__om={get state(){return state},get sc(){return sc},get cam(){return cam},get progress(){return progress},get curId(){return curId},get walkIdx(){return walkIdx},get walkLog(){return walkLog},
  startRun,decide,turnBack,set FAST(v){FASTF=v},set bot(f){botAuto=f},update,ANOM,genScene,buildWalk,walkPlan,set scene(s){sc=s},render,set prog(v){progress=v}};
}
