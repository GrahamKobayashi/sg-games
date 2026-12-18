// ============ 画面 ============
function layout(){clampCam()}
function clampCam(){camX=clamp(camX,0,MW*40);camY=clamp(camY,-60/ZM,MH*40+60/ZM)}
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);const play=!id;for(const u of['top'])$(u).classList.toggle('on',play);$('bar').classList.toggle('on',play);$('spd').style.display=play?'block':'none';if(!play){$('info').classList.remove('on');$('recs').classList.remove('on')}}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('karakuri_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('karakuri_v1',JSON.stringify(r))}catch(e){}};
const fmtT=t=>{t=Math.floor(t);const h=t/3600|0,m=(t/60|0)%60,s=t%60;return(h?h+'時間':'')+m+'分'+(h?'':String(s).padStart(2,'0')+'秒')};
function recText(){const r=loadRec();return r.best?`最速の十体: ${fmtT(r.best)}`:''}
let toastT=0;function toast(t,s,d=2){const p=$('toast');p.innerHTML=t+(s?`<small>${s}</small>`:'');p.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>p.style.opacity=0,d*1000)}
const TOOLS=[['hand','見','見る'],['belt','帯','ベルト'],['drill','掘','採掘機'],['furn','炉','炉'],['asm','組','組立機'],['remove','撤','撤去'],['rot','▶','向き']];
function barUI(){$('bar').innerHTML=TOOLS.map(([id,k,n])=>{const lock=BLD[id]&&!unBld.has(id);return`<button class="tb ${tool===id?'sel':''} ${lock?'lock':''}" data-t="${id}"><b>${id==='rot'?ARW[rot]:k}</b>${n}</button>`}).join('');
  for(const b of $('bar').querySelectorAll('.tb'))b.onclick=()=>{initAudio();const id=b.dataset.t;if(id==='rot'){rot=(rot+1)%4;sfx.rot();barUI();return}if(BLD[id]&&!unBld.has(id)){toast('まだ使えない','納品を進めると解ける',1.6);sfx.no();return}tool=tool===id&&id!=='hand'?'hand':id;sfx.tap();selE=null;$('info').classList.remove('on');barUI();recsUI()}}
function recsUI(){const on=tool==='asm';$('recs').classList.toggle('on',on);if(!on)return;if(!unRec.has(recSel))recSel=[...unRec][0];$('recs').innerHTML=[...unRec].map(r=>`<button class="rc ${r===recSel?'sel':''}" data-r="${r}">${REC[r].n}<small>${recIn(r)}</small></button>`).join('');
  for(const b of $('recs').querySelectorAll('.rc'))b.onclick=()=>{recSel=b.dataset.r;sfx.tap();recsUI()}}
const recIn=r=>Object.entries(REC[r].in).map(([k,v])=>IT[k].n+v).join('＋')+(REC[r].k>1?`→${REC[r].k}`:'');
const costTx=c=>Object.entries(c).map(([k,v])=>IT[k].n+v).join('・');
function infoUI(){const e=selE;if(!e){$('info').classList.remove('on');return}const box=$('info');box.classList.add('on');
  if(e.t==='hub'){const G=GOALS[goal];box.innerHTML=`<h3>本陣</h3><p>ここへベルトをつなぐと納品。納めた品は建てる材料になる。${G?`<br>いま求めているのは <b>${IT[G.it].n}</b>（${goalN}/${G.n}）。`:''}</p><div class="row"><button class="rc" id="iClose">閉じる</button></div>`}
  else{const B=BLD[e.t];let body=B.d;if(e.t==='belt')body+=`<br>載っている品: ${e.items.length?e.items.map(i=>IT[i.it].n).join('・'):'なし'}`;
    else{const bf=Object.entries(e.buf).filter(([k,v])=>v>0).map(([k,v])=>IT[k].n+'×'+v).join('・')||'なし';body+=`<br>中身: ${bf}　出口待ち: ${e.outQ.length}`;if(e.t==='drill')body+=`<br>掘っている物: ${IT[ore[idx(e.x,e.y)]].n}`;if(e.t==='furn')body+='<br>鉄鉱→鉄板　銅鉱→銅板　石→煉瓦（一度に一種類）'}
    box.innerHTML=`<h3>${B.n}</h3><p>${body}</p>${e.t==='asm'?`<div class="row" style="margin-bottom:6px">${[...unRec].map(r=>`<button class="rc ${r===e.rec?'sel':''}" data-r="${r}">${REC[r].n}<small>${recIn(r)}</small></button>`).join('')}</div>`:''}<div class="row"><button class="rc" id="iRot">向きを回す ${ARW[e.d]}</button><button class="rc" id="iDel">撤去（材料は戻る）</button><button class="rc" id="iClose">閉じる</button></div>`;
    $('iRot').onclick=()=>{e.d=(e.d+1)%4;sfx.rot();infoUI()};$('iDel').onclick=()=>{remove(e.x,e.y);sfx.del();selE=null;infoUI()};
    for(const b of box.querySelectorAll('[data-r]'))b.onclick=()=>{setRec(e,b.dataset.r);sfx.tap();infoUI()}}
  $('iClose').onclick=()=>{selE=null;infoUI()}}
const ORDER=['iplate','gear','stone','cplate','wire','circ','brick','mech','doll','iore','core'];
let hudK='';function hud(){const G=GOALS[goal];const k=[goal,goalN,ORDER.map(i=>stock[i]|0).join(),hintTx(),won].join('|');if(k===hudK)return;hudK=k;
  if(G){$('gT').innerHTML=`納品 ${['一','二','三','四','五'][goal]}　${IT[G.it].n} ${goalN} / ${G.n}`;$('gbar').firstChild.style.width=goalN/G.n*100+'%'}
  else{const n=rateLog.filter(r=>r[1]==='doll').length;$('gT').innerHTML=`工房完成　絡繰人形 毎分 ${n}体`;$('gbar').firstChild.style.width='100%'}
  $('hint').textContent=hintTx();
  $('stock').innerHTML=ORDER.filter(i=>(stock[i]|0)>0).map(i=>`<span><i style="background:${IT[i].c}"></i>${IT[i].n} ${stock[i]}</span>`).join('')}
function hintTx(){const has=t=>ents.some(e=>e.t===t);
  if(goal===0){if(!ents.some(e=>e.t==='drill'&&ore[idx(e.x,e.y)]==='iore'))return'① 「掘」を選び、青い鉄鉱の上に採掘機を置こう。矢印が出口。';if(!has('furn'))return'② 採掘機の矢印の先に「炉」を置こう。鉄鉱が鉄板になる。';if(!made.iplate)return'③ 「帯」を選び、炉の矢印の先から本陣まで指でなぞってベルトを引こう。';return'鉄板が届いた。採掘機と炉を増やせば早くなる。'}
  if(goal===1)return has('asm')?'組立機「歯車」に鉄板を入れ、出口から本陣へ。':'組立機が解けた。鉄板のベルトを組立機へ入れて「歯車」を作ろう。';
  if(goal===2)return'橙の銅鉱→炉→銅板→組立機「銅線」。銅線3と鉄板1を組立機「基板」へ。';
  if(goal===3)return'歯車2と基板2を組立機「機構」へ。流れが詰まる所（赤い「詰」）を直そう。';
  if(goal===4)return'灰の石→炉→煉瓦。機構1・煉瓦3・歯車2を組立機「絡繰人形」へ。';
  return'自由に工房を広げよう。毎分の人形の数を伸ばせるか。'}
onGoal=(w,G)=>{hudK='';barUI();recsUI();saveGame();if(w){const r=loadRec();if(!r.best||T<r.best)r.best=Math.round(T);saveRec(r);$('winS').textContent=`野原に工房を組み、十体の絡繰人形を作り上げた。かかった時間 ${fmtT(T)}。このまま工房を広げ続けることもできる。`;$('rec').textContent=recText();setTimeout(()=>show('sWin'),700)}
  else toast(`${IT[G.it].n}を納めた`,`解けた: ${G.msg}`,3)};
function begin(fresh){initAudio();if(fresh){newGame(R()*1e9|0)}else if(!loadGame())newGame(R()*1e9|0);tool='hand';selE=null;ZM=W<600?.68:1.05;camX=(HX+1.5)*40;camY=(HY+1.5)*40+(W<H?60:0);hudK='';show(null);barUI();recsUI();hud()}
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow')}
$('new').onclick=()=>{const r=loadRec();if(localStorage.getItem('karakuri_save')&&!confirmNew())return;if(!r.seen){r.seen=1;saveRec(r);openHow(()=>begin(true))}else begin(true)};
let newArmed=0;function confirmNew(){if(performance.now()-newArmed<3000)return true;newArmed=performance.now();$('new').textContent='もう一度押すと最初から';setTimeout(()=>$('new').textContent='新しい野原',3000);return false}
$('cont').onclick=()=>begin(false);$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('keep').onclick=()=>{show(null);state='play'};$('winTitle').onclick=()=>{saveGame();state='title';titleShow()};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('spd').onclick=()=>{spd=spd===1?2:spd===2?4:1;$('spd').textContent='×'+spd;sfx.tap()};
function titleShow(){$('cont').style.display=localStorage.getItem('karakuri_save')?'':'none';$('rec').textContent=recText();show('sTitle')}
// ============ 入力 ============
const PTS=new Map();let drag=null,pinch=null;
const tileAt=(sx,sy)=>({x:Math.floor(sx2w(sx)/40),y:Math.floor(sy2w(sy)/40)});
function act(tx,ty,first){if(tool==='belt'){const r=place('belt',tx,ty,rot);if(r==='ok'||r==='rot')sfx.belt();else if(first&&r!=='×'){toast(r,'ベルトは鉄板1',1.4);sfx.no()}}
  else if(tool==='remove'){if(remove(tx,ty))sfx.del()}
  else if(BLD[tool]){const r=place(tool,tx,ty,rot,recSel);if(r==='ok'){sfx.put();onFloat(tx*40+20,ty*40,'−'+costTx(BLD[tool].cost),'#ffd8a0')}else if(r!=='×'){toast(r,r==='材料が足りない'?`${BLD[tool].n}: ${costTx(BLD[tool].cost)}`:'',1.6);sfx.no()}else sfx.no()}}
function tapHand(tx,ty){const o=occAt(tx,ty);if(o){selE=o;sfx.tap();infoUI();return}selE=null;infoUI();if(inMap(tx,ty)&&ore[idx(tx,ty)]){const it=ore[idx(tx,ty)];stock[it]=(stock[it]||0)+1;sfx.mine();onFloat(tx*40+20,ty*40+10,'+1 '+IT[it].n,IT[it].c)}}
cv.addEventListener('pointerdown',e=>{if(state!=='play')return;initAudio();cv.setPointerCapture(e.pointerId);PTS.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(PTS.size===2){const [a,b]=[...PTS.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,z:ZM,cx:camX,cy:camY};drag=null;return}
  const t=tileAt(e.clientX,e.clientY);drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,cx:camX,cy:camY,moved:false,t0:performance.now(),last:t,mode:tool==='belt'||tool==='remove'?'paint':'pan',painted:false};
  if(drag.mode==='paint'&&tool==='remove'){act(t.x,t.y,true);drag.painted=true}});
cv.addEventListener('pointermove',e=>{hover=tileAt(e.clientX,e.clientY);if(!PTS.has(e.pointerId))return;PTS.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&PTS.size>=2){const [a,b]=[...PTS.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;ZM=clamp(pinch.z*d/pinch.d,.35,2.4);camX=pinch.cx-(mx-pinch.mx)/ZM;camY=pinch.cy-(my-pinch.my)/ZM;clampCam();return}
  if(!drag||drag.id!==e.pointerId)return;const mv=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);if(mv>8)drag.moved=true;
  if(drag.mode==='pan'){if(drag.moved){camX=drag.cx-(e.clientX-drag.sx)/ZM;camY=drag.cy-(e.clientY-drag.sy)/ZM;clampCam()}return}
  const t=tileAt(e.clientX,e.clientY);if(t.x===drag.last.x&&t.y===drag.last.y)return;
  // 飛んだマスを一つずつ埋める
  let {x,y}=drag.last;let guard=0;while((x!==t.x||y!==t.y)&&guard++<60){const dx=t.x-x,dy=t.y-y;let d;if(Math.abs(dx)>=Math.abs(dy)){d=dx>0?1:3}else{d=dy>0?2:0}
    if(tool==='belt'){if(!drag.painted){place('belt',x,y,d);drag.painted=true}else{const o=occAt(x,y);if(o&&o.t==='belt')o.d=d}rot=d}
    x+=DIRS[d][0];y+=DIRS[d][1];act(x,y,false)}
  drag.last={x:t.x,y:t.y};barUI()});
const pup=e=>{if(!PTS.has(e.pointerId))return;PTS.delete(e.pointerId);if(pinch){if(PTS.size<2)pinch=null;drag=null;return}
  if(drag&&drag.id===e.pointerId){if(!drag.moved){const t=tileAt(e.clientX,e.clientY);if(tool==='hand')tapHand(t.x,t.y);else if(!(tool==='remove'&&drag.painted))act(t.x,t.y,true)}drag=null}};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);cv.addEventListener('pointerleave',()=>{hover=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const wx0=sx2w(e.clientX),wy0=sy2w(e.clientY);ZM=clamp(ZM*Math.exp(-e.deltaY*.0015),.35,2.4);camX=wx0-(e.clientX-W/2)/ZM;camY=wy0-(e.clientY-H/2)/ZM;clampCam()},{passive:false});
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(state!=='play')return;const n=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(e.code);
  if(n>=0){const id=TOOLS[n][0];if(!BLD[id]||unBld.has(id)){tool=id;selE=null;infoUI();barUI();recsUI()}}if(e.code==='KeyR'){rot=(rot+1)%4;sfx.rot();barUI()}if(e.code==='Escape'){tool='hand';selE=null;infoUI();barUI();recsUI()}
  const pan=200/ZM;if(e.code==='KeyW'||e.code==='ArrowUp')camY-=pan*.3;if(e.code==='KeyS'||e.code==='ArrowDown')camY+=pan*.3;if(e.code==='KeyA'||e.code==='ArrowLeft')camX-=pan*.3;if(e.code==='KeyD'||e.code==='ArrowRight')camX+=pan*.3;clampCam()});
// ============ ループ ============
let last=performance.now(),acc=0,saveT=0,infoT=0;
function step(dt){sim(dt)}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-last)/1000)||0;last=t;
  if(state==='play'){acc+=dt*spd;let k=0;while(acc>=1/30&&k++<40){step(1/30);acc-=1/30}if(k>=40)acc=0;saveT+=dt;if(saveT>8){saveT=0;saveGame()}hud();infoT+=dt;if(selE&&infoT>.5){infoT=0;if(!ents.includes(selE)&&selE.t!=='hub')selE=null;if(document.activeElement?.closest?.('#info')==null)infoUI()}}
  else if(state==='title'){camX+=dt*14;if(camX>MW*40-200)camX=200;T+=dt*.3}
  for(const f of floats)f.life-=dt*.8;floats=floats.filter(f=>f.life>0);render()}
addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});addEventListener('pagehide',saveGame);
// タイトル背景の見本工房
function demo(){genMap(77);stock={iplate:999,gear:999,stone:999};unBld=new Set(Object.keys(BLD));unRec=new Set(Object.keys(REC));const ir=[];for(let i=0;i<MW*MH;i++)if(ore[i]==='iore')ir.push(i);
  for(const i of ir.slice(0,6)){const x=i%MW,y=i/MW|0;place('drill',x,y,1)}ZM=1;camX=(HX+1.5)*40;camY=(HY+1.5)*40;for(let k=0;k<200;k++)sim(1/30)}
demo();resize();titleShow();requestAnimationFrame(frame);
window.__kr={get state(){return state},get ents(){return ents},get stock(){return stock},get goal(){return goal},get goalN(){return goalN},get T(){return T},get ore(){return ore},get made(){return made},MW,MH,HX,HY,place,remove,sim,newGame,begin,setRec,occAt,idx,show,get won(){return won},set tool(v){tool=v;barUI();recsUI()},set rot(v){rot=v},hintTx,dev(){GOALS.forEach(G=>{if(G.un.bld)unBld.add(G.un.bld);(G.un.rec||[]).forEach(r=>unRec.add(r))})}};
}
