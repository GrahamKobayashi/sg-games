// ============ 描画 ============
let ZM=1,camX=31*TS,camY=31*TS,touchUI=false,hoverT=null;const lc=document.createElement('canvas'),lg=lc.getContext('2d');
function layout(){ZM=Math.min(W,H)/(12.5*TS);if(W>H)ZM=Math.min(ZM,W/(20*TS));touchUI=touchUI||W<760||matchMedia('(pointer:coarse)').matches;lc.width=Math.ceil(W/2);lc.height=Math.ceil(H/2);BTN=mkBtns()}
const wx=x=>(x-camX)*ZM+W/2,wy=y=>(y-camY)*ZM+H/2,sxw=sx=>(sx-W/2)/ZM+camX,syw=sy=>(sy-H/2)/ZM+camY;
function hsh(i){let h=Math.imul(i^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x165667b1);return((h^h>>>13)>>>0)/4294967296}
const TERC=[['#3e5a2e','#425f30','#3a552b'],['#5a4a32','#5e4e35','#56462f'],['#46443e','#48463f','#44423c'],['#6a5238','#6e563a','#664e35']];
function drawTiles(x0,y0,x1,y1){const t=TS*ZM;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inMap(x,y))continue;const i=idx(x,y),h=hsh(i),te=ter[i],sx=wx(x*TS),sy=wy(y*TS);g.fillStyle=TERC[te][h*3|0];g.fillRect(sx,sy,t+1,t+1);
    if(te===0&&h>.8){g.fillStyle='#55743a';g.fillRect(sx+t*h*.7,sy+t*(1-h)*3,t*.05,t*.15)}
    if(te===3){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(sx,sy+t*.48,t,1);g.fillRect(sx+t*(h*.8),sy,1,t*.48)}
    if(te===2&&(x===18||x===30||x===42)&&y%3===0&&ter[idx(x+1,y)]===2&&!(y>=18&&y<=19||y>=30&&y<=31||y>=42&&y<=43)){g.fillStyle='rgba(230,220,180,.35)';g.fillRect(sx+t-1,sy+t*.2,2,t*.6)}}
  for(const c of corpses){const a=Math.min(1,c.life/4);g.globalAlpha=.6*a;g.fillStyle='#4a1414';g.beginPath();g.ellipse(wx(c.x),wy(c.y),c.r*1.6*ZM,c.r*1.1*ZM,c.a,0,TAU);g.fill();g.globalAlpha=1}
  for(const c of crates){if(c.x<x0||c.x>x1||c.y<y0||c.y>y1)continue;const sx=wx(c.x*TS),sy=wy(c.y*TS),m=t*.14;g.fillStyle=c.done?'#3a2e22':'#7a5a34';g.fillRect(sx+m,sy+m,t-2*m,t-2*m);g.strokeStyle=c.done?'#2a2018':'#b08a54';g.lineWidth=2;g.strokeRect(sx+m,sy+m,t-2*m,t-2*m);
    g.beginPath();g.moveTo(sx+m,sy+t/2);g.lineTo(sx+t-m,sy+t/2);g.stroke();if(!c.done){g.fillStyle='#ffe0a0';g.fillRect(sx+t/2-2,sy+t*.32,4,3);g.fillRect(sx+t/2-2,sy+t*.66,4,3)}
    if(c.prog>0&&!c.done){g.strokeStyle='#ffe0a0';g.lineWidth=3;g.beginPath();g.arc(sx+t/2,sy+t/2,t*.5,-Math.PI/2,-Math.PI/2+TAU*c.prog);g.stroke()}}}
function drawBlocks(x0,y0,x1,y1,pass){const t=TS*ZM;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inMap(x,y))continue;const i=idx(x,y),b=blk[i];if(!b)continue;const sx=wx(x*TS),sy=wy(y*TS),h=hsh(i);
    if(pass===0){
      if(b===3){g.fillStyle='#24201c';g.fillRect(sx,sy,t+1,t+1);g.fillStyle='#3a342c';g.fillRect(sx,sy,t+1,t*.25);dmg(sx,sy,t,bhp[i]/BK[3].hp)}
      else if(b===4){g.fillStyle='#7a5630';g.fillRect(sx+1,sy+1,t-2,t-2);g.fillStyle='#5a3e22';for(let k=1;k<4;k++)g.fillRect(sx+1,sy+t*k/4,t-2,1.5);g.fillStyle='#9a7040';g.fillRect(sx+1,sy+1,t-2,t*.12);dmg(sx,sy,t,bhp[i]/BK[4].hp)}
      else if(b===5){g.fillStyle='#6a6a6e';g.fillRect(sx+1,sy+1,t-2,t-2);g.strokeStyle='#4a4a50';g.lineWidth=1.5;g.beginPath();for(let k=1;k<3;k++){g.moveTo(sx,sy+t*k/3);g.lineTo(sx+t,sy+t*k/3)}g.moveTo(sx+t/2,sy);g.lineTo(sx+t/2,sy+t/3);g.moveTo(sx+t/4,sy+t/3);g.lineTo(sx+t/4,sy+t*2/3);g.moveTo(sx+t*3/4,sy+t/3);g.lineTo(sx+t*3/4,sy+t*2/3);g.moveTo(sx+t/2,sy+t*2/3);g.lineTo(sx+t/2,sy+t);g.stroke();g.fillStyle='#8a8a90';g.fillRect(sx+1,sy+1,t-2,t*.1);dmg(sx,sy,t,bhp[i]/BK[5].hp)}
      else if(b===6){g.strokeStyle='#a08058';g.lineWidth=t*.08;g.beginPath();for(let k=0;k<3;k++){const ox=sx+t*(.2+k*.3);g.moveTo(ox-t*.12,sy+t*.85);g.lineTo(ox+t*.06,sy+t*.15);g.moveTo(ox+t*.12,sy+t*.85);g.lineTo(ox-t*.06,sy+t*.2)}g.stroke();dmg(sx,sy,t,bhp[i]/BK[6].hp)}
      else if(b===2){g.fillStyle='#5a5a5e';g.beginPath();g.moveTo(sx+t*.15,sy+t*.75);g.lineTo(sx+t*.25,sy+t*.3);g.lineTo(sx+t*.6,sy+t*.15);g.lineTo(sx+t*.88,sy+t*.45);g.lineTo(sx+t*.8,sy+t*.85);g.closePath();g.fill();g.fillStyle='#7a7a80';g.beginPath();g.moveTo(sx+t*.28,sy+t*.35);g.lineTo(sx+t*.6,sy+t*.2);g.lineTo(sx+t*.7,sy+t*.42);g.lineTo(sx+t*.4,sy+t*.5);g.fill()}
      else if(b===1){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(sx+t*.6,sy+t*.62,t*.55,0,TAU);g.fill();g.fillStyle='#4a3220';g.fillRect(sx+t*.42,sy+t*.45,t*.16,t*.4)}}
    else if(b===1){const r=t*(.52+h*.12);g.fillStyle=h<.5?'#1f3a1c':'#24401f';g.beginPath();g.arc(sx+t/2,sy+t*.42,r,0,TAU);g.fill();g.fillStyle=h<.5?'#2d5226':'#335a2a';g.beginPath();g.arc(sx+t*.42,sy+t*.34,r*.62,0,TAU);g.fill()}}}
function dmg(sx,sy,t,f){if(f>.7)return;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.5;g.beginPath();g.moveTo(sx+t*.2,sy+t*.3);g.lineTo(sx+t*.45,sy+t*.5);g.lineTo(sx+t*.35,sy+t*.8);if(f<.4){g.moveTo(sx+t*.7,sy+t*.15);g.lineTo(sx+t*.55,sy+t*.45);g.lineTo(sx+t*.8,sy+t*.7)}g.stroke()}
function drawZ(z){const x=wx(z.x),y=wy(z.y),r=z.r*ZM,f=z.face||0,c=z.fl>0?'#ffffff':ZT[z.t].col;g.save();g.translate(x,y);g.rotate(f);
  g.strokeStyle=c;g.lineWidth=r*.38;g.lineCap='round';const sw=Math.sin(T*6+z.ph)*r*.25;g.beginPath();g.moveTo(r*.2,-r*.6);g.lineTo(r*1.3,-r*.5+sw);g.moveTo(r*.2,r*.6);g.lineTo(r*1.3,r*.5-sw);g.stroke();g.lineCap='butt';
  g.fillStyle=z.fl>0?'#fff':'#3a3a30';g.beginPath();g.ellipse(0,0,r*.75,r,0,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(r*.15,0,r*.55,0,TAU);g.fill();
  if(isNight){g.fillStyle='#ff4030';g.fillRect(r*.45,-r*.28,r*.16,r*.14);g.fillRect(r*.45,r*.14,r*.16,r*.14)}
  if(z.wind>0){g.strokeStyle='rgba(255,80,60,.8)';g.lineWidth=2;g.beginPath();g.arc(0,0,r*1.5,-.8,.8);g.stroke()}g.restore();
  if(z.hp<z.hpMax){const w=Math.max(20,r*2);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y-r-8,w,3.5);g.fillStyle='#d84a3a';g.fillRect(x-w/2,y-r-8,w*z.hp/z.hpMax,3.5)}}
function drawP(){const x=wx(P.x),y=wy(P.y),r=P.r*ZM;if(P.inv>0&&(T*20|0)%2)g.globalAlpha=.5;g.save();g.translate(x,y);g.rotate(P.face);
  const w=P.wepK;g.strokeStyle='#2a2a2a';g.lineWidth=r*.35;if(w==='blade'){const sw=P.cd>0?Math.sin(P.cd*WEP.blade.rate*Math.PI)*.9:0;g.save();g.rotate(-.5+sw);g.strokeStyle='#d8dce8';g.lineWidth=r*.22;g.beginPath();g.moveTo(r*.6,r*.5);g.lineTo(r*1.9,r*.5);g.stroke();g.restore()}
  else{g.beginPath();g.moveTo(r*.3,r*.15);g.lineTo(r*(w==='pistol'?1.5:2.1),r*.15);g.stroke()}
  g.fillStyle='#4a5a3a';g.fillRect(-r*1.05,-r*.55,r*.55,r*1.1);g.fillStyle='#c8b088';g.beginPath();g.ellipse(0,0,r*.7,r,0,0,TAU);g.fill();g.fillStyle='#2a2420';g.beginPath();g.arc(r*.1,0,r*.55,0,TAU);g.fill();g.restore();g.globalAlpha=1}
function lightLayer(dark){if(dark<=0)return;const s=.5,lw=lc.width,lh=lc.height;lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='source-over';lg.clearRect(0,0,lw,lh);lg.fillStyle=`rgba(4,6,18,${dark})`;lg.fillRect(0,0,lw,lh);
  lg.globalCompositeOperation='destination-out';const px=wx(P.x)*s,py=wy(P.y)*s,rr=TS*2.6*ZM*s;let gr=lg.createRadialGradient(px,py,rr*.2,px,py,rr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.beginPath();lg.arc(px,py,rr,0,TAU);lg.fill();
  const L=TS*8*ZM*s,a=P.face,sp=.42;gr=lg.createRadialGradient(px,py,0,px,py,L);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(.7,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.beginPath();lg.moveTo(px,py);lg.arc(px,py,L,a-sp,a+sp);lg.closePath();lg.fill();
  for(const b of bul){const x=wx(b.x0)*s,y=wy(b.y0)*s;gr=lg.createRadialGradient(x,y,0,x,y,TS*3*ZM*s);gr.addColorStop(0,'rgba(0,0,0,.8)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.beginPath();lg.arc(x,y,TS*3*ZM*s,0,TAU);lg.fill()}
  g.drawImage(lc,0,0,W,H)}
function darkness(){const tod=T%DAYLEN;let d=0;if(tod>NIGHT0-8)d=clamp((tod-(NIGHT0-8))/8,0,1);if(tod<6&&T>6)d=1-tod/6;return d*(day===7?.9:.84)}
// ============ HUD ============
let BTN=[];function mkBtns(){const s=clamp(Math.min(W,H)/420,.8,1.25),b=H-20-50*s;return[{id:'act',x:W-16-56*s,y:b-6*s,r:56*s,k:'採'},{id:'build',x:W-16-56*s-112*s,y:b+10*s,r:36*s,k:'建'},{id:'food',x:W-16-56*s-70*s,y:b-104*s,r:30*s,k:'食'},{id:'band',x:W-16-30*s,y:b-130*s,r:30*s,k:'包'}]}
const fmtClock=()=>{const tod=T%DAYLEN;return isNight?'夜':'昼'};
function drawHUD(){const s=clamp(Math.min(W,H)/420,.85,1.3),top=8;g.textBaseline='alphabetic';g.textAlign='left';
  g.fillStyle='#f4f0e4';g.font=`800 ${24*s}px "Shippori Mincho B1"`;g.fillText(`第${KN[Math.min(day,7)]}日`,12,top+24*s);const tw=g.measureText(`第${KN[Math.min(day,7)]}日`).width;
  g.font=`700 ${13*s}px "Zen Kaku Gothic New"`;g.fillStyle=isNight?(day===7?'#ff7a6a':'#a8b8ff'):'#ffe0a0';g.fillText(isNight?(day===7?'群れの夜':'夜'):'昼',12+tw+10*s,top+22*s);
  // 時計の帯
  const bw=Math.min(220*s,W*.5),bx=12,by=top+32*s,tod=T%DAYLEN;g.fillStyle='#d8b860';g.fillRect(bx,by,bw*NIGHT0/DAYLEN,6*s);g.fillStyle='#2a3060';g.fillRect(bx+bw*NIGHT0/DAYLEN,by,bw*(1-NIGHT0/DAYLEN),6*s);g.fillStyle='#fff';g.fillRect(bx+bw*tod/DAYLEN-1.5,by-3*s,3,12*s);
  g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;g.fillStyle='#e8dcc0';g.fillText(day<7?`群れの夜まで あと${7-day}日`:isNight?`夜明けまで ${Math.ceil(DAYLEN-tod)}秒`:`日暮れまで ${Math.ceil(NIGHT0-tod)}秒`,bx,by+22*s);
  g.textAlign='right';g.fillStyle='#e8dcc0';g.fillText(`倒した屍 ${kills}`,W-62,top+20*s);
  // 体力・腹
  const hw=Math.min(170*s,W*.42),hx=12,hy=touchUI?H-150*s:H-48*s;
  const bar=(y,v,c,l)=>{g.fillStyle='rgba(0,0,0,.6)';g.fillRect(hx,y,hw,10*s);g.fillStyle=c;g.fillRect(hx,y,hw*v/100,10*s);g.textAlign='left';g.fillStyle='#f4f0e4';g.font=`700 ${10.5*s}px "Zen Kaku Gothic New"`;g.fillText(l,hx+hw+6*s,y+9*s)};
  if(!touchUI||true){bar(hy,P.hp,P.hp<30?'#ff4838':'#d84a3a','体力');bar(hy+15*s,P.food,P.food<25?'#ffb040':'#c89a50','腹')}
  // 持ち物
  g.textAlign='left';g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;let ix=hx,iy=hy-12*s;const items=[['木',inv.wood,'#c8a070'],['石',inv.stone,'#b0b0b8'],['鉄屑',inv.iron,'#9ab0c8'],['弾',inv.ammo,'#ffd870'],['缶詰',inv.food,'#ffb080'],['包帯',inv.band,'#ff9aa0']];
  for(const [n,v,c] of items){const tx=`${n}${v}`;const w=g.measureText(tx).width+10*s;if(ix+w>W*.6){ix=hx;iy-=18*s}g.fillStyle='rgba(0,0,0,.5)';g.fillRect(ix,iy-12*s,w,16*s);g.fillStyle=c;g.fillText(tx,ix+5*s,iy);ix+=w+4*s}
  g.fillStyle='#f4f0e4';g.font=`800 ${14*s}px "Shippori Mincho B1"`;g.fillText(`${WEP[P.wepK].n}${P.wepK==='blade'?'':'　弾'+inv.ammo}`,hx,iy-20*s);
  if(touchUI){for(const b of BTN){const on=b.id==='build'?buildOn:TBt[b.id];g.fillStyle=on?'rgba(255,224,160,.35)':'rgba(16,18,12,.5)';g.beginPath();g.arc(b.x,b.y,b.r,0,TAU);g.fill();g.strokeStyle='rgba(244,240,228,.35)';g.lineWidth=1.5;g.stroke();
      g.fillStyle='rgba(244,240,228,.9)';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${b.r*.62}px "Shippori Mincho B1"`;g.fillText(b.k,b.x,b.y+1);g.textBaseline='alphabetic';
      if(b.id==='food'||b.id==='band'){g.font=`700 ${b.r*.4}px "Zen Kaku Gothic New"`;g.fillText(inv[b.id],b.x+b.r*.7,b.y+b.r*.9)}}
    if(stick){g.strokeStyle='rgba(244,240,228,.3)';g.lineWidth=2;g.beginPath();g.arc(stick.ox,stick.oy,50,0,TAU);g.stroke();g.fillStyle='rgba(244,240,228,.35)';g.beginPath();g.arc(stick.ox+IN.mx*50,stick.oy+IN.my*50,22,0,TAU);g.fill()}}
  // 作業の手掛かり
  if(!P.tgt){const t=actTarget();if(t){const x=wx(t.x*TS+16),y=wy(t.y*TS)-6;g.textAlign='center';g.font=`700 ${12*s}px "Zen Kaku Gothic New"`;g.fillStyle='#ffe0a0';g.fillText(t.c?`${t.c.kind}を漁る`:blk[idx(t.x,t.y)]===1?'木を切る':'岩を割る',x,y);if(!touchUI){g.fillStyle='#c4bca4';g.fillText('E 長押し',x,y-14*s)}}}
  if(hurtF>0){g.fillStyle=`rgba(200,30,30,${hurtF})`;g.fillRect(0,0,W,H)}
  if(P.hp<30){const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'rgba(200,30,30,0)');v.addColorStop(1,`rgba(200,30,30,${.3+.1*Math.sin(T*6)})`);g.fillStyle=v;g.fillRect(0,0,W,H)}}
function render(){g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#10120c';g.fillRect(0,0,W,H);if(!ter)return;const sh=shake>0?[(R()-.5)*shake,(R()-.5)*shake]:[0,0];g.save();g.translate(sh[0],sh[1]);
  const x0=Math.floor(sxw(0)/TS)-1,y0=Math.floor(syw(0)/TS)-1,x1=Math.ceil(sxw(W)/TS),y1=Math.ceil(syw(H)/TS);drawTiles(x0,y0,x1,y1);drawBlocks(x0,y0,x1,y1,0);
  if(buildOn&&state==='play'){const t=TS*ZM;g.strokeStyle='rgba(255,224,160,.18)';g.lineWidth=1;const r=4.2*TS;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(Math.hypot(x*TS+16-P.x,y*TS+16-P.y)>r)continue;g.strokeRect(wx(x*TS)+2,wy(y*TS)+2,t-4,t-4)}
    if(hoverT&&Math.hypot(hoverT.x*TS+16-P.x,hoverT.y*TS+16-P.y)<=r){g.fillStyle='rgba(255,224,160,.3)';g.fillRect(wx(hoverT.x*TS),wy(hoverT.y*TS),t,t)}}
  for(const z of Z)drawZ(z);if(P&&state!=='title')drawP();
  g.lineCap='round';for(const b of bul){g.strokeStyle=`rgba(255,230,160,${b.life/.06})`;g.lineWidth=2;g.beginPath();g.moveTo(wx(b.x0),wy(b.y0));g.lineTo(wx(b.x1),wy(b.y1));g.stroke()}g.lineCap='butt';
  for(const p of parts){g.globalAlpha=Math.min(1,p.life*3);if(p.arc!==undefined){g.strokeStyle=p.col;g.lineWidth=3;g.beginPath();g.arc(wx(P.x),wy(P.y),36*ZM,p.arc-1,p.arc+1);g.stroke()}else{g.fillStyle=p.col;g.fillRect(wx(p.x)-p.s*ZM/2,wy(p.y)-p.s*ZM/2,p.s*ZM,p.s*ZM)}}g.globalAlpha=1;
  drawBlocks(x0,y0,x1,y1,1);g.restore();
  lightLayer(state==='title'?.5:darkness());
  g.textAlign='center';for(const f of floats){g.globalAlpha=Math.min(1,f.life*2);g.fillStyle=f.c;g.font='800 14px "Shippori Mincho B1"';g.fillText(f.s,wx(f.x),wy(f.y))}g.globalAlpha=1;
  if(state==='play'||state==='over')drawHUD()}
// ============ 画面 ============
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);palUI()}
const loadRec=()=>{try{return JSON.parse(localStorage.getItem('nanayo_v1')||'{}')}catch(e){return{}}};
const saveRec=r=>{try{localStorage.setItem('nanayo_v1',JSON.stringify(r))}catch(e){}};
function recText(){const r=loadRec();const a=[];if(r.wins)a.push(`生き延びた ${r.wins}回`);if(r.days)a.push(`最長 ${r.days}日`);if(r.kills)a.push(`最多撃破 ${r.kills}`);const d=r.day&&r.day[today()];if(d)a.push(`今日の町: ${d}`);return a.join('　')}
let msgT=0;onMsg=(t,s,d=2)=>{const p=$('msg');p.innerHTML=t+(s?`<small>${s}</small>`:'');p.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>p.style.opacity=0,d*1000)};
onEnd=win=>{const r=loadRec();const dd=win?7:day;if(win)r.wins=(r.wins||0)+1;r.days=Math.max(r.days||0,dd);r.kills=Math.max(r.kills||0,kills);const res=win?'七夜を越えた':`第${KN[day]}日に倒れた`;if(daily){r.day=r.day||{};r.day[today()]=r.day[today()]||res}saveRec(r);buildOn=false;palUI();
  setTimeout(()=>{show('sEnd');$('endT').textContent=win?'七夜を越えた':endWhy==='starve'?'飢えた':'倒れた';$('endS').textContent=win?`群れの夜を耐え抜き、八日目の朝を迎えた。`:`第${KN[day]}日の${isNight?'夜':'昼'}、${endWhy==='starve'?'食べる物が尽きた。缶詰は棚から。':'屍に呑まれた。'}`;
    $('eD').textContent=win?7:day-1+(isNight?.5:0);$('eK').textContent=kills;$('eB').textContent=built;const d=new Date();
    $('shareTx').textContent=`七夜 ${daily?(d.getMonth()+1)+'/'+d.getDate()+'の町':'ふつうの町'}\n${[1,2,3,4,5,6,7].map(i=>i<day||win?'🌙':i===day?'💀':'⬛').join('')} ${res}\n倒した屍 ${kills}　建てた物 ${built}`;$('rec2').textContent=recText();$('rec').textContent=recText();setTimeout(()=>$('again').focus(),50)},win?900:1500)};
let howNext=null;function openHow(f){howNext=f;$('howGo').style.display=f?'':'none';show('sHow')}
function firstTime(f){const r=loadRec();if(r.seen){f();return}r.seen=1;saveRec(r);openHow(f)}
let lastD=false;const begin=d=>{lastD=d;initAudio();show(null);newRun(d);camX=P.x;camY=P.y;palUI()};
$('daily').onclick=()=>firstTime(()=>begin(true));$('free').onclick=()=>firstTime(()=>begin(false));$('how').onclick=()=>openHow(null);$('howGo').onclick=()=>{const f=howNext;howNext=null;if(f)f()};$('howBack').onclick=()=>show('sTitle');
$('again').onclick=()=>begin(lastD);$('toTitle').onclick=()=>{state='title';show('sTitle')};
$('copy').onclick=()=>{const t=$('shareTx').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('copy').textContent='コピーした'},()=>{$('copy').textContent='選択して写してください'});setTimeout(()=>$('copy').textContent='結果をコピー',1800)};
$('mute').onclick=()=>{initAudio();setMute(!muted)};$('rec').textContent=recText();
function palUI(){const on=buildOn&&state==='play';$('pal').classList.toggle('on',on);if(!on)return;$('pal').innerHTML=BUILD.map(b=>`<button class="pc ${b.id===bsel?'sel':''}" data-b="${b.id}" ${canPay(b.cost)?'':'disabled'}>${b.n}<small>${Object.entries(b.cost).map(([k,v])=>RES[k]+v).join('・')}</small></button>`).join('')+'<button class="pc" data-b="x">閉じる<small>B</small></button>';
  for(const e of $('pal').querySelectorAll('.pc'))e.onclick=()=>{const v=e.dataset.b;if(v==='x'){buildOn=false;palUI();return}if(v==='ammo'){craftAmmo();palUI();return}bsel=+v;sfx.click();palUI()}}
// ============ 入力 ============
const TBt={},PT=new Map();let stick=null;
function btnAt(x,y){for(const b of BTN)if(Math.hypot(x-b.x,y-b.y)<b.r*1.15)return b;return null}
function syncT(){for(const k in TBt)TBt[k]=false;for(const v of PT.values())if(v.b)TBt[v.b]=true;keyUpd()}
cv.addEventListener('pointerdown',e=>{initAudio();if(state!=='play')return;if(e.pointerType==='touch')touchUI=true;cv.setPointerCapture(e.pointerId);
  const b=touchUI?btnAt(e.clientX,e.clientY):null;if(b){PT.set(e.pointerId,{b:b.id});if(b.id==='build'){buildOn=!buildOn;sfx.click();palUI()}else if(b.id==='food'||b.id==='band')useItem(b.id);syncT();return}
  const info={b:null,sx:e.clientX,sy:e.clientY,t0:performance.now(),moved:false};PT.set(e.pointerId,info);
  if(touchUI&&(e.clientX<W*.6||!buildOn)&&!stick){stick={id:e.pointerId,ox:e.clientX,oy:e.clientY};info.stick=1}
  if(!touchUI&&buildOn){const t={x:Math.floor(sxw(e.clientX)/TS),y:Math.floor(syw(e.clientY)/TS)};tryBuild(t)}});
function tryBuild(t){const r=buildAt(t.x,t.y);if(r&&r!=='ok'){onMsg('',r,1.2);sfx.click()}palUI()}
addEventListener('pointermove',e=>{hoverT={x:Math.floor(sxw(e.clientX)/TS),y:Math.floor(syw(e.clientY)/TS)};const info=PT.get(e.pointerId);if(!info)return;if(Math.hypot(e.clientX-(info.sx||0),e.clientY-(info.sy||0))>10)info.moved=true;
  if(stick&&stick.id===e.pointerId){let dx=(e.clientX-stick.ox)/50,dy=(e.clientY-stick.oy)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}IN.mx=dx;IN.my=dy}});
const pend=e=>{const info=PT.get(e.pointerId);if(!info)return;PT.delete(e.pointerId);if(stick&&stick.id===e.pointerId){stick=null;IN.mx=0;IN.my=0;keyUpd()}
  if(touchUI&&buildOn&&!info.b&&!info.moved&&performance.now()-info.t0<400){hoverT={x:Math.floor(sxw(e.clientX)/TS),y:Math.floor(syw(e.clientY)/TS)};tryBuild(hoverT)}syncT()};
addEventListener('pointerup',pend);addEventListener('pointercancel',pend);
const K={};function keyUpd(){if(!stick){IN.mx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0);IN.my=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)}IN.act=K.KeyE||K.Space||TBt.act}
addEventListener('keydown',e=>{if(e.code==='KeyM'){setMute(!muted);return}if(state!=='play')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();K[e.code]=true;
  if(!e.repeat){if(e.code==='KeyB'){buildOn=!buildOn;palUI()}if(e.code==='KeyF')useItem('food');if(e.code==='KeyH')useItem('band');const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(n>=0&&buildOn){if(n===3)craftAmmo();else bsel=BUILD[n].id;palUI()}}keyUpd()});
addEventListener('keyup',e=>{K[e.code]=false;keyUpd()});addEventListener('blur',()=>{for(const k in K)K[k]=false;PT.clear();stick=null;IN.mx=IN.my=0;syncT()});
// ============ ループ ============
let last=performance.now(),acc=0,botF=null,palT=0;
function step(dt){if(botF&&state==='play')botF();tick(dt);if(P){camX=lerp(camX,P.x,1-Math.exp(-dt*6));camY=lerp(camY,P.y,1-Math.exp(-dt*6))}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  if(state==='play'){acc+=dt;let k=0;while(acc>=1/60&&k++<5){step(1/60);acc-=1/60}if(k>=5)acc=0;palT+=dt;if(buildOn&&palT>.5){palT=0;palUI()}}
  else if(state==='title'){T+=dt*.2;camX+=dt*20;if(camX>48*TS)camX=14*TS}
  render()}
genMap(99);P={x:31*TS,y:31*TS,r:10,face:0,hp:100,food:100,wepK:'blade'};camX=20*TS;camY=24*TS;T=30;resize();requestAnimationFrame(frame);
window.__ny={get state(){return state},get P(){return P},IN,get Z(){return Z},get inv(){return inv},get weps(){return weps},get day(){return day},get T(){return T},set T(v){T=v},get isNight(){return isNight},get kills(){return kills},get crates(){return crates},get blk(){return blk},get bhp(){return bhp},
  newRun,step,set bot(f){botF=f},buildAt,set bsel(v){bsel=v},actTarget,idx,TS,MW,MH,get endWhy(){return endWhy},useItem,craftAmmo,get built(){return built},solidAt,get dist(){return dist}};
}
