
// ============ 流れ ============
let state='title',daily=false,dayNo=0,seed=1,day=1,D=null,qi=0,cur=null,trv=null,time=0,dayLen=DAYLEN,busy=0,talk=0,coins=0,strikes=0;
let town={shops:[],n:0},owned=new Set(),upCost={},results=[],stats={right:0,wrong:0,caught:0,passedSpies:0,spiesSeen:0},marks=new Set(),asked=new Set(),inspected=false;
let warned=false,todayLog=[],todayPassed=[],todaySpies=[],todayCaught=[],todayEarn=0,headPos=null,lastFire=false,toastT=0;
const MAXSTRIKE=5;
const RNd=n=>kan(n)+'日目';
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);const play=id===null;$('desk').classList.toggle('on',play);$('top').classList.toggle('on',play);$('sun').classList.toggle('on',play);if(!play){$('say').classList.remove('on');$('toast').classList.remove('on')}}
function toast(msg,cls='good',ms=1500){const t=$('toast');t.textContent=msg;t.className='on '+cls;toastT=ms/1000}
function newRun(d){initAudio();musicOn=true;daily=d;dayNo=today();seed=d?dayNo*31+7:(R()*1e9|0);day=1;coins=0;strikes=0;town={shops:[],n:0};owned=new Set();upCost={};results=[];
  stats={right:0,wrong:0,caught:0,passedSpies:0,spiesSeen:0};brief()}
function brief(){D=genDay(seed,day);state='brief';show('sDay');$('dT').textContent=RNd(day)+'　'+dstr(dateOf(day));$('dS').textContent=DAYNOTE[day-1];
  const nr=RULES.filter(r=>r.d===day);let h=nr.length?'<div style="font-weight:700;margin-bottom:4px">新しい決まり</div>'+nr.map(r=>'・'+r.t).join('<br>'):'新しい決まりはない。これまでの全てを守れ。';
  if(day===1)h+='<div style="margin-top:8px;font-size:13px;color:#6a5a44">正しい印は四つ。規則帳でいつでも見られる。</div><div class="wanted">'+OFFICES.map(o=>`<div><img src="${sealURL(o.k,o.sh)}" style="width:60px;height:60px">${o.n}</div>`).join('')+'</div>';
  if(D.wanted.length)h+='<div style="margin-top:8px;font-weight:700">本日の手配書</div><div class="wanted">'+D.wanted.map(w=>`<div><img src="${w.url||(w.url=portraitURL(w.face))}">${w.nick}<br><small>${w.crime}・${w.face.age}・${w.face.feat}</small></div>`).join('')+'</div>';
  $('dR').innerHTML=h;results[day-1]=[];$('bookB').classList.toggle('new',nr.length>0)}
function startDay(){state='play';time=0;dayLen=DAYLEN+(owned.has('hidokei')?30:0);qi=0;todayLog=[];todayPassed=[];todaySpies=[];todayCaught=[];todayEarn=0;warned=false;show(null);hud();sfx.gate();nextTraveler()}
function nextTraveler(){$('say').classList.remove('on');if(qi>=D.list.length||time>=dayLen){endDay();return}
  cur=D.list[qi++];if(cur.spy)stats.spiesSeen++;trv={t:cur,mode:'in',k:0};marks=new Set();asked=new Set();inspected=false;$('docs').innerHTML='';btns()}
function btns(){const live=state==='play'&&trv&&trv.mode==='desk';const free=live&&busy<=0;
  for(const b of document.querySelectorAll('.q[data-q]'))b.disabled=!free||asked.has(b.dataset.q);$('insp').disabled=!free||inspected;$('pass').disabled=!free;$('deny').disabled=!free}
function fld(f,label,val,extra=''){return`<div class="f ${marks.has(f)?'mk':''} ${extra}" data-f="${f}"><i>${label}</i><b>${val}</b></div>`}
function renderDocs(){const t=cur,d=t.doc,T=dateOf(day),of=OFFICES.find(o=>o.id===d.office);const bad=d.seal.k!==of.k||d.seal.sh!==of.sh;
  let h=`<div class="card" id="tegata"><h4>通行手形</h4>${fld('name','名',d.name)}${fld('prov','国',d.prov)}${fld('dest','行先',d.dest)}${fld('use','用向',d.use)}${fld('exp','期限',dstr(d.exp)+'まで',owned.has('mushi')&&d.exp<T?'bleed':'')}${fld('age','年頃',d.age)}${fld('feat','特徴',d.feat)}
    <div class="seal"><span>発行　${of.n}</span><span class="x ${owned.has('inei')&&bad?'fake':''} ${marks.has('seal')?'mk':''}" data-f="seal"><img src="${sealURL(d.seal.k,d.seal.sh)}" alt="印"></span></div></div>`;
  if(t.onna)h+=`<div class="card"><h4>女手形</h4>${fld('onna','名',t.onna.name)}${fld('onna2','改め','女 一人')}<div class="seal"><span>発行　町奉行</span><span class="x"><img src="${sealURL('町','circle')}" alt="印"></span></div></div>`;
  if(t.kansatsu)h+=`<div class="card"><h4>商い鑑札</h4>${fld('kname','名',t.kansatsu.name)}${fld('kansatsu','商い',t.kansatsu.trade)}${fld('kgoods','品',t.kansatsu.goods)}</div>`;
  if(inspected)h+=`<div class="card"><h4>荷改め</h4><div class="chips">${t.cargo.map(c=>`<span class="chip ${marks.has('cargo:'+c)?'mk':''} ${owned.has('inu')&&(c==='鉄砲'||c==='封書')?'bark':''}" data-f="cargo:${c}">${c}</span>`).join('')}</div></div>`;
  if(asked.size)h+=`<div class="card"><h4>問答</h4>${['home','dest','use'].filter(q=>asked.has(q)).map(q=>fld('ans:'+q,{home:'出所',dest:'行先',use:'用向'}[q],t.ans[q])).join('')}</div>`;
  $('docs').innerHTML=h;
  for(const el of $('docs').querySelectorAll('[data-f]'))el.onclick=()=>{const f=el.dataset.f;if(marks.has(f))marks.delete(f);else marks.add(f);el.classList.toggle('mk');sfx.paper()}}
function ask(q){if(!trv||trv.mode!=='desk'||busy>0||asked.has(q))return;asked.add(q);sfx.ask();busy=owned.has('cha')?.8:1.6;talk=busy;say(cur.ans[q]);renderDocs();btns()}
function inspect(){if(!trv||trv.mode!=='desk'||busy>0||inspected)return;inspected=true;busy=owned.has('cha')?.7:1.4;sfx.paper();say('へい、どうぞお改めを。');talk=.8;renderDocs();btns();
  if(owned.has('inu')&&(cur.cargo.includes('鉄砲')||cur.cargo.includes('封書')))setTimeout(()=>sfx.bark(),300)}
function say(s){const e=$('say');e.textContent=s;e.classList.add('on');sayT=2.6}
let sayT=0;
function hitMarks(fs){for(const f of fs)for(const k of FAULT_FIELDS[f]||[])if(marks.has(k))return true;return false}
function stamp(pass){if(!trv||trv.mode!=='desk'||busy>0)return;const fs=truthFaults(cur,day);const R_=results[day-1];
  const st=document.createElement('div');st.className='stamp '+(pass?'ok':'ng');st.textContent=pass?'通':'止';const tg=$('tegata');if(tg)tg.appendChild(st);sfx.stamp(pass);
  let earn=0;
  if(pass){
    if(!fs.length){earn=30;stats.right++;R_.push('⭕');todayPassed.push(cur);toast('通行を許す　+30文','good',900)}
    else if(cur.spy&&fs.every(f=>f==='lie'||f==='letter')){R_.push('🥷');stats.passedSpies++;todaySpies.push(cur);earn=30;todayPassed.push(Object.assign({},cur,{opens:false}));toast('通行を許す　+30文','good',900)}
    else{mistake(`${FAULT_MSG[fs[0]]}を通した`,`${cur.name}（${FAULT_MSG[fs[0]]}）を通した`)}
  }else{
    if(fs.length){earn=30;stats.right++;let msg='止める　+30文';
      if(hitMarks(fs)){earn+=20;msg='見事な改め　+50文'}
      if(cur.wanted){earn+=40;msg=`手配の「${cur.wanted}」を捕らえた　+${earn}文`;todayLog.push(['gold',`手配の「${cur.wanted}」を捕らえた`])}
      if(cur.spy){stats.caught++;todayCaught.push(cur);R_.push('🎯')}else R_.push('🛑');
      toast(msg,'good',1300);sfx.good()}
    else{mistake('正しい手形の者を追い返した',`${cur.name}を理由なく追い返した`)}
  }
  coins+=earn;todayEarn+=earn;trv.mode=pass?'pass':'deny';trv.k=0;btns();hud();if(pass)setTimeout(()=>sfx.gate(),250)}
function mistake(msg,logm){stats.wrong++;results[day-1].push('✖');sfx.scold();
  if(!warned){warned=true;toast('注意：'+msg+'（今日は大目に見る）','warn',2400);todayLog.push(['bad',`注意　${logm}`])}
  else{strikes++;toast('叱責：'+msg,'bad',2400);todayLog.push(['bad',`叱責　${logm}`])}}
function endDay(){if(state!=='play')return;state='night';trv=null;cur=null;musicOn=false;sfx.bell();
  const log=todayLog.slice();const r=rng(seed+day*77);
  for(const s of town.shops)s.isNew=false;
  for(const t of todayPassed){if(!t.opens)continue;const o=OCC.find(o=>o.id===t.occ);let sh=town.shops.find(s=>s.type===o.shop);
    if(sh){sh.lvl=Math.max(1,sh.lvl+1);sh.burnt=false;log.push(['good',`${t.name}が${o.shop}に加わり、店が育った`])}else{town.shops.push({type:o.shop,sk:o.sk,lvl:1,at:town.n++,isNew:true,owner:t.name});log.push(['good',`${t.occN}の${t.name}が宿場に${o.shop}を開いた`])}}
  for(const t of todayCaught)log.push(['gold',`止めた${t.name}は密偵だった。奉行所が捕らえた`]);
  lastFire=false;let guard=town.shops.find(s=>s.type==='用心棒'&&s.lvl>0);
  for(const t of todaySpies){
    if(guard){log.push(['gold',`用心棒の${guard.owner}が夜道で密偵を取り押さえた`]);guard=null;continue}
    const live=town.shops.filter(s=>s.lvl>0);const kind=live.length&&r()<.6?'fire':'theft';
    if(kind==='fire'){const big=live.sort((a,b)=>b.lvl-a.lvl)[0];big.lvl-=2;if(big.lvl<=0){big.lvl=0;big.burnt=true}lastFire=true;log.push(['bad',`夜半、${big.type}から火の手。通した${t.name}は密偵だった`])}
    else{const lost=Math.round(coins*.35);coins-=lost;log.push(['bad',`番所の金蔵が破られ ${lost}文を失った。通した${t.name}は密偵だった`])}}
  const inc=townIncome(town);coins+=inc;
  if(!log.length)log.push(['','静かな一日だった']);
  $('nT').textContent=RNd(day)+'の夜';$('nLog').innerHTML=log.map(([c,s])=>`<div class="${c}">${s}</div>`).join('');
  $('nPop').textContent=`宿場の人口 ${fmtN(townPop(town))}人　・　店 ${town.shops.filter(s=>s.lvl>0).length}軒　・　賑わい ×${townMult(town).toFixed(2)}`;
  $('nextDay').textContent=day>=DAYS?'七日目を終える':'夜が明ける';
  drawTown($('tcv'),town,{fire:lastFire});upsUI();$('nMon').textContent=`給金 +${todayEarn}文　町の上納 +${inc}文　→　蓄え ${fmtN(coins)}文`;show('sNight');
  if(strikes>=MAXSTRIKE)setTimeout(()=>finish('fired'),50)}
function costOf(u){return upCost[u.id]||u.c}
function upsUI(){$('ups').innerHTML=UPS.map(u=>{const own=owned.has(u.id)&&!u.rep;const c=costOf(u);return`<button class="up ${own?'own':''}" data-u="${u.id}" ${own||coins<c||(u.id==='tsuke'&&!strikes)?'disabled':''}><b>${u.k}　${u.n}</b><span>${u.d}</span><em>${own?'備え済み':c+'文'}</em></button>`}).join('');
  for(const b of $('ups').querySelectorAll('.up'))b.onclick=()=>buy(b.dataset.u);$('nMon').textContent=`蓄え ${fmtN(coins)}文`}
function buy(id){const u=UPS.find(x=>x.id===id);const c=costOf(u);if(coins<c||(owned.has(id)&&!u.rep))return;coins-=c;sfx.coin();
  if(u.rep)upCost[id]=Math.round(c*u.rep);else owned.add(id);
  if(id==='tsuke')strikes=Math.max(0,strikes-1);
  if(id==='matsuri'){for(const s of town.shops){s.lvl+=1;s.burnt=false}drawTown($('tcv'),town,{});$('nPop').textContent=`宿場の人口 ${fmtN(townPop(town))}人　・　店 ${town.shops.filter(s=>s.lvl>0).length}軒　・　賑わい ×${townMult(town).toFixed(2)}`}
  upsUI()}
function nextDay(){if(state!=='night')return;if(day>=DAYS){finish('end');return}day++;musicOn=true;brief()}
const POP_HI=5000;
function finish(kind){state='end';musicOn=false;const pop=townPop(town);let T,S,fire=false;
  if(kind==='fired'){T='免職';S=`叱責が${MAXSTRIKE}つ重なり、${RNd(day)}に役を解かれた。峠の関は次の役人に引き継がれる。`}
  else if(stats.passedSpies>=3){T='関所破りの夜';S=`通した密偵は${stats.passedSpies}人。七日目の夜、宿場に火が放たれ、一味は峠を越えて江戸へ消えた。`;fire=true}
  else if(pop>=POP_HI&&stats.passedSpies<=1){T='天下の宿場';S=`峠の下の宿場は人であふれ、街道一の賑わいと噂される。${stats.caught?'密偵を見抜いた役人の名も、奉行所に届いた。':''}`}
  else{T='静かな宿場';S=`大きな事件もなく七日が過ぎた。宿場はささやかに暮らしを続けている。${stats.passedSpies?'ただ、あの夜の火のことは誰も忘れていない。':''}`}
  if(kind!=='fired'&&!stats.wrong&&stats.passedSpies===0)S+=' 一度の過ちもない、見事な裁きだった。';
  show('sEnd');$('eT').textContent=T;$('eS').textContent=S;$('eP').textContent=fmtN(pop);$('eA').textContent=stats.right;$('eC').textContent=`${stats.caught}/${stats.spiesSeen}`;
  drawTown($('ecv'),town,{fire});
  const ds=new Date();const lab=daily?`今日の関所 ${ds.getMonth()+1}/${ds.getDate()}`:'ふつうの関所';
  const rows=Array.from({length:results.length},(_,i)=>results[i]||[]).map((r,i)=>KN[i+1]+' '+(r.length?r.join(''):'—')).join('\n');
  const tx=`関所 SEKISHO　${lab}\n${rows}\n結末「${T}」人口${fmtN(pop)}`;$('shareTx').textContent=tx;
  const rec=loadRec();rec.best=Math.max(rec.best||0,pop);rec.ends=rec.ends||{};rec.ends[T]=1;if(daily){rec.day=rec.day||{};if(!rec.day[dayNo])rec.day[dayNo]=T}saveRec(rec);
  $('rec2').textContent=`これまでの最多人口 ${fmtN(rec.best)}人　見た結末 ${Object.keys(rec.ends).length}/4`;
  if(kind==='fired'||fire)sfx.spy();else sfx.good()}
function loadRec(){try{return JSON.parse(localStorage.getItem('seki_v1'))||{}}catch(e){return{}}}
function saveRec(r){try{localStorage.setItem('seki_v1',JSON.stringify(r))}catch(e){}}
function hud(){$('hDay').textContent=RNd(day);$('hDate').textContent=dstr(dateOf(day));$('hMon').textContent=fmtN(coins)+'文';$('strikes').textContent='叱'+'●'.repeat(strikes)+'○'.repeat(Math.max(0,MAXSTRIKE-strikes))}
function renderBook(){const T=dateOf(day);let h=`<h3>規則帳</h3><div class="today">本日 ${dstr(T)}（${RNd(day)}）</div><ol>${RULES.filter(r=>r.d<=day).map(r=>`<li class="${r.d===day&&day>1?'nw':''}">${r.t}</li>`).join('')}</ol>`;
  h+='<div style="font-weight:700;text-align:center">正しい印</div><div class="seals">'+OFFICES.map(o=>`<div><img src="${sealURL(o.k,o.sh)}">${o.n}</div>`).join('')+'</div>';
  if(D&&D.wanted.length)h+='<div style="font-weight:700;text-align:center;margin-top:6px">本日の手配書</div><div class="wanted">'+D.wanted.map(w=>`<div><img src="${w.url||(w.url=portraitURL(w.face))}">${w.nick}（${w.crime}）<br>${w.face.age}・${w.face.feat}・${SHAPE[w.face.shape]}</div>`).join('')+'</div>';
  h+='<div style="font-size:12.5px;color:#6a5a44;margin-top:6px">手形の項目・印・荷・問答・旅人の顔を押すと<b>指摘の印</b>が付く。止める時に正しい所を指していれば褒美が増える。</div><button class="go close" id="bookX">閉じる</button>';
  $('bookPg').innerHTML=h;$('bookX').onclick=()=>toggleBook(false)}
function toggleBook(v){const b=$('book');v=v===undefined?!b.classList.contains('on'):v;if(v){renderBook();$('bookB').classList.remove('new');sfx.paper()}b.classList.toggle('on',v)}

// ============ 入力 ============
for(const b of document.querySelectorAll('.q[data-q]'))b.onclick=()=>ask(b.dataset.q);
$('insp').onclick=inspect;$('pass').onclick=()=>stamp(true);$('deny').onclick=()=>stamp(false);$('bookB').onclick=()=>toggleBook();
$('book').onclick=e=>{if(e.target.id==='book')toggleBook(false)};
$('daily').onclick=()=>newRun(true);$('free').onclick=()=>newRun(false);$('open').onclick=startDay;$('nextDay').onclick=nextDay;$('again').onclick=()=>{show('sTitle');state='title';titleRec()};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('写しました','good',1000)).catch(()=>toast('写せなかった','warn',1000))};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
cv.addEventListener('pointerdown',e=>{if(state!=='play'||!trv||trv.mode!=='desk'||!headPos)return;const dx=e.clientX-headPos.x,dy=e.clientY-(headPos.y+headPos.S*1.2);if(dx*dx+dy*dy<Math.pow(headPos.S*1.4,2)){if(marks.has('face'))marks.delete('face');else marks.add('face');sfx.paper()}});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();
  if(k==='m'){initAudio();setMute(!muted);return}
  if(k==='escape'){toggleBook(false);return}
  if(state!=='play')return;if(k==='b'){toggleBook();return}if($('book').classList.contains('on'))return;
  if(k==='a')stamp(true);if(k==='d')stamp(false);if(k==='1')ask('home');if(k==='2')ask('dest');if(k==='3')ask('use');if(k==='e')inspect()});
function titleRec(){const r=loadRec();$('rec').textContent=r.best?`最多人口 ${fmtN(r.best)}人　見た結末 ${Object.keys(r.ends||{}).length}/4${r.day&&r.day[today()]?'　今日の関所：'+r.day[today()]:''}`:''}

// ============ ループ ============
function tick(dt){
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
  if(sayT>0){sayT-=dt;if(sayT<=0)$('say').classList.remove('on')}
  if(state!=='play')return;
  time+=dt;if(busy>0){busy-=dt;if(busy<=0)btns()}if(talk>0)talk-=dt;
  if(trv){trv.k+=dt/(trv.mode==='in'?1:.9);
    if(trv.mode==='in'&&trv.k>=1){trv.mode='desk';trv.k=0;renderDocs();btns();sfx.paper();say(pick(R,['お改めを願います。','手形はこちらに。','へい、どうぞ。','峠越えでございます。']))}
    else if((trv.mode==='pass'||trv.mode==='deny')&&trv.k>=1){trv=null;if(strikes>=MAXSTRIKE){finish('fired');return}nextTraveler()}}
  if(time>=dayLen&&state==='play'){if(trv&&trv.mode==='desk'){toast('日が暮れた。関を閉じる','warn',1500)}endDay()}
  $('sunB').style.transform=`scaleX(${clamp(1-time/dayLen,0,1)})`}
const st={p:0,time:0,queue:0,tr:null,talk:0,head:null};
function render(){st.p=state==='play'?clamp(time/dayLen,0,1):state==='night'||state==='end'?1:state==='brief'?0:.35;st.time=performance.now()/1000;st.queue=state==='play'&&D?D.list.length-qi:state==='title'?6:0;
  st.tr=trv;st.talk=talk;st.head=null;drawScene(st);headPos=st.head;
  if(headPos&&marks.has('face')&&trv&&trv.mode==='desk'){g.strokeStyle='rgba(184,50,42,.85)';g.lineWidth=3;g.beginPath();g.ellipse(headPos.x,headPos.y+headPos.S*1.2,headPos.S*1.25,headPos.S*1.45,-.05,0,TAU);g.stroke()}
  const e=$('say');if(headPos&&e.classList.contains('on')){const bx=Math.min(headPos.x+headPos.S*1.15,W-e.offsetWidth-8),by=headPos.y+headPos.S*.55;e.style.left=bx+'px';e.style.top=by+'px';e.style.transform='none'}}
let last=performance.now(),acc=0;
function loop(t){const dt=Math.min(.1,(t-last)/1000);last=t;acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}render();requestAnimationFrame(loop)}
resize();setMute(muted);titleRec();requestAnimationFrame(loop);
window.__sk={get state(){return state},get cur(){return cur},get trv(){return trv},get day(){return day},get time(){return time},get coins(){return coins},set coins(v){coins=v},get strikes(){return strikes},get town(){return town},get stats(){return stats},get busy(){return busy},get D(){return D},get results(){return results},
  newRun,startDay,nextDay,ask,inspect,stamp,tick,buy,truth:()=>cur?truthFaults(cur,day):[],mark:f=>marks.add(f),toggleBook,setDay:d=>{day=d},get owned(){return owned},endDay};
}
