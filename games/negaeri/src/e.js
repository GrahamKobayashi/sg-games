// ============ 入力 ============
const K={};let mx=0,my=0,mouseT=-99,touchMode=false;const joy={id:null,ox:0,oy:0,x:0,y:0};
addEventListener('keydown',e=>{K[e.code]=true;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='KeyM')setMute(!muted);
  if((e.code==='Escape'||e.code==='KeyP')){if(state==='play')pause(true);else if(state==='pause')pause(false)}
  if(state==='play'&&(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight'))dash();
  if(state==='level'&&/^Digit[1-3]$/.test(e.code))pick(+e.code.slice(5)-1);
  if(state==='shrine'&&/^Digit[0-3]$/.test(e.code)){const b=$('banBtns').querySelector(`[data-k="${e.code.slice(5)}"]`);if(b)b.click()}
  
});
addEventListener('keyup',e=>{K[e.code]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;if(state==='play')pause(true)});
cv.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;mouseT=T;touchMode=false;document.body.classList.remove('touch')});
cv.addEventListener('mousedown',e=>{mx=e.clientX;my=e.clientY;mouseT=T;if(e.button===2&&state==='play')dash()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('touchstart',e=>{e.preventDefault();touchMode=true;document.body.classList.add('touch');for(const t of e.changedTouches)if(joy.id===null){joy.id=t.identifier;joy.ox=joy.x=t.clientX;joy.oy=joy.y=t.clientY}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===joy.id){joy.x=t.clientX;joy.y=t.clientY}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)if(t.identifier===joy.id)joy.id=null};
cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
$('dashBtn').addEventListener('touchstart',e=>{e.preventDefault();if(state==='play')dash()},{passive:false});
$('dashBtn').addEventListener('click',()=>{if(state==='play')dash()});
$('mute').addEventListener('click',()=>{initAudio();setMute(!muted)});
$('start').addEventListener('click',()=>{daily=false;start()});$('daily').addEventListener('click',()=>{daily=true;start()});$('again').addEventListener('click',start);$('resume').addEventListener('click',()=>pause(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause(true)});

// ============ 流れ ============

$('rvGo').addEventListener('click',afterReveal);
$('copy').addEventListener('click',()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)});

// ============ 流れ ============
const SCR=['sTitle','sLevel','sPause','sEnd','sShrine','sReveal'];
function show(id){if(id){$('banner').classList.remove('on');bannerT=0}for(const s of SCR)$(s).classList.toggle('on',s===id);$('hud').classList.toggle('on',id!=='sTitle'&&id!=='sEnd')}
function start(){initAudio();reset();state='play';show(null);$('boss').style.display='none';$('log').innerHTML='';
  for(let i=0;i<14;i++)part(PB,{x:(R()-.5)*30,y:(R()-.5)*30,vx:(R()-.5)*200,vy:(R()-.5)*200,life:.8,c:G_WARM,s:10});
  banner(daily?'今夜の道':'夜道を行く','仲間の一人は、夜に通じている',3.2)}
function pause(p){state=p?'pause':'play';show(p?'sPause':null);if(p)setTimeout(()=>$('resume').focus(),30)}
function loadRec(){try{return JSON.parse(localStorage.getItem('negaeri_v1')||'{}')}catch(e){return{}}}
function saveRec(r){try{localStorage.setItem('negaeri_v1',JSON.stringify(r))}catch(e){}}
function bestText(){const r=loadRec();if(!r.runs)return '';return `${r.runs} 夜　夜明け ${r.wins||0}　看破 ${r.found||0}`+(r.best?`　最多 ${r.best} 体`:'')}
$('best').textContent=bestText();
const fmt=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function finish(win){
  state='end';show('sEnd');const t=AL[traitor];
  $('endT').textContent=win?'夜が明けた':'夜に呑まれた';
  const found=t.banished,who=`<b style="color:rgb(${t.d.rgb})">${t.d.n}</b>`;
  $('endS').innerHTML=(win?'東の空が白み、鬼どもは朝露に溶けた。':'灯が地に落ち、百鬼の列があなたを越えていった。')+
    (found?`夜に通じていたのは${who}。あなたは見抜いていた。`:betrayed?`裏切ったのは${who}だった。`:`夜に通じていたのは${who}だった。`)+(bossDone?' 寝返りの鬼も祓った。':'');
  $('eTime').textContent=fmt(gt);$('eKill').textContent=kills;$('eLv').textContent=kn(lvl);
  const r=loadRec();const dk='d'+dayNo,first=daily&&!r[dk];
  r.runs=(r.runs||0)+1;if(win)r.wins=(r.wins||0)+1;if(found)r.found=(r.found||0)+1;r.best=Math.max(r.best||0,kills);if(first)r[dk]=1;saveRec(r);
  while(shrineRes.length<3)shrineRes.push('⬛');
  const d=new Date();$('shareTx').textContent=`寝返り ${daily?'今夜の道 '+(d.getMonth()+1)+'/'+d.getDate()+(first?'':'（再）'):'夜道'}\n祠 ${shrineRes.join('')}\n${win?'☀ 夜明け':'💀 '+fmt(gt)}${bossDone?' ⚔ 鬼祓い':''}\n👹 ${kills}  位階 ${lvl}`;
  $('best2').textContent=bestText();$('best').textContent=bestText();setTimeout(()=>$('again').focus(),50)}
// 位階が上がる：自分の力か、仲間に託すか
function levelUp(){
  state='level';sfx.level();
  let pool=UPS.filter(u=>lv(u.id)<u.m);
  const ch=[];
  const al=AL.filter(a=>!a.gone&&lv('a'+a.i)<4);
  if(al.length&&R()<.55){const a=al[R()*al.length|0];ch.push({id:'a'+a.i,k:a.d.k,n:a.d.n+'に託す',d:a.d.line,m:4,ally:a})}
  while(ch.length<3&&pool.length){const i=R()*pool.length|0;ch.push(pool[i]);pool.splice(i,1)}
  if(!ch.length)ch.push({id:'heal',k:'癒',n:'一息',d:'命を 40 満たす',m:99});
  ch.sort(()=>R()-.5);
  $('cards').innerHTML=ch.map((u,i)=>{const l=lv(u.id),hint=SYN.filter(s=>!synGot[s.id]&&s.req.toString().includes(`'${u.id}'`)).length;
    return `<button class="card${u.ally?' syn':''}" data-i="${i}"><div class="k">${u.k}</div><div class="n">${u.n}</div><div class="d">${u.d}</div><div class="p">${u.m<99?'●'.repeat(l+1)+'○'.repeat(u.m-l-1):''}</div>${hint?'<div class="who">合わせ技の気配</div>':''}<div class="h">${i+1}</div></button>`}).join('');
  $('cards').cur=ch;[...$('cards').children].forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.i)));
  show('sLevel');setTimeout(()=>{const f=$('cards').firstChild;if(f&&!touchMode)f.focus()},40);
}
function pick(i){const u=($('cards').cur||[])[i];if(!u||state!=='level')return;ups[u.id]=lv(u.id)+1;
  switch(u.id){case'rate':S.rate*=.85;break;case'multi':S.multi++;break;case'pierce':S.pierce++;break;case'dmg':S.dmg*=1.3;break;case'speed':S.spd*=1.1;break;
    case'vessel':P.max+=25;P.hp=P.max;break;case'orbit':S.orbit++;break;case'chain':S.chain++;break;case'burst':S.burst++;break;case'magnet':S.magnet*=1.45;break;
    case'regen':S.regen+=.6;break;case'dash':S.dashCd*=.8;S.dashWave++;break;case'heal':P.hp=Math.min(P.max,P.hp+40);break}
  if(u.ally){const a=u.ally;a.pw*=a.i===0?1.3:1.12;a.mhp+=15;a.hp=a.mhp;sparks(a.x,a.y,20,glow(...a.d.rgb),240)}
  P.hp=Math.min(P.max,P.hp+6);
  state='play';show(null);pending--;
  for(let k=0;k<24;k++){const a=k/24*TAU;part(PB,{x:P.x,y:P.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:.6,c:G_HOT,s:8})}
  FL.push({x:P.x,y:P.y,r:420,a:.9,life:.5,max:.5});
  for(const s of SYN)if(!synGot[s.id]&&s.req()){synGot[s.id]=1;if(s.ap)s.ap();sfx.syn();banner(`合わせ技「${s.n}」`,s.d,3.2);FL.push({x:P.x,y:P.y,r:700,a:1,life:.8,max:.8});break}
}
// 祠：見たものの帳と追放
function openShrine(){const s=SH;SH=null;state='shrine';sfx.bell();
  if(traitorOut){P.hp=P.max;for(const a of AL)if(!a.gone){a.hp=a.mhp;a.down=0}shrineRes[s.i]='・';shrineI++;stage=Math.max(stage,Math.min(2,shrineI));
    $('shT').textContent=['一','二','三'][s.i]+'の祠';$('shS').textContent='夜に通じた者はもういない。祈りが命を満たした。';$('jt').innerHTML='';
    $('banBtns').innerHTML='<button class="btn go" data-k="0">進む</button>';$('banBtns').firstChild.onclick=()=>{state='play';show(null);pending++};show('sShrine');setTimeout(()=>$('banBtns').firstChild.focus(),40);return}
  $('shT').textContent=['一','二','三'][s.i]+'の祠';
  $('shS').textContent=s.i===0?'祠の灯が、あなたの見たものを映す。夜に通じた者がいるなら、ここで追い払える。':s.i===1?'夜が深まり、兆しは濃くなった。まだ迷うなら、見送るのも手だ。':'最後の祠。これを逃せば、裏切りは止められない。';
  const ks=['steal','pass','ff','away','call'];
  $('jt').innerHTML='<tr><th></th><th>魂を<br>掠める</th><th>鬼が<br>素通り</th><th>誤って<br>射る</th><th>闇へ<br>離れる</th><th>鬼を<br>呼ぶ</th></tr>'+
    AL.map(a=>`<tr class="${a.gone?'gone':''}"><td class="n"><span style="background:rgb(${a.d.rgb})"></span>${a.d.n}${a.gone?'<small style="font-size:11px;color:var(--dim)"> 追放（人）</small>':''}</td>${ks.map(k=>`<td><b class="${a.cnt[k]?'':'z'}">${a.cnt[k]}</b></td>`).join('')}</tr>`).join('');
  const bb=AL.filter(a=>!a.gone).map(a=>`<button class="btn x" data-k="${a.i+1}" data-a="${a.i}">${a.d.n}を追放する</button>`).join('')+`<button class="btn" data-k="0" data-a="-1">誰も追わない</button>`;
  $('banBtns').innerHTML=bb;[...$('banBtns').children].forEach(b=>b.onclick=()=>banish(+b.dataset.a,s.i));
  show('sShrine');setTimeout(()=>{const f=$('banBtns').lastChild;if(f&&!touchMode)f.focus()},40)}
let revealNext=null;
function banish(i,si){shrineI++;stage=Math.max(stage,Math.min(2,shrineI));
  if(i<0){shrineRes[si]='⬛';state='play';show(null);return}
  const a=AL[i];a.gone=true;a.banished=true;a.leaveT=2.5;const an=Math.atan2(a.y-P.y,a.x-P.x);a.vx=Math.cos(an)*90;a.vy=Math.sin(an)*90;a.mode='gone';
  for(let k=0;k<5;k++)if(synGot[SYN[k]?.id]&&SYN[k].ally===i){} // 合わせ技はその仲間と共に失われる（syn() が判定）
  if(a.traitor){traitorOut=true;a.revealed=true;shrineRes[si]='🏮';sfx.reveal();
    $('rvT').textContent='正体見たり';$('rvS').innerHTML=`<b style="color:rgb(${a.d.rgb})">${a.d.n}</b>の提灯が紫に燃え上がった。<br>「……気づいたか。だが夜は長いぞ」<br>${a.d.n}は闇へ消えた。周りの鬼が祓われ、力が満ちる。`;
    revealNext=()=>{for(const e of E)if(e.type!=='oni')kill(e,true);E=E.filter(e=>!e.dead);P.hp=P.max;pending++;FL.push({x:P.x,y:P.y,r:900,a:1,life:1,max:1});for(let k=0;k<40;k++){const q=R()*TAU;part(PB,{x:a.x,y:a.y,vx:Math.cos(q)*260,vy:Math.sin(q)*260,life:.9,c:G_VIO,s:12})}}}
  else{shrineRes[si]='💧';sfx.wrong();stage=Math.min(2,stage+1);
    $('rvT').textContent=`${a.d.n}は人だった`;$('rvS').innerHTML=`「……そうか。達者でな」<br><b style="color:rgb(${a.d.rgb})">${a.d.n}</b>は振り返らずに去った。<br>夜の気配が濃くなる。残る二人のどちらかが、まだ夜に通じている。`;
    revealNext=()=>{}}
  state='reveal';show('sReveal');setTimeout(()=>$('rvGo').focus(),40)}
function afterReveal(){if(state!=='reveal')return;state='play';show(null);if(revealNext)revealNext();revealNext=null}

// ============ ループ ============
let last=performance.now();
function frame(t){requestAnimationFrame(frame);const rdt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='play'||state==='dying'||state==='dawn'){let dt=rdt*timeScale;if(hs>0){hs-=rdt;dt=0}if(dt>0)update(dt)}
  else if(state==='title'){T+=rdt;P.walk+=rdt*.5;P.aim=Math.sin(T*.4)*.8;camX=Math.sin(T*.05)*60;camY=Math.cos(T*.04)*40-30;for(const a of AL){a.walk+=rdt*.5;a.face=Math.sin(T*.3+a.i)}}
  if(state!=='title')updateCam(rdt);fireflies(rdt);
  render(rdt);if(state!=='title')hud()}
GROUND=makeGround();GPAT=g.createPattern(GROUND,'repeat');for(let i=0;i<4;i++)CAN.push(makeCanopy(i+1));
reset();
requestAnimationFrame(frame);
// 検証用フック
window.__ng={get state(){return state},get P(){return P},get E(){return E},get AL(){return AL},get gt(){return gt},set gt(v){gt=v},get lvl(){return lvl},get stage(){return stage},get SH(){return SH},get traitor(){return traitor},get boss(){return boss},get kills(){return kills},get shrineRes(){return shrineRes},get synGot(){return synGot},get stolen(){return stolen},
  pick,start,banish,afterReveal,set FAST(v){FAST=v},set daily(v){daily=v},set bot(f){botMove=f},step(dt){update(dt);updateCam(dt)},get real(){return AL.map(a=>a.real)},
  nearSoul(){let n=null,d=1e9;for(const x of X){const q=(x.x-P.x)**2+(x.y-P.y)**2;if(q<d){d=q;n=x}}if(!n)return null;const l=Math.sqrt(d)||1;return[(n.x-P.x)/l,(n.y-P.y)/l,l]}};
}
