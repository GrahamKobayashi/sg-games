
// ============ 流れ ============
const RN=['一','二','三','四','五','六','七','八'];
function loadRec(){try{return JSON.parse(localStorage.getItem('fuku_v1')||'{}')}catch(e){return{}}}
function saveRec(r){try{localStorage.setItem('fuku_v1',JSON.stringify(r))}catch(e){}}
function recText(){const r=loadRec();const d=r.day&&r.day[dayNo];return (r.inf?`無限の最高点 ${fmtN(r.inf)}　`:'')+(d?`今日の福袋：${d.r}の縁日まで　`:'')+(r.wins?`大当たり ${r.wins} 回　`:'')+(r.best?`最高の一手 ${fmtN(r.best)}`:'')}
$('rec').textContent=recText();
const SCR=['sTitle','sHow','sShop','sEnd'];
function show(id){for(const s of SCR)$(s).classList.toggle('on',s===id);$('hud').classList.toggle('on',!id)}
function newRun(d,inf=false){initAudio();infBest=loadRec().inf||0;ENDLESS=inf;daily=d&&!inf;d=daily;dayNo=today();seed=d?dayNo*13+5:(R()*1e9|0);RNG=rng(seed);SRNG=rng(seed^0x5bd1e995);
  C=[];round=0;coins=4;owned=[];perm=0;widen=0;extraDrops=0;bestHand=0;fukus=0;popups=[];parts=[];BAGPTS=buildBag();next=[rollTier(),rollTier(),rollTier()];
  startRound();show(null);charmUI();$('charms').style.visibility=ENDLESS?'hidden':'';hk='';hud();if(ENDLESS)calc={c:0,m:0,t:'無限の福袋　あふれるまで好きなだけ',a:2.4}}
function endRound(res){if(res==='clear'){state='shop';sfx.clear();const bonus=4+Math.floor(dropsLeft/2)+(has('zeni')?Math.floor(coins/5):0);coins+=bonus;
    if(round>=8){finish(true);return}openShop(bonus)}
  else{state='end';sfx.fail();setTimeout(()=>finish(false,res),700)}}
let offers=[],rerollCost=2;
function rollOffers(){const pool=CHARMS.filter(c=>!owned.includes(c.id));offers=[];while(offers.length<3&&pool.length){const i=SRNG()*pool.length|0;offers.push(pool.splice(i,1)[0])}}
function openShop(bonus){rollOffers();rerollCost=2;$('shT').textContent=`${RN[round-1]}の縁日を越えた`;$('shS').textContent=`小銭 +${bonus}。次は${RN[round]}の縁日、目標 ${fmtN(TARGETS[round])} 点。`;shopUI();show('sShop');setTimeout(()=>$('next').focus(),40)}
function shopUI(){$('coins').textContent=`小銭 ${coins} 枚`;
  $('shop').innerHTML=offers.map((c,i)=>`<button class="it" data-i="${i}" ${coins<c.c||owned.length>=5?'disabled':''}><div class="k">${c.k}</div><b>${c.n}</b><span>${c.d}</span><em>${c.c} 枚</em></button>`).join('')||'<div class="small">売り切れ</div>';
  [...$('shop').querySelectorAll('.it')].forEach(b=>b.onclick=()=>{const c=offers[+b.dataset.i];if(coins<c.c||owned.length>=5)return;coins-=c.c;owned.push(c.id);offers.splice(+b.dataset.i,1);if(c.id==='kobako')for(const q of C)q.r=radOf(q.t);sfx.coin();shopUI();charmUI()});
  const sv=[{id:'re',n:`品を替える（${rerollCost}枚）`,c:rerollCost,ok:true},{id:'burn',n:'お焚き上げ：小さい物を6つ消す（3枚）',c:3,ok:C.length>0},{id:'wide',n:`袋を広げる（5枚・残り${3-widen}）`,c:5,ok:widen<3},{id:'drops',n:'落とす数 +3（5枚）',c:5,ok:extraDrops<9}];
  $('svc').innerHTML=sv.map(s=>`<button class="go alt" data-s="${s.id}" ${coins<s.c||!s.ok?'disabled':''}>${s.n}</button>`).join('');
  [...$('svc').children].forEach(b=>b.onclick=()=>{const s=sv.find(q=>q.id===b.dataset.s);if(coins<s.c||!s.ok)return;coins-=s.c;sfx.coin();
    if(s.id==='re'){rollOffers();rerollCost++}else if(s.id==='burn'){const sm=[...C].sort((a,b)=>a.t-b.t).slice(0,6);for(const c of sm){c.dead=true;burst(c.x,c.y,c.t,8)}C=C.filter(c=>!c.dead)}else if(s.id==='wide'){widen++;BAGPTS=buildBag()}else extraDrops+=3;shopUI()});
  $('own').innerHTML=owned.map(id=>{const c=cdef(id);return`<button class="ch" data-id="${id}" title="${c.n}：${c.d}（押すと${Math.floor(c.c/2)}枚で手放す）">${c.k}</button>`}).join('')||'<span class="small">まだ無い</span>';
  [...$('own').children].forEach(b=>{if(!b.dataset.id)return;b.onclick=()=>{const c=cdef(b.dataset.id);owned=owned.filter(x=>x!==c.id);coins+=Math.floor(c.c/2);if(c.id==='kobako')for(const q of C)q.r=radOf(q.t);shopUI();charmUI()}})}
$('next').onclick=()=>{startRound();show(null);hud();toastRound()};
function toastRound(){calc={c:0,m:0,t:`${RN[round-1]}の縁日　目標 ${fmtN(target)}`,a:2.2}}
function charmUI(){const el=$('charms');el.innerHTML=[0,1,2,3,4].map(i=>{const id=owned[i];if(!id)return'<div class="ch empty"></div>';const c=cdef(id);return`<div class="ch" data-id="${id}">${c.k}</div>`}).join('');
  [...el.children].forEach(d=>{if(!d.dataset.id)return;const c=cdef(d.dataset.id);const showTip=()=>{const t=$('tip');t.innerHTML=`<b>${c.n}</b><br>${c.d}`;t.style.display='block';const r=d.getBoundingClientRect();t.style.left=Math.min(W-230,Math.max(6,r.left))+'px';t.style.top=(r.top>H/2?r.top-70:r.bottom+6)+'px'};
    d.onmouseenter=showTip;d.onmouseleave=()=>$('tip').style.display='none';d.ontouchstart=e=>{e.stopPropagation();showTip();setTimeout(()=>$('tip').style.display='none',2200)}})}
fireCharm=id=>{const d=$('charms').querySelector(`[data-id="${id}"]`);if(d){d.classList.remove('fire');void d.offsetWidth;d.classList.add('fire')}};
function finishInf(){state='end';show('sEnd');const r=loadRec();const best=r.inf||0,nb=score>best;if(nb)r.inf=Math.floor(score);r.best=Math.max(r.best||0,bestHand);saveRec(r);
  $('endT').textContent=nb?'最高点を更新！':'袋がいっぱい';$('endS').textContent=`${dropNo}個を落として、袋があふれた。`+(nb?'':`最高点は ${fmtN(best)}。`);
  $('eR').textContent=fmtN(score);$('eR').nextElementSibling.textContent='点';$('eB').textContent=fmtN(bestHand);$('eT').textContent=fukus;
  const top=Math.max(-1,...C.map(c=>c.t));$('shareTx').textContent=`福袋・無限 ${fmtN(score)}点${nb?'（自己ベスト）':''}\n${dropNo}投　最大の縁起物 ${NAMES[Math.min(top,9)]||'—'}　福×${fukus}\n最高の一手 ${fmtN(bestHand)}`;
  $('again').textContent='もう一度（無限）';$('toTitle').style.display='';$('again').onclick=()=>newRun(false,true);
  $('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('copy').focus(),50)}
function finish(win,res){if(ENDLESS){finishInf();return}state='end';show('sEnd');$('eR').nextElementSibling.textContent='縁日';$('toTitle').style.display='none';$('again').textContent='もう一度';$('again').onclick=()=>{state='title';show('sTitle')};const r=loadRec();const reached=win?8:round;
  $('endT').textContent=win?'大当たり！':res==='burst'?'袋が破れた':'目標に届かず';
  $('endS').textContent=win?'八つの縁日を渡りきった。福袋は今年いちばんの当たり。':res==='burst'?`${RN[round-1]}の縁日で、縁起物が袋からこぼれ落ちた。`:`${RN[round-1]}の縁日、あと ${fmtN(target-score)} 点だった。`;
  $('eR').textContent=`${reached}/8`;$('eB').textContent=fmtN(bestHand);$('eT').textContent=fukus;
  const first=daily&&!(r.day&&r.day[dayNo]);if(first){r.day=r.day||{};r.day[dayNo]={r:RN[reached-1]||'一',w:win}}if(win)r.wins=(r.wins||0)+1;r.best=Math.max(r.best||0,bestHand);saveRec(r);
  const d=new Date();const bar=[...Array(8)].map((_,i)=>i<reached-(win?0:1)?'🎍':i===reached-1&&!win?'💥':'⬜').join('');
  $('shareTx').textContent=`福袋 ${daily?(d.getMonth()+1)+'/'+d.getDate()+(first?'':'（再）'):'ふつうの福袋'}\n${bar}\n最高の一手 ${fmtN(bestHand)}　福×${fukus}\n${owned.map(id=>cdef(id).n).join('・')||'お守りなし'}`;
  $('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('copy').focus(),50)}
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow');drawLadder($('ladH'));setTimeout(()=>(f?$('howGo'):$('howBack')).focus(),40)}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
$('daily').onclick=()=>firstTime(()=>newRun(true));$('free').onclick=()=>firstTime(()=>newRun(false));$('endless').onclick=()=>newRun(false,true);
$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>{state='title';show('sTitle')};
$('again').onclick=$('toTitle').onclick=()=>{state='title';show('sTitle')};
const ladT=()=>drawLadder($('ladT'));ladT();addEventListener('resize',ladT);document.fonts&&document.fonts.ready.then(ladT);
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
// HUD
let hk='',infBest=0;const loadRecInf=()=>infBest;function hud(){const k=[round,Math.floor(score),target,dropsLeft,dropNo].join();if(k!==hk&&ENDLESS){hk=k;const b=loadRecInf();$('rd').textContent='無限の福袋';$('sc').innerHTML=`${fmtN(score)}<small> 点</small>`;$('dr').innerHTML=`<b>${dropNo}</b> 投`;$('tbar').firstChild.style.width=(b?clamp(score/b*100,0,100):0)+'%';$('tbar').title='自己ベストまで'}
  else if(k!==hk){hk=k;$('rd').textContent=`${RN[round-1]||'一'}の縁日`;$('sc').innerHTML=`${fmtN(score)}<small> / ${fmtN(target)}</small>`;$('dr').innerHTML=`残り <b>${dropsLeft}</b>`;$('tbar').firstChild.style.width=clamp(score/target*100,0,100)+'%'}
  const cl=$('calc');cl.style.opacity=clamp(calc.a,0,1);cl.querySelector('.t').textContent=calc.t;cl.querySelector('.c').textContent=calc.c?fmtN(calc.c):'';cl.querySelector('.m').textContent=calc.m?fmtN(calc.m):'';cl.querySelector('.x').style.display=calc.c?'':'none'}
// 入力
const K={};let botF=null;
const toWorldX=cx=>(cx-OX)/S;
cv.addEventListener('mousemove',e=>{aimX=toWorldX(e.clientX)});
cv.addEventListener('mouseup',e=>{if(e.button===0){aimX=toWorldX(e.clientX);drop()}});
cv.addEventListener('contextmenu',e=>{e.preventDefault();swapNext()});
let tch=null;
cv.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];tch={x:t.clientX,y:t.clientY};aimX=toWorldX(t.clientX)},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();const t=e.changedTouches[0];aimX=toWorldX(t.clientX)},{passive:false});
cv.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(tch&&t.clientY-tch.y>70&&Math.abs(t.clientX-tch.x)<50){swapNext()}else drop();tch=null;$('tip').style.display='none'});
addEventListener('keydown',e=>{K[e.code]=true;if(['Space','ArrowLeft','ArrowRight','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='KeyM')setMute(!muted);if(e.code==='Space'||e.code==='Enter')drop();if(e.code==='ArrowDown'||e.code==='KeyS')swapNext()});
addEventListener('keyup',e=>{K[e.code]=false});
// ============ ループ ============
let last=performance.now(),acc=0;
function tick(dt){T+=dt;if(K.ArrowLeft||K.KeyA)aimX-=320*dt;if(K.ArrowRight||K.KeyD)aimX+=320*dt;aimX=clamp(aimX,mouthL(),mouthR());
  if(botF&&state==='play'&&canDrop()){const x=botF();if(x!==null){aimX=x;drop()}}
  if(state==='play'||state==='shop'||state==='end'){for(let k=0;k<4;k++)phys(dt/4)}
  if(state==='play'){const r=roundTick(dt);if(r)endRound(r)}
  for(const p of parts){p.t+=dt;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.t<p.life);
  for(const p of popups)p.t+=dt;popups=popups.filter(p=>p.t<1.1);calc.a-=dt*.6;shake*=Math.exp(-dt*8)}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='title'){T+=dt;if(C.length<26&&R()<.05){addC(R()*5|0,60+R()*300,40)}for(let k=0;k<4;k++)phys(dt/4);if(C.length>=26)C.shift()}
  else{acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}if(state==='play')hud()}
  render()}
resize();requestAnimationFrame(frame);
window.__fk={get state(){return state},get C(){return C},get score(){return score},get target(){return target},get round(){return round},get dropsLeft(){return dropsLeft},get coins(){return coins},set coins(v){coins=v},get owned(){return owned},get next(){return next},get bestHand(){return bestHand},
  newRun,newInf:()=>newRun(false,true),get dropNo(){return dropNo},tick,drop,set bot(f){botF=f},buy(id){owned.push(id);charmUI()},nextRound(){$('next').click()},get offers(){return offers},buyOffer(i){const b=$('shop').querySelectorAll('.it')[i];if(b&&!b.disabled)b.click()},mouth:()=>[mouthL(),mouthR()],radOf,get fukus(){return fukus},endRound,set measure(v){MEASURE=v;if(v)TARGETS=TARGETS.map(()=>1e15)},set targets(v){TARGETS=v}};
}
