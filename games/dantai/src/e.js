// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);$('hud').classList.toggle('on',!id||id===null)}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('dantai_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('dantai_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.best)a.push(`最高 第${r.best}波`);if(r.wins)a.push(`勝利 ${r.wins}回`);if(r.maxLv)a.push(`最大の箱 ${r.maxLv}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の戦線: 第${d}波`);return a.join('　')}
let hk='';function hud(){const k=[wave,Math.round(hp),hpMax,Math.floor(money)].join();if(k===hk)return;hk=k;$('wv').textContent=(overtime?'延長 ':'')+`第${wave}波`;$('hp').firstChild.style.width=clamp(hp/hpMax*100,0,100)+'%';$('hp').classList.toggle('low',hp/hpMax<.3);$('mo').textContent='¥'+fmtN(money)}
onUI=()=>{hk=''};
onShop=bonus=>{show('sShop');$('shT').textContent=`第${wave}波 撃退`;$('shS').textContent=`撃破 ${waveKills}　防衛報奨 ¥${fmtN(bonus)}。弾薬庫と弾帯の中身は持ち越し。`;shopUI();setTimeout(()=>$('next').focus(),40)};
function shopUI(){$('cash').textContent='¥'+fmtN(money)+`　　陣地 ${Math.round(hp)}/${hpMax}`;
  const items=UPS.map(u=>{const l=up[u.id]||0,mx=l>=u.max,c=upCost(u);let d=u.d;
    if(u.id==='mortar')d=l?`溜まったら押すだけ。威力 ×1.7、溜めが短く（今 ${Math.round(mortarMax())}秒）`:'敵の一番多い所へ砲弾を撃ち込む。装甲にも効く';
    if(u.id==='qual')d=`補給の箱：今は ${qualBase()}${qualP()?`（半分の確率で${qualBase()+1}）`:''}`;
    if(u.id==='rate')d=`連射 毎秒${fireRate().toFixed(1)} → ${(fireRate()*1.15).toFixed(1)}発`;
    if(u.id==='belt')d=`弾帯に積める箱 ${beltCap()} → ${beltCap()+1}`;
    return`<button class="it" data-id="${u.id}" ${mx||money<c?'disabled':''}><div class="k">${u.k}</div><b>${u.n} <i>${l}/${u.max}</i></b><span>${d}</span><em>${mx?'最大':'¥'+fmtN(c)}</em></button>`});
  const rc=repairCost();items.push(`<button class="it" data-id="repair" ${money<rc||hp>=hpMax?'disabled':''}><div class="k">修</div><b>修理</b><span>陣地の耐久を半分戻す</span><em>¥${fmtN(rc)}</em></button>`);
  $('shop').innerHTML=items.join('');for(const b of $('shop').querySelectorAll('.it'))b.onclick=()=>{if(buyUp(b.dataset.id)){sfx.buy();shopUI()}}}
$('next').onclick=()=>{show(null);nextWave()};
onEnd=win=>{const r=loadRec();const reached=win?12:wave-(state==='end'?1:0);const w=win?12:wave-1;r.best=Math.max(r.best||0,win?12:wave-1);r.maxLv=Math.max(r.maxLv||0,bestLv);if(win&&!overtime)r.wins=(r.wins||0)+1;
  if(daily){r.day=r.day||{};const d=today();r.day[d]=Math.max(r.day[d]||0,w)}saveRec(r);
  setTimeout(()=>{show('sEnd');$('endT').textContent=win?'防衛成功':'陣地陥落';
    $('endS').textContent=win?'十二の波を退けた。まだ弾は残っている。延長戦で、どこまで持つか試せる。':overtime?`延長戦、第${wave}波で砂嚢が崩れた。`:`第${wave}波で砂嚢が崩れた。大物の前に、大きな箱を。`;
    $('eW').textContent=w;$('eK').textContent=fmtN(kills);$('eL').textContent=bestLv;$('cont').style.display=win?'':'none';
    const d=new Date();const bar=[...Array(12)].map((_,i)=>i<w?'🟩':i===w?'💥':'⬛').join('');
    $('shareTx').textContent=`弾帯 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の戦線':'防衛戦'}\n${bar}${w>12?' +'+(w-12):''}\n撃破 ${kills}　最大の箱 ${bestLv}（${LV_NAME[bestLv-1]}）`;
    $('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>(win?$('cont'):$('copy')).focus(),50)},win?600:1400)};
$('cont').onclick=()=>{show(null);nextWave()};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow');drawLadder($('ladH'));setTimeout(()=>(f?$('howGo'):$('howBack')).focus(),40)}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
const begin=d=>{initAudio();show(null);newRun(d);hud()};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));
$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>{show('sTitle')};
$('again').onclick=()=>{state='title';show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
const ladT=()=>drawLadder($('ladT'));ladT();addEventListener('resize',ladT);document.fonts&&document.fonts.ready.then(()=>{ladT();bgDirty=true});
$('rec').textContent=recText();
// ============ 入力 ============
const inR=(r,x,y)=>r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
const cellAt=(x,y)=>{const n=nslots();for(let i=0;i<n;i++)if(inR(cells[i],x,y))return i;return -1};
const onBelt=(x,y)=>{if(!beltR.length)return false;const a=beltR[0],z=beltR[beltR.length-1];return x>=a.x-14&&x<=z.x+z.w+14&&y>=beltR.y-6&&y<=beltR.y+beltR.h+10||inR(FR,x,y)};
let down=null;
function pDown(x,y){initAudio();if(state!=='play')return;
  if(inR(btn.buy,x,y)){buyBox();return}if(inR(btn.mor,x,y)){fireMortar();return}if(inR(btn.spd,x,y)){speedX=speedX>1?1:2;return}
  const i=cellAt(x,y);if(i>=0&&slots[i]){down={i,x,y,t:performance.now()};}}
function pMove(x,y){hover=cellAt(x,y);if(!down)return;if(!drag&&Math.hypot(x-down.x,y-down.y)>8)drag={i:down.i,x,y};if(drag){drag.x=x;drag.y=y}}
function pUp(x,y){if(!down)return;const i=down.i;if(!drag){feed(i)}else{const j=cellAt(x,y);if(j>=0&&j!==i){if(slots[j]){if(!merge(i,j)){if(slots[j]!==slots[i])sfx.deny()}}else moveBox(i,j)}else if(j<0&&onBelt(x,y))feed(i)}
  drag=null;down=null}
cv.addEventListener('pointerdown',e=>{pDown(e.clientX,e.clientY)});
addEventListener('pointermove',e=>{pMove(e.clientX,e.clientY)});
addEventListener('pointerup',e=>{pUp(e.clientX,e.clientY)});
addEventListener('pointercancel',()=>{drag=null;down=null});
addEventListener('keydown',e=>{if(e.code==='KeyM')setMute(!muted);if(state!=='play')return;if(e.code==='KeyB'||e.code==='Space'){e.preventDefault();buyBox()}if(e.code==='KeyF')fireMortar();if(e.code==='KeyX')speedX=speedX>1?1:2;
  const d=+e.key;if(d>=1&&d<=9){// 数字キー: その数字の箱を装填
    const i=slots.findIndex((v,k)=>v===d&&k<nslots());if(i>=0)feed(i)}});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null;
function tick(dt){gameTick(dt);for(const m of mergeFxs)m.t+=dt*3;mergeFxs=mergeFxs.filter(m=>m.t<1);if(botF&&state==='play')botF()}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='play'||state==='shop'||state==='end'){acc+=dt*speedX;let k=0;while(acc>=1/60&&k++<8){tick(1/60);acc-=1/60}if(k>=8)acc=0}else{T+=dt;stepFx(dt)}
  if(state==='play')hud();render()}
resize();requestAnimationFrame(frame);
window.__dt={get state(){return state},get wave(){return wave},get hp(){return hp},get hpMax(){return hpMax},get money(){return money},set money(v){money=v},get kills(){return kills},get slots(){return slots},get belt(){return belt},get enemies(){return enemies},get up(){return up},get bestLv(){return bestLv},
  newRun,tick,feed,merge,buyBox,fireMortar,buyUp,nextWave,beltCap,nslots,boxCost,upCost,UPS,set bot(f){botF=f},show,hud,set speed(v){speedX=v},get cells(){return cells},get beltR(){return beltR},get btn(){return btn}};
}
