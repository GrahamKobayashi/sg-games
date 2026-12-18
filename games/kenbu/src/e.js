// ===== 効果音 =====
function sfx(k,v=1,rate=1){if(G.sim!=null||!AC||!SFXB||AC.state!=='running')return;const s=AC.createBufferSource();s.buffer=SFXB[k];s.playbackRate.value=rate;const g=AC.createGain();g.gain.value=v;s.connect(g);g.connect(SFX);s.start()}
function sfxSlash(j){const sc=G.song?G.song.scale:SCALES.yo,l=Math.max(0,POSE.d);
 sfx('swish',j&&j!=='m'?.5:.3,j==='p'?1.15:1);
 if(j==='p'||j==='g'||j==='b')sfx('ting',j==='p'?.32:.2,Math.pow(2,(sc[[0,2,3,4][l]]-12)/12)*(j==='p'?1:.94))}
function sfxPop(){sfx('don',.18,1.7)}

// ===== 画面 =====
function show(id){$$('.ov').forEach(o=>o.classList.toggle('on',o.id===id))}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}
const NUMK=['一','二','三','四','五','六'],DIFN=['易','普','難'];
let DIFF=1;
function sprIcon(k,size=54){const c=mkCan(size*DPR,size*DPR),x=c.getContext('2d');c.style.width=size+'px';c.style.height=size+'px';const s=SPR[k];x.drawImage(s.c,0,0,c.width,c.height);return c}
function learnBox(list){const box=document.createElement('div');for(const [k,txt] of list){const d=document.createElement('div');d.className='learn';d.appendChild(sprIcon(k));const t=document.createElement('div');t.innerHTML=`<b>${KINDNAME[k]}</b><span>${txt}</span>`;d.appendChild(t);box.appendChild(d)}return box}
const ALLLEARN={};NIGHTS.forEach(n=>n.learn.forEach(([k,t])=>ALLLEARN[k]=t));ALLLEARN.armor2=ALLLEARN.armor;
function heldHtml(){const b=G.run?G.run.bless:{};return BLESS.filter(x=>b[x.id]).map(x=>`<i title="${x.name}">${x.k}${b[x.id]>1?'<sub>'+b[x.id]+'</sub>':''}</i>`).join('')}
function titleRecs(){const d=today();const L=[];
 for(let i=0;i<3;i++)if(SV.best[i])L.push(`旅（${DIFN[i]}）最高 <b>${fmt(SV.best[i])}</b>　${SV.clear[i]?'踏破'+SV.clear[i]+'回':'第'+NUMK[Math.max(0,SV.reach[i]-1)]+'夜まで'}`);
 const dl=[0,1,2].map(i=>SV.daily[d+':'+i]?`${DIFN[i]} <b>${fmt(SV.daily[d+':'+i])}</b>`:'').filter(Boolean);
 if(dl.length)L.push('今日の一曲　'+dl.join('　'));
 $('#recs').innerHTML=L.join('<br>')||'まだ記録はありません';
 $('#dailyS').textContent=`${d}　日替わりの一曲で腕比べ`}
function toTitle(){stopSong();G.mode='title';G.run=null;G.ns=null;G.song=null;G.buf=null;G.titleNight=Math.floor(Math.random()*6);$('#hud').classList.remove('on');$('#okB').classList.remove('on');drawBg(G.titleNight);titleRecs();show('title')}
function stopSong(){if(G.src){try{G.src.stop()}catch(e){}G.src.disconnect();G.src=null}if(AC&&AC.state==='suspended')AC.resume()}

// ===== 流れ =====
function dailyNight(d){return hstr('n'+d)%6}
function prepSong(run,ni){const daily=run.kind==='daily';const song=compose((run.seed+ni*7919)>>>0,ni,run.diff,daily);return{song,p:renderSong(song).then(buf=>({song,buf}))}}
function startRun(diff){audio();G.run={kind:'run',diff,night:0,life:100,score:0,res:[],bless:{},seed:(Math.random()*4294967296)>>>0};SV.plays++;save();goNight()}
function startDaily(diff){audio();const d=today();G.run={kind:'daily',diff,night:0,life:100,score:0,res:[],bless:{},seed:hstr('kenbu'+d+':'+diff),date:d};goNight()}
function startPrac(ni,diff){audio();G.run={kind:'prac',diff,night:ni,life:100,score:0,res:[],bless:{},seed:(Math.random()*4294967296)>>>0};goNight()}
async function goNight(){
 const run=G.run,ni=run.kind==='daily'?dailyNight(run.date):run.night;
 stopSong();G.mode='card';G.ns=null;G.buf=null;
 let pre=G.pre&&G.pre.run===run&&G.pre.ni===ni?G.pre:null;G.pre=null;if(!pre)pre=prepSong(run,ni);
 G.song=pre.song;drawBg(ni);
 if(run.kind==='run')SV.reach[run.diff]=Math.max(SV.reach[run.diff],ni+1),save();
 const N=NIGHTS[ni];
 $('#ncNo').textContent=run.kind==='daily'?'今日の一曲　'+run.date:run.kind==='prac'?'稽古　第'+NUMK[ni]+'夜':'第'+NUMK[ni]+'夜';
 $('#ncNm').textContent=N.name;$('#ncSb').textContent=N.sub+'　・　主 '+N.master+'　・　'+DIFN[run.diff];
 $('#ncSong').textContent=`♪ 「${G.song.title}」　${G.song.bpm} BPM`;
 const L=$('#ncLearn');L.innerHTML='';
 let learn=N.learn;if(run.kind!=='run'){learn=G.song.types.filter(k=>ALLLEARN[k]).map(k=>[k,ALLLEARN[k]]);if(run.kind==='prac'&&ni===0)learn=N.learn}
 if(run.kind==='run'&&ni===0||learn.length&&run.kind!=='run'&&ni<2)L.appendChild(learnBox(learn));else if(learn.length)L.appendChild(learnBox(learn));
 if(run.kind==='run'&&ni>0)L.insertAdjacentHTML('beforeend',`<p class="small">命 ${Math.ceil(run.life)} ／ 100　　得点 ${fmt(run.score)}</p>`);
 $('#ncHeld').innerHTML=heldHtml();
 const go=$('#ncGo');go.disabled=true;$('#ncLd').textContent='曲を仕立てています…';show('nc');
 try{const {buf}=await pre.p;if(G.run!==run||G.song!==pre.song)return;G.buf=buf;go.disabled=false;$('#ncLd').textContent='拍子木の合図のあと、妖が来ます'}
 catch(e){$('#ncLd').textContent='音の準備に失敗しました: '+e.message}}
function beginPlay(){
 if(G.mode!=='card'||!G.buf)return;audio();if(AC.state!=='running')AC.resume();
 show(null);$('#hud').classList.add('on');
 const N=NIGHTS[G.song.ni];$('#hn').innerHTML=`${G.run.kind==='daily'?'今日の一曲':N.name}<small>${G.song.title}・${DIFN[G.run.diff]}</small>`;
 G.ns=newNight(G.song);FX=[];TXT=[];HALF=[];SLASH=[];ROCK=[];FLASH=null;hudS=-1;
 const src=AC.createBufferSource();src.buffer=G.buf;src.connect(MUSF);MUSF.frequency.cancelScheduledValues(0);MUSF.frequency.value=20000;
 G.startAt=AC.currentTime+.3;src.start(G.startAt);G.src=src;G.clk=null;_cp=-.3;G.mode='play';G.paused=false;
 if(N.fx==='hanabi')scheduleHanabi()}
function scheduleHanabi(){const song=G.song;if(!song||NIGHTS[song.ni].fx!=='hanabi')return;
 const tick=()=>{if(G.mode!=='play'||G.song!==song)return;if(!G.paused){const b=song.bars.find(b=>_cp>=b.t&&_cp<b.t+song.BAR);if(b&&(b.sec==='C'||b.sec==='C2'||b.sec==='end')&&b!==tick.last){tick.last=b;hanabi();if(Math.random()<.6)setTimeout(hanabi,song.beat*2000)}else if(b&&b!==tick.last&&b.i%4===0){tick.last=b;hanabi()}}setTimeout(tick,100)};tick()}
function finishNight(){const S=G.ns;if(S.end)return;S.end=true;G.mode='done';if(G.sim!=null){const r=resultOf(S);G.run.res.push(r);G.run.score+=r.score;return}$('#okB').classList.remove('on');
 const res=resultOf(S);G.run.res.push(res);G.run.score+=res.score;
 if(G.run.kind==='run'&&G.run.night<5){const nn=G.run.night+1;G.pre={run:G.run,ni:nn,...prepSong(G.run,nn)}}
 setTimeout(()=>showResult(res),700)}
function failNight(){const S=G.ns;S.end=true;G.mode='done';if(G.sim!=null){const r=resultOf(S);G.run.res.push(r);G.run.score+=r.score;return}$('#okB').classList.remove('on');
 if(G.src&&AC){const t=AC.currentTime;G.src.playbackRate.setValueAtTime(1,t);G.src.playbackRate.linearRampToValueAtTime(.2,t+1.6);MUSF.frequency.setValueAtTime(20000,t);MUSF.frequency.exponentialRampToValueAtTime(250,t+1.6);const s=G.src;setTimeout(()=>{if(G.src===s)stopSong()},1700)}
 FLASH={c:'rgba(120,0,0,',t:G.t,d:1.5};sfx('thud',1,.6);
 const res=resultOf(S);G.run.res.push(res);G.run.score+=res.score;setTimeout(()=>showResult(res),1800)}
const RCOL={'極':'#ffd76a','秀':'#ff8a5a','優':'#f4efe0','良':'#a8c8e8','可':'#8a9ab0','拙':'#6a6a7a','敗':'#ff4a3a'};
function showResult(res){
 if(G.mode!=='done')return;G.mode='result';$('#hud').classList.remove('on');stopSong();
 const run=G.run,N=NIGHTS[res.ni];let tend='';
 if(res.early+res.late>=8){if(res.early>res.late*1.8)tend='早めに斬りがち。設定の「判定のずれ」を−に。';else if(res.late>res.early*1.8)tend='遅めに斬りがち。設定の「判定のずれ」を＋に。'}
 let h=`<div class="no small">${run.kind==='daily'?'今日の一曲':run.kind==='prac'?'稽古':'第'+NUMK[res.ni]+'夜'}　${N.name}　「${res.title}」</div>
 <div class="rank" style="color:${RCOL[res.rank]}">${res.rank}</div>
 <div class="big">${fmt(res.score)}</div><div class="small">${res.dead?'力尽きた':res.full?'全斬（斬り損じなし）':''}</div>
 <div class="bars"><span>極</span><span></span><b>${res.cnt.p}</b><span>良</span><span></span><b>${res.cnt.g}</b><span>可</span><span></span><b>${res.cnt.b}</b><span>斬損</span><span></span><b>${res.miss}</b>
 <span>最大連</span><span></span><b>${res.maxc}</b><span>精度</span><span></span><b>${(res.acc*100).toFixed(1)}%</b>${res.avoided?`<span>見切</span><span></span><b>${res.avoided}</b>`:''}
 <span>主 ${N.master}</span><span></span><b>${res.boss?'討伐 +'+fmt(res.bossBonus):'取り逃がし'}</b></div>${tend?`<p class="small">${tend}</p>`:''}`;
 if(run.kind==='run'){
  if(!res.dead&&run.night<5)h+=`<button class="btn main" id="rNext">加護を選ぶ<small>命が15戻る</small></button>`;
  else h+=`<button class="btn main" id="rFin">旅の結末へ</button>`;
  h+=`<p class="small">旅の得点 ${fmt(run.score)}</p>`}
 else if(run.kind==='daily'){const key=run.date+':'+run.diff;const prev=SV.daily[key]||0;if(res.score>prev){SV.daily[key]=res.score;save();h+=`<p class="small" style="color:var(--gold)">今日の記録を更新</p>`}else h+=`<p class="small">今日の記録 ${fmt(prev)}</p>`;
  h+=`<button class="btn main" id="rCopy">結果をコピー</button><div class="row"><button class="btn" id="rAgain">もう一度</button><button class="btn" id="rTitle">表へ戻る</button></div>`}
 else h+=`<div class="row"><button class="btn main" id="rAgain">もう一度</button><button class="btn" id="rPrac">稽古へ戻る</button></div>`;
 $('#resIn').innerHTML=h;show('res');
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('rNext',showBless);on('rFin',()=>showFinal(!res.dead&&run.night>=5));on('rTitle',toTitle);on('rPrac',()=>{toTitle();openPrac()});
 on('rAgain',()=>{if(run.kind==='daily')startDaily(run.diff);else startPrac(run.night,run.diff)});
 on('rCopy',()=>copy(`剣舞 KENBU 今日の一曲 ${run.date}（${DIFN[run.diff]}）\n「${res.title}」 ${res.rank} ${(res.acc*100).toFixed(1)}% ${fmt(res.score)}点${res.full?' 全斬':''}`))}
function showBless(){
 const run=G.run;run.life=Math.min(100,run.life+15);const r=Math.random;
 let pool=BLESS.filter(b=>(run.bless[b.id]||0)<b.max&&b.id!=='iyashi');const opts=[];
 if(run.life<65)opts.push(BLESS[1]);
 while(opts.length<3&&pool.length){const i=Math.floor(r()*pool.length);opts.push(pool.splice(i,1)[0])}
 if(opts.length<3)opts.push(BLESS[1]);
 $('#blSub').textContent=`次は第${NUMK[run.night+1]}夜「${NIGHTS[run.night+1].name}」　命 ${Math.ceil(run.life)}／100`;
 const L=$('#blL');L.innerHTML='';for(const b of opts){const d=document.createElement('div');d.className='bc';const lv=run.bless[b.id]||0;
  d.innerHTML=`<div class="k">${b.k}</div><div><b>${b.name}${lv?'　'+'＋'.repeat(lv):''}</b><span>${b.d}</span></div>`;
  d.onclick=()=>{if(b.now)run.life=Math.min(100,run.life+40);else run.bless[b.id]=lv+1;sfx('kane',.5);run.night++;goNight()};L.appendChild(d)}
 $('#blHeld').innerHTML=heldHtml();show('bless')}
function showFinal(win){
 const run=G.run,d=run.diff;let rec=false;
 if(run.score>SV.best[d]){SV.best[d]=run.score;rec=true}if(win)SV.clear[d]++;save();
 const tr=[0,1,2,3,4,5].map(i=>{const r=run.res[i];return`<span class="${!r?'':r.dead?'x':r.rank==='極'||r.rank==='秀'?'c':'d'}">${r?r.rank:NUMK[i]}</span>`}).join('');
 const h=`<div class="no small">六夜の旅（${DIFN[d]}）</div><h2>${win?'六夜踏破':'第'+NUMK[run.res.length-1]+'夜に散る'}</h2><div class="trail">${tr}</div>
 <div class="big">${fmt(run.score)}</div>${rec?'<p class="small" style="color:var(--gold)">最高得点を更新</p>':`<p class="small">最高 ${fmt(SV.best[d])}</p>`}
 <div class="held">${heldHtml()}</div>
 <button class="btn main" id="fCopy">結果をコピー</button><div class="row"><button class="btn" id="fAgain">もう一度旅へ</button><button class="btn" id="fTitle">表へ戻る</button></div>`;
 $('#resIn').innerHTML=h;show('res');
 $('#fCopy').onclick=()=>copy(`剣舞 KENBU 六夜の旅（${DIFN[d]}）${win?'踏破':'第'+NUMK[run.res.length-1]+'夜まで'}\n${run.res.map(r=>r.rank).join(' ')}　${fmt(run.score)}点`);
 $('#fAgain').onclick=()=>startRun(d);$('#fTitle').onclick=toTitle}
function copy(s){const done=()=>toast('コピーしました');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(done,()=>fb());else fb();
 function fb(){const t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){toast(s)}t.remove()}}

// ===== 一時停止 =====
function pauseGame(){if(G.mode!=='play'||G.paused)return;G.paused=true;G.ns.pausePos=_cp;if(AC)AC.suspend();
 for(let l=0;l<4;l++)if(G.ns.holding[l]){}
 $('#pzInfo').textContent=G.run.kind==='run'?'やめると旅は終わります':'';$('#pzRetry').style.display=G.run.kind==='run'?'none':'';show('pause')}
function resumeGame(){show(null);const c=$('#cnt');let n=3;c.classList.add('on');c.textContent=n;
 const step=()=>{n--;if(n>0){c.textContent=n;setTimeout(step,450)}else{c.classList.remove('on');G.clk=null;if(AC)AC.resume().then(()=>{G.paused=false});else G.paused=false}};setTimeout(step,450)}

// ===== 入力 =====
// ホームポジション4列: ←=A/J ↑=S/K ↓=D/L →=F/;（左から ← ↑ ↓ →）
const KEYL={ArrowLeft:0,KeyA:0,KeyJ:0,ArrowUp:1,KeyS:1,KeyK:1,ArrowDown:3,KeyD:3,KeyL:3,ArrowRight:2,KeyF:2,Semicolon:2};
addEventListener('keydown',e=>{
 if(KEYL[e.code]!=null)G.kbd=1;
 if(CAL.on){if(!e.repeat)calTap(e.timeStamp);return}
 const l=KEYL[e.code];
 if(G.mode==='play'&&!G.paused){if(l!=null){e.preventDefault();if(!e.repeat)press(l,posAt(e.timeStamp));return}
  if(e.code==='Space'){e.preventDefault();useOkugi();return}if(e.code==='Escape'||e.code==='KeyP'){pauseGame();return}}
 if(G.mode==='play'&&G.paused&&(e.code==='Escape'||e.code==='Space')&&$('#pause').classList.contains('on')){e.preventDefault();resumeGame();return}
 if(G.mode==='card'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();beginPlay()}});
addEventListener('keyup',e=>{const l=KEYL[e.code];if(l!=null&&G.mode==='play'&&!G.paused)release(l,posAt(e.timeStamp))});
const PTR=new Map();
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')G.kbd=0;
 if(G.mode!=='play'||G.paused)return;e.preventDefault();
 const dx=e.clientX-CX,dy=e.clientY-CY;
 if(Math.hypot(dx,dy)<R*.9){if(G.ns.ki>=100)useOkugi();return}
 const l=Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:3);PTR.set(e.pointerId,l);press(l,posAt(e.timeStamp))});
const ptrUp=e=>{const l=PTR.get(e.pointerId);if(l==null)return;PTR.delete(e.pointerId);if(G.mode==='play'&&!G.paused)release(l,posAt(e.timeStamp))};
addEventListener('pointerup',ptrUp);addEventListener('pointercancel',ptrUp);
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
addEventListener('blur',()=>{if(G.mode==='play'&&!G.bot)pauseGame()});

// ===== 判定調整 =====
const CAL={on:false,beats:[],taps:[]};
function ctxAt(perf){const ts=AC.getOutputTimestamp?AC.getOutputTimestamp():null;if(ts&&ts.contextTime>0&&ts.performanceTime>0)return ts.contextTime+(perf-ts.performanceTime)/1000;return AC.currentTime-(AC.outputLatency||0)-(AC.baseLatency||0)-(performance.now()-perf)/1000}
function calibrate(){audio();if(AC.state!=='running')AC.resume();CAL.on=true;CAL.beats=[];CAL.taps=[];const t0=AC.currentTime+.6,sp=.5;
 for(let k=0;k<12;k++){const t=t0+k*sp;CAL.beats.push(t);const s=AC.createBufferSource();s.buffer=SFXB[k<4?'hyo':'ka'];const g=AC.createGain();g.gain.value=k<4?.6:.9;s.connect(g);g.connect(SFX);s.start(t)}
 $('#calInfo').textContent='4回の合図のあと、音に合わせて8回押してください（キーかタップ）';
 setTimeout(()=>{CAL.on=false;const offs=[];for(const tp of CAL.taps){let best=null;for(const b of CAL.beats.slice(4))if(best==null||Math.abs(tp-b)<Math.abs(tp-best))best=b;if(best!=null&&Math.abs(tp-best)<.22)offs.push(tp-best)}
  if(offs.length<4){$('#calInfo').textContent='うまく測れませんでした。もう一度どうぞ';return}
  offs.sort((a,b)=>a-b);const med=offs[offs.length>>1];SV.set.off=clamp(Math.round(med*100)*10,-200,200);save();updSets();$('#calInfo').textContent=`ずれ ${SV.set.off>0?'+':''}${SV.set.off}ms に合わせました（${offs.length}回）`},(.6+12*sp+.5)*1000)}
function calTap(ts){if(AC)CAL.taps.push(ctxAt(ts))}
$('#sets').addEventListener('pointerdown',e=>{if(CAL.on){e.preventDefault();calTap(e.timeStamp)}});

// ===== 設定 =====
function updSets(){$('#offV').textContent=(SV.set.off>0?'+':'')+SV.set.off+'ms';$('#spdV').textContent=SV.set.speed.toFixed(1);$('#bgmR').value=SV.set.bgm;$('#sfxR').value=SV.set.sfx;$('#shkB').textContent=SV.set.shake?'あり':'なし';$('#shkB').classList.toggle('on',!!SV.set.shake)}
$$('[data-o]').forEach(b=>b.onclick=()=>{SV.set.off=clamp(SV.set.off+ +b.dataset.o,-200,200);save();updSets()});
$$('[data-s]').forEach(b=>b.onclick=()=>{SV.set.speed=clamp(Math.round((SV.set.speed+ +b.dataset.s)*10)/10,.6,2);save();updSets()});
$('#bgmR').oninput=e=>{SV.set.bgm=+e.target.value;save();applyVol()};$('#sfxR').oninput=e=>{SV.set.sfx=+e.target.value;save();applyVol();audio();sfx('ting',.4)};
$('#shkB').onclick=()=>{SV.set.shake=SV.set.shake?0:1;save();updSets()};
$('#calB').onclick=calibrate;

// ===== 表 =====
function chips(id,cb){$$('#'+id+' .chip').forEach(c=>c.onclick=()=>{$$('#'+id+' .chip').forEach(x=>x.classList.toggle('on',x===c));cb(+c.dataset.d)})}
chips('diffC',d=>DIFF=d);let PDIFF=1,PNIGHT=0;chips('pdC',d=>PDIFF=d);
$('#goRun').onclick=()=>startRun(DIFF);$('#goDaily').onclick=()=>startDaily(DIFF);
$('#goPrac').onclick=openPrac;$('#goHow').onclick=()=>{const L=$('#howL');if(!L.childNodes.length)L.appendChild(learnBox(Object.entries(ALLLEARN).filter(([k])=>k!=='armor2')));show('howto')};
$('#goSet').onclick=()=>{updSets();show('sets')};
$$('[data-back]').forEach(b=>b.onclick=()=>{if(G.mode==='title')show('title');else toTitle()});
function openPrac(){const mx=Math.max(1,...SV.reach);const L=$('#pkL');L.innerHTML='';PNIGHT=Math.min(PNIGHT,mx-1);
 NIGHTS.forEach((n,i)=>{const b=document.createElement('button');b.innerHTML=`${n.name}<small>第${NUMK[i]}夜</small>`;b.disabled=i>=mx;b.classList.toggle('on',i===PNIGHT);b.onclick=()=>{PNIGHT=i;$$('#pkL button').forEach((x,j)=>x.classList.toggle('on',j===i))};L.appendChild(b)});show('prac')}
$('#pkGo').onclick=()=>startPrac(PNIGHT,PDIFF);
$('#ncGo').onclick=beginPlay;
$('#pauseB').onclick=pauseGame;$('#okB').onclick=useOkugi;
$('#pzGo').onclick=resumeGame;$('#pzRetry').onclick=()=>{G.paused=false;if(AC)AC.resume();stopSong();goNight()};
$('#pzQuit').onclick=()=>{G.paused=false;if(AC)AC.resume();if(G.run&&G.run.kind==='run'){stopSong();G.ns.dead=true;const res=resultOf(G.ns);res.dead=true;res.rank='敗';G.run.res.push(res);G.run.score+=res.score;showFinal(false)}else toTitle()};

// ===== HUD =====
let hudS=-1,hudL=-1;
function hudTick(){if(G.mode!=='play'&&G.mode!=='done')return;const S=G.ns;if(!S)return;
 const sc=Math.round(S.score);if(sc!==hudS){hudS=sc;$('#score').textContent=fmt(sc)}
 const lf=Math.round(G.run.life*2)/2;if(lf!==hudL){hudL=lf;$('#life i').style.width=lf+'%'}
 $('#prog i').style.width=(clamp(_cp/G.song.len,0,1)*100).toFixed(1)+'%';
 const on=S.ki>=100&&!okugi()&&G.mode==='play';if(on!==hudTick.ok){hudTick.ok=on;$('#okB').classList.toggle('on',on)}}

// ===== 起動 =====
addEventListener('resize',()=>{layout()});
layout();titleRecs();requestAnimationFrame(frame);
if(document.fonts)document.fonts.ready.then(()=>{});
// 検証用
window.__kb={G,SV,NIGHTS,compose,renderSong,startRun,startDaily,startPrac,beginPlay,press,release,useOkugi,toTitle,showBless,
 bot(sd=.025,miss=.02){G.bot=sd==null?null:{sd,miss}},get pos(){return _cp},
 skip(t){const S=G.ns;if(!S||!G.src)return;G.src.stop();const src=AC.createBufferSource();src.buffer=G.buf;src.connect(MUSF);const w=AC.currentTime+.1;src.start(w,t);G.startAt=w-t;G.src=src;G.clk=null;for(const n of S.notes)if(n.t<t){n.j=n.decoy?'ok':'p'}},
 simNight(run,ni,sd,miss){G.run=run;const song=compose((run.seed+ni*7919)>>>0,ni,run.diff,run.kind==='daily');G.song=song;G.ns=newNight(song);G.mode='play';G.bot={sd,miss};const dt=1/60;for(let p=-.5;p<song.len+.2&&G.mode==='play';p+=dt){G.sim=p;G.t=p;updatePlay(0)}G.sim=null;G.bot=null;FX=[];TXT=[];HALF=[];SLASH=[];return run.res[run.res.length-1]},
 simRun(diff,sd,miss){const run={kind:'run',diff,night:0,life:100,score:0,res:[],bless:{},seed:(Math.random()*4294967296)>>>0};for(let ni=0;ni<6;ni++){run.night=ni;const r=this.simNight(run,ni,sd,miss);if(r.dead)break;if(ni<5){run.life=Math.min(100,run.life+15);const ops=BLESS.filter(b=>(run.bless[b.id]||0)<b.max);const b=run.life<55?BLESS[1]:ops[Math.floor(Math.random()*ops.length)];if(b.now)run.life=Math.min(100,run.life+40);else run.bless[b.id]=(run.bless[b.id]||0)+1}}G.mode='title';G.ns=null;G.song=null;return{n:run.res.length,dead:run.res[run.res.length-1].dead,score:run.score,ranks:run.res.map(r=>r.rank).join(''),life:run.life}},finish(){if(G.ns)finishNight()}};
