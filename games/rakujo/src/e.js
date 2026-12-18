// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);$('hud').classList.toggle('on',!id)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('rakujo_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('rakujo_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.best)a.push(`最深 ${r.best}階`);if(r.coins)a.push(`最多の小判 ${r.coins}`);const d=r.day&&r.day[today()];if(d!=null)a.push(`今日の城: ${d}階`);return a.join('　')}
let hk='';function hud(){const k=[maxFloor,pl.hp,coins,hammer,idaten>0].join();if(k===hk)return;hk=k;$('fl').innerHTML=`${maxFloor}<small> 階</small>`;$('hp').textContent='♥'.repeat(Math.max(0,pl.hp))+'♡'.repeat(Math.max(0,3-pl.hp));$('ko').textContent='小判 '+coins;
  $('pw').textContent=[hammer>0?`鉄槌 ×${hammer}`:'',idaten>0?'韋駄天':''].filter(Boolean).join('　')}
onUI=()=>{hk=''};
const DEATH={fire:'火に呑まれた',ashi:'足軽の槍に倒れた',nezumi:'鼠に噛まれて倒れた',tate:'盾足軽に押し返された',yumi:'弓足軽に倒れた',arrow:'矢に倒れた',rock:'落石に打たれた',boom:'樽の爆発に巻き込まれた',fall:'落ちてきた敵に潰された'};
onEnd=()=>{const r=loadRec();const nb=maxFloor>(r.best||0);r.best=Math.max(r.best||0,maxFloor);r.coins=Math.max(r.coins||0,coins);
  const first=daily&&!(r.day&&r.day[dayNo]!=null);if(daily){r.day=r.day||{};r.day[dayNo]=Math.max(r.day[dayNo]||0,maxFloor)}saveRec(r);
  setTimeout(()=>{show('sEnd');$('endT').textContent=nb?'最深記録！':deathBy==='fire'?'焼け落ちた':'力尽きた';
    $('endS').textContent=`${maxFloor}階まで下り、${DEATH[deathBy]||'倒れた'}。`;$('eF').textContent=maxFloor;$('eK').textContent=coins;$('eS').textContent=killsN;
    const d=new Date();const bar='🔥'+'⬇'.repeat(Math.min(10,Math.ceil(maxFloor/5)));
    $('shareTx').textContent=`落城 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の城'+(first?'':'（再）'):'ふつうの城'}\n${bar} ${maxFloor}階\n小判 ${coins}　撃破 ${killsN}　最大連鎖 ${bestCombo}`;
    $('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('again').focus(),50)},900)};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow');setTimeout(()=>(f?$('howGo'):$('howBack')).focus(),40)}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
let lastDaily=false;const begin=d=>{lastDaily=d;initAudio();show(null);newRun(d);hud()};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));
$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('again').onclick=()=>begin(lastDaily);$('toTitle').onclick=()=>{state='title';show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
const dm=()=>drawDemo($('demo'));dm();addEventListener('resize',dm);document.fonts&&document.fonts.ready.then(dm);
$('rec').textContent=recText();
// ============ 入力 ============
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(state==='end'&&(e.code==='Enter'||e.code==='Space')&&document.activeElement===document.body){begin(lastDaily);return}if(state!=='play')return;
  const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowDown:'D',KeyS:'D',Space:'D'}[e.code];if(m){e.preventDefault();input(m)}});
let tp=null;
cv.addEventListener('pointerdown',e=>{initAudio();tp={x:e.clientX,y:e.clientY,t:performance.now(),done:false}});
cv.addEventListener('pointermove',e=>{if(!tp||tp.done)return;const dx=e.clientX-tp.x,dy=e.clientY-tp.y;if(Math.hypot(dx,dy)>28){tp.done=true;input(Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):dy>0?'D':'D')}});
cv.addEventListener('pointerup',e=>{if(!tp)return;if(!tp.done&&state==='play'){// タップ: 自分より左右か下
  const px=SX(pl.ax)+CS/2,py=SY(pl.ay)+CS/2,dx=e.clientX-px,dy=e.clientY-py;input(dy>CS*.8&&Math.abs(dy)>Math.abs(dx)*.7?'D':dx<0?'L':'R')}tp=null});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null;
function step(dt){if(botF&&state==='play')botF();tick(dt)}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;acc+=dt;let k=0;while(acc>=1/60&&k++<6){step(1/60);acc-=1/60}if(k>=6)acc=0;if(state==='play')hud();render()}
resize();requestAnimationFrame(frame);
window.__rk={get state(){return state},get pl(){return pl},get fireY(){return fireY},get maxFloor(){return maxFloor},get coins(){return coins},get kills(){return killsN},get enemies(){return enemies},cell,enemyAt,get items(){return items},newRun,tick:step,input,set bot(f){botF=f},show,hud,COLS,get deathBy(){return deathBy},get bestCombo(){return bestCombo}};
}
