
// ============ 流れ ============
let RUNT=0;
function loadRec(){try{return JSON.parse(localStorage.getItem('katsu_v1')||'{}')}catch(e){return{}}}
function saveRec(r){try{localStorage.setItem('katsu_v1',JSON.stringify(r))}catch(e){}}
function recText(){const r=loadRec();const d=r.day&&r.day[dayNo];return (d?`今日の山道：${d.v.toLocaleString()} 文（${SEGN[d.at].replace(/「.*」/,'')}）　`:'')+(r.best?`最高 ${r.best.toLocaleString()} 文`:'')}
$('rec').textContent=recText();
const SCR=['sTitle','sCargo','sInn','sEnd'];
function show(id){for(const s of SCR)$(s).classList.toggle('on',s===id);$('hud').classList.toggle('on',!id)}
function chooseCargo(d){initAudio();daily=d;dayNo=today();seed=d?dayNo*11+7:(R()*1e9|0);
  $('cargo').innerHTML=CARGO.map((c,i)=>`<button class="cg" data-i="${i}"><div class="k">${c.k}</div><b>${c.n}</b><span>${c.d}</span><em>元値 ${c.items.reduce((s,it)=>s+it[1],0)} 文・脆さ ${'●'.repeat(Math.round(c.frag*3))}</em></button>`).join('');
  [...$('cargo').children].forEach(b=>b.onclick=()=>startRun(CARGO[+b.dataset.i]));show('sCargo');setTimeout(()=>$('cargo').children[1].focus(),40)}
function startRun(c){CG=c;const rd=genRoad(seed);HT=rd.h;FEAT=rd.F;resetRun();camX=P.x+1.2;camY=P.y+.9;RUNT=0;state='play';show(null);
  const r=loadRec();const key='s'+seed+CG.id;ghost=r.ghost&&r.ghost.k===key?r.ghost.d:null;OLDMARKS=(r.marks&&r.marks.k==='s'+seed)?r.marks.d:[];marks=[];
  toast(SEGN[0]+'を発つ',daily?'今日の山道':'知らない山道',2.2);hud(true)}
function arriveInn(k){state='inn';sfx.bell();const now_=Math.round(total()*MULT[k-1]);
  if(k>=NSEG){sell(k);return}
  $('innT').textContent=SEGN[k];$('innS').textContent=['杉の香る小さな宿場。ここの商人は相場どおり。','霧の底の宿場。品は高く売れるが、この先は夜の山道。','淵の上の宿場。最後の峠は雨と風。越えれば城下で倍以上。'][k-1];
  $('innNow').textContent=now_.toLocaleString()+' 文';$('innNext').textContent=Math.round(total()*MULT[k]).toLocaleString()+' 文';$('innNextL').textContent=`${SEGN[k+1].replace(/「.*」/,'')}なら（無傷のまま）`;
  const alive=B.reduce((s,b)=>s+b.items.filter(it=>it.c>0).length,0);$('innW').textContent=`残る品 ${alive}　割った数 ${breaks}`;
  $('sell').onclick=()=>sell(k);$('onward').onclick=()=>{SEGI=k;state='play';show(null);toast(SEGN[k]+'を発つ',['','夜が近い','夜の山道','雨と風の峠'][k],2)};show('sInn');setTimeout(()=>$('onward').focus(),40)}
function sell(k){const v=Math.round(total()*MULT[k-1]);earned=v;soldAt=k;sfx.coin();finish(true)}
function finish(sold){state='end';show('sEnd');const r=loadRec();const k=soldAt;
  const alive=B.reduce((s,b)=>s+b.items.filter(it=>it.c>0).length,0),all=CG.items.length,intact=B.reduce((s,b)=>s+b.items.filter(it=>it.c>=99).length,0);
  if(!sold){earned=0;$('endT').textContent='全部割れた';$('endS').textContent='籠は空っぽ。山道に破片だけが残った。'}
  else{$('endT').textContent=k>=NSEG?'城下で売り切った':'売って終えた';$('endS').textContent=`${SEGN[k]}で ${CG.n} を売った。${earned.toLocaleString()} 文の稼ぎ。無傷 ${intact} / ${all}。`}
  const first=daily&&!(r.day&&r.day[dayNo]);
  if(first&&sold){r.day=r.day||{};r.day[dayNo]={v:earned,at:k}}
  if(earned>(r.best||0))r.best=earned;
  const key='s'+seed+CG.id;if(sold&&(!r.ghost||r.ghost.k!==key||earned>(r.ghost.v||0))){const d=[];for(let i=0;i<rec.length;i++)d.push(rec[i]);r.ghost={k:key,v:earned,d:d.slice(0,6000)}}
  r.marks={k:'s'+seed,d:((r.marks&&r.marks.k==='s'+seed)?r.marks.d:[]).concat(marks.map(m=>Math.round(m*10)/10)).slice(-40)};saveRec(r);
  const path=[...Array(NSEG+1)].map((_,i)=>i===0?'⛩':i<=k?(i===k?'💰':'🏠'):'⛰').join('');
  const d=new Date();$('shareTx').textContent=`担ぎ屋 ${daily?(d.getMonth()+1)+'/'+d.getDate()+(first?'':'（再）'):'知らない山道'}　${CG.n}\n${sold?path:'⛩💥'}\n${earned.toLocaleString()} 文　無傷${intact}/${all}　割った${breaks}`;
  $('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('copy').focus(),50)}
$('daily').onclick=()=>chooseCargo(true);$('free').onclick=()=>chooseCargo(false);
$('again').onclick=()=>{show('sTitle');state='title'};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{const r=document.createRange();r.selectNodeContents($('shareTx'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='選択した'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};
// HUD
let hudK='';function hud(force){const k=SEGI,xs=k*SEGL,pr=clamp((P.x-xs)/SEGL,0,1);$('barB').style.width=(pr*100).toFixed(1)+'%';
  const nm=`${SEGN[k].replace(/「.*」/,'')} → ${SEGN[k+1].replace(/「.*」/,'')}`;if($('seg').firstChild.textContent!==nm)$('seg').firstChild.textContent=nm;$('segS').textContent=`あと ${Math.max(0,Math.round(xs+SEGL-P.x))} 間`;
  $('val').textContent=`いま売れば ${Math.round(total()*MULT[Math.max(0,k)]).toLocaleString()} 文（${SEGN[k+1].replace(/「.*」/,'')}にて）`;
  const key=B.map(b=>b.items.map(it=>Math.round(it.c/10)).join(',')).join('|');if(key!==hudK||force){hudK=key;$('items').innerHTML='<div class="lab"><span>左の籠</span><span>右の籠</span></div>'+B.map(b=>`<div class="bk">${b.items.map(it=>`<div class="it${it.c<=0?' gone':''}">${it.n}<i style="width:${Math.max(0,it.c)}%;background:${it.c>70?'#7c6':it.c>35?'#eb4':'#e54'}"></i></div>`).join('')}</div>`).join('')}}
// 入力
const K={};let touchMode=false,tl=null,tr=null,botF=null;
addEventListener('keydown',e=>{K[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyM')setMute(!muted)});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false});
cv.addEventListener('touchstart',e=>{e.preventDefault();touchMode=true;document.body.classList.add('touch');for(const t of e.changedTouches){if(t.clientX<W/2&&!tl)tl={id:t.identifier,x0:t.clientX,x:t.clientX};else if(!tr)tr={id:t.identifier,y0:t.clientY,y:t.clientY}}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(tl&&t.identifier===tl.id)tl.x=t.clientX;if(tr&&t.identifier===tr.id)tr.y=t.clientY}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches){if(tl&&t.identifier===tl.id)tl=null;if(tr&&t.identifier===tr.id)tr=null}};cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
function readInput(){if(botF){Object.assign(inp,botF());return}
  let w=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),t=(K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0);
  if(tl){w=clamp((tl.x-tl.x0)/60,-1,1)}if(tr){t=clamp(-(tr.y-tr.y0)/50,-1,1)}inp.walk=w;inp.tilt=t;inp.slow=!!(K.ShiftLeft||K.ShiftRight)}
// ============ ループ ============
let last=performance.now(),acc=0;
function tick(dt){T+=dt;if(state==='play'||state==='fall'){RUNT+=dt;readInput();step(dt);
  if(state==='play'){const k=SEGI+1;if(P.x>=k*SEGL)arriveInn(k);if(B.every(b=>b.items.every(it=>it.c<=0))){state='end';setTimeout(()=>finish(false),900)}}
  shake*=Math.exp(-dt*6);if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
  if(AC&&rainG){rainG.gain.setTargetAtTime(SEGI>=3?.06:0,now(),.5);windG.gain.setTargetAtTime(.015+Math.abs(wind)*.012,now(),.3)}}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='title'||state==='end'&&!HT){if(!HT){const rd=genRoad(today()*11+7);HT=rd.h;FEAT=rd.F;resetRun();P.x=30;P.y=hAt(HT,30)}T+=dt;P.ph+=dt*2;camX=P.x+1.2;camY=P.y+.9}
  else{acc+=dt;while(acc>=1/120){tick(1/120);acc-=1/120}if(state==='play'||state==='fall')hud()}
  render()}
requestAnimationFrame(frame);
window.__kg={get state(){return state},get P(){return P},get POLE(){return POLE},get B(){return B},get breaks(){return breaks},get total(){return total()},get SEGI(){return SEGI},get FEAT(){return FEAT},
  chooseCargo,startRun,CARGO,tick,set bot(f){botF=f},set FAST(v){FASTK=v},ground:x=>ground(x),hAt:x=>hAt(HT,x),endP,arriveInn,sell,onward:()=>$('onward').click(),get earned(){return earned}};
}
