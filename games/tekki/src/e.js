// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);$('hud').classList.toggle('on',!id)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('tekki_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('tekki_v1',JSON.stringify(r))}catch(e){}};
const km=x=>(x/1000).toFixed(1)+'km';
function recText(){const r=loadRec();const a=[];if(r.best)a.push(`最高 ${r.best}秒で走破`);if(r.far)a.push(`最長 ${km(r.far)}`);if(r.air)a.push(`最多宙返り ×${r.air}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の荒野: ${d}`);return a.join('　')}
let hk='';function hud(){if(!car)return;$('fu').firstChild.style.width=car.fuel+'%';$('ar').firstChild.style.width=clamp(car.armor/car.armMax*100,0,100)+'%';$('tm').textContent=time.toFixed(1)+'秒';
  const tot=LEG*LEGS;$('prog').firstChild.style.width=clamp(car.x/tot*100,0,100)+'%';const k=[leg,scrap,kills].join();if(k!==hk){hk=k;$('leg').textContent=LEGN[Math.min(leg,3)];$('scr').textContent=`屑鉄 ${scrap}　撃破 ${kills}`;
    $('prog').querySelectorAll('i').forEach(i=>i.remove());for(let i=1;i<LEGS;i++){const m=document.createElement('i');m.style.left=(i/LEGS*100)+'%';$('prog').appendChild(m)}}}
onUI=()=>{hk=''};
const upCost=u=>u.id==='fix'?Math.round(u.c*(1+leg*.3)):Math.round(u.c*Math.pow(1.6,up[u.id]||0));
onCP=()=>{show('sShop');$('shT').textContent=`第${['一','二','三'][leg-1]}関門 整備場`;$('shS').textContent=`${time.toFixed(1)}秒。燃料は満タンにした。屑鉄で車を直し、改良しよう。`;shopUI();setTimeout(()=>$('next').focus(),40)};
function shopUI(){$('cash').textContent='屑鉄 '+scrap+`　　装甲 ${Math.round(car.armor)}/${car.armMax}`;$('shop').innerHTML=UPS.map(u=>{const l=up[u.id]||0,mx=l>=u.max,c=upCost(u);const dis=mx||scrap<c||(u.id==='fix'&&car.armor>=car.armMax);return`<button class="it" data-id="${u.id}" ${dis?'disabled':''}><div class="k">${u.k}</div><b>${u.n} ${u.id==='fix'?'':`<i>${l}/${u.max}</i>`}</b><span>${u.d}</span><em>${mx?'最大':c+' 屑'}</em></button>`}).join('');
  for(const b of $('shop').querySelectorAll('.it'))b.onclick=()=>{const u=UPS.find(u=>u.id===b.dataset.id),c=upCost(u);if(scrap<c)return;scrap-=c;if(u.id==='fix'){car.armor=Math.min(car.armMax,car.armor+car.armMax*.5)}else{up[u.id]=(up[u.id]||0)+1;if(u.id==='arm'){car.armMax+=25;car.armor=car.armMax}}sfx.scrap();shopUI()}}
$('next').onclick=()=>{show(null);state='play';car.inv=1;pop(LEGN[leg],leg===3?'最後の区間':'',1.6);onUI()};
onEnd=win=>{const r=loadRec();if(win&&(!r.best||time<r.best))r.best=+time.toFixed(1);r.far=Math.max(r.far||0,Math.round(dist));r.air=Math.max(r.air||0,bestAir);const res=win?time.toFixed(1)+'秒':km(dist);if(daily){r.day=r.day||{};r.day[today()]=r.day[today()]||res}saveRec(r);
  setTimeout(()=>{show('sEnd');$('endT').textContent=win?'走破':endWhy==='fuel'?'燃料切れ':'大破';$('endS').textContent=win?`四つの関門を越え、荒野を走り抜けた。${time.toFixed(1)}秒。`:endWhy==='fuel'?`${LEGN[leg]}で燃料が尽きた。宙返りと撃破で燃料を稼ごう。`:`${LEGN[leg]}で車が壊れた。`;
    $('eD').textContent=km(dist);$('eF').textContent=flipsTot;$('eK').textContent=kills;const d=new Date();const bar=[0,1,2,3].map(i=>i<leg||win?'🏁':i===leg?'💥':'⬛').join('');
    $('shareTx').textContent=`鉄騎 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の荒野':'ふつうの荒野'}\n${bar} ${win?time.toFixed(1)+'秒':km(dist)}\n宙返り ${flipsTot}（最大×${bestAir}）　撃破 ${kills}`;$('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('again').focus(),50)},win?600:1300)};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow');setTimeout(()=>(f?$('howGo'):$('howBack')).focus(),40)}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
let lastD=false;const begin=d=>{lastD=d;initAudio();show(null);newRun(d);layout();hud()};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('again').onclick=()=>begin(lastD);$('toTitle').onclick=()=>{state='title';show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{$('copy').textContent='選択して写してください'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('rec').textContent=recText();
// ============ 入力 ============
cv.addEventListener('pointerdown',e=>{initAudio();press()});addEventListener('pointerup',release);addEventListener('pointercancel',release);
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if((e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')&&!e.repeat){if(state==='play'){e.preventDefault();press()}}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')release()});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null;
function step(dt){if(botF&&state==='play')botF();gameTick(dt);if(car){const sp=Math.hypot(car.vx,car.vy);const tx=car.x+Math.min(200,sp*.25),ty=car.y-(car.gr?0:Math.min(170,Math.max(0,(car.y-hRaw(car.x))*.45)));camX=lerp(camX,tx,1-Math.exp(-dt*6));camY=lerp(camY,ty,1-Math.exp(-dt*3))}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;if(state==='title'){camX+=dt*120;T+=dt;stepParts(dt)}else{acc+=dt;let k=0;while(acc>=1/60&&k++<5){step(1/60);acc-=1/60}if(k>=5)acc=0}if(state==='play')hud();render()}
genTerrain();resize();requestAnimationFrame(frame);
window.__tk={get dmgLog(){return dmgLog},get state(){return state},get car(){return car},get leg(){return leg},get time(){return time},get kills(){return kills},get flips(){return flipsTot},get scrap(){return scrap},set scrap(v){scrap=v},get enemies(){return enemies},get endWhy(){return endWhy},get dist(){return dist},h,hRaw,slope,wrapA,inGap,gapAt,newRun,press,release,tick:step,set bot(f){botF=f},show,next(){$('next').click()},get up(){return up},buy(id){const b=$('shop').querySelector(`[data-id="${id}"]`);if(b&&!b.disabled)b.click()},get bestAir(){return bestAir}};
}
