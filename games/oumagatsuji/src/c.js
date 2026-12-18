
// ============ 路地の生成（日付シードで全員同じ） ============
const HW=2.6,GOAL=7;
const SIGNS=['米','酒','薬','湯','茶','本','魚','肉','花','菓子','蕎麦','金物','豆腐','時計','傘','鍋','餅','油','呉服','玩具'];
const WOOD=[[92,60,40],[110,72,46],[72,50,38],[84,58,44]],PLAS=[[206,190,162],[186,174,152],[196,180,150],[170,158,140]];
const NOREN=[[38,58,112],[152,38,34],[224,216,200],[104,66,40],[40,90,70]];
const SIGNBG=[[[240,232,214],[24,20,20]],[[176,34,30],[250,240,220]],[[24,22,26],[236,212,150]],[[34,60,110],[240,236,226]]];
function genScene(seed){const r=rng(seed);const sc={seed,L:40,shops:[],lan:[],poles:[],wires:[],crows:[],props:[],fx:{},mirror:false,shadow:1,skyHue:0,suns:1};
  const L=sc.L;
  for(const s of[-1,1]){let z=-6;let i=0;while(z<L){let kind=r()<.1&&z>4?'gap':pick(r,['shop','shop','shop','shutter','house','house']);let w=kind==='gap'?1.1:3.4+r()*2.4;if(z+w>L-1.5){w=L-z}
      const sh={side:s,z0:z,z1:z+w,kind,base:pick(r,kind==='house'?WOOD:kind==='shutter'?PLAS:WOOD),up:pick(r,PLAS),roof:[38+r()*12|0,34+r()*10|0,40+r()*12|0],
        noren:{col:pick(r,NOREN),crest:pick(r,['circle','diamond','bar','none'])},win:{lit:r()<.35,fig:false},interior:[255,196+r()*30|0,130+r()*40|0],sign:null,i:i++};
      if((kind==='shop'||kind==='house')&&r()<.62&&z>-3){const[bg,fg]=pick(r,SIGNBG);sh.sign={tx:pick(r,SIGNS),bg,fg,mirror:false,blank:false}}
      sc.shops.push(sh);z+=w}}
  // 少なくともシャッターと看板が2つ
  const vis=sc.shops.filter(s=>s.z0>2&&s.z1<L-2&&s.kind!=='gap');if(!vis.some(s=>s.kind==='shutter'))pick(r,vis).kind='shutter';
  let ns=sc.shops.filter(s=>s.sign&&s.z0>0).length;for(const s of vis){if(ns>=3)break;if(!s.sign&&s.kind!=='shutter'){const[bg,fg]=pick(r,SIGNBG);s.sign={tx:pick(r,SIGNS),bg,fg,mirror:false,blank:false};ns++}}
  // 提灯の列
  const lanCol=r()<.75?[220,52,38]:[236,228,206];
  for(const s of[-1,1])for(let z=1.5+(s>0?.8:0);z<L-1;z+=1.6)sc.lan.push({x:s*(HW-.55),y:2.45,z,col:lanCol,lit:true,eye:false,ph:r()*TAU,side:s});
  // 電柱と電線
  const ps=r()<.5?-1:1;for(const z of[5+r()*3,19+r()*3,33+r()*3])sc.poles.push({x:ps*(HW-.35),z,tilt:0});
  for(let i=0;i<sc.poles.length-1;i++){const a=sc.poles[i],b=sc.poles[i+1];sc.wires.push({a:[a.x,6.1,a.z],b:[b.x,6.1,b.z],sag:.5},{a:[a.x+.3*ps*-1,5.8,a.z],b:[b.x+.3*ps*-1,5.8,b.z],sag:.6})}
  for(const p of sc.poles)sc.wires.push({a:[p.x,5.6,p.z],b:[-ps*HW,5.2,p.z+3],sag:.4});
  sc.wires.push({a:[sc.poles[2].x,6.1,sc.poles[2].z],b:[ps*(HW-.35),6.1,L+12],sag:.6});
  const cw=sc.wires[2];for(let i=0;i<3;i++)sc.crows.push({w:2,t:.35+i*.12,look:r()<.5?-1:1,red:false});
  // 小物
  const side=()=>r()<.5?-1:1;
  const used=[];const freeZ=(a,b)=>{for(let k=0;k<20;k++){const z=a+r()*(b-a);if(used.every(u=>Math.abs(u-z)>2.2)){used.push(z);return z}}return a+r()*(b-a)};
  for(const p of sc.poles)used.push(p.z);
  const vs=side();sc.props.push({type:'vend',side:vs,x:vs*(HW-.4),z:freeZ(6,30),col:'white'});
  const bs=side();sc.props.push({type:'bike',side:bs,x:bs*(HW-.45),z:freeZ(4,34),up:false});
  for(let i=0;i<2;i++){const s=side();sc.props.push({type:'plant',side:s,x:s*(HW-.35),z:freeZ(3,36),k:1})}
  const cs=side(),cz=freeZ(8,30);sc.props.push({type:'bench',side:cs,x:cs*(HW-.5),z:cz});
  sc.props.push({type:'cat',side:cs,x:cs*(HW-.5),z:cz,col:pick(r,[[28,24,26],[230,224,214],[200,140,70]]),k:1,on:'bench',watch:false,look:-cs});
  const pw=sc.shops.filter(s=>s.kind==='shutter'&&s.z0>2&&s.z1<L-2);const pst=pw.length?pick(r,pw):vis[0];
  sc.props.push({type:'poster',side:pst.side,z:(pst.z0+pst.z1)/2,eyes:false});
  sc.props.push({type:'jizo',side:-1,x:-(HW+.5),z:L+.6,turn:false,bib:[200,40,36]});
  sc.props.push({type:'cmirror',side:1,x:HW+.4,z:L+4.6,fig:false});
  sc.skyHue=r()*16-8;
  return sc}

// ============ 異変 ============
// sev 1=分かりやすい 2=ふつう 3=気づきにくい
const ANOM=[
 {id:'lanColor',n:'青白い提灯',sev:1,ap(sc,r){const l=pick(r,sc.lan.filter(l=>l.z>8&&l.z<sc.L-4));l.col=[150,200,255];sc.tgt=l.z}},
 {id:'lanEye',n:'目のある提灯',sev:1,ap(sc,r){const l=pick(r,sc.lan.filter(l=>l.z>10&&l.z<sc.L-4));l.eye=true;sc.tgt=l.z}},
 {id:'lanOff',n:'灯の消えた提灯',sev:1,ap(sc,r){for(const l of sc.lan)l.lit=false}},
 {id:'lanMissing',n:'欠けた提灯',sev:2,ap(sc,r){const c=sc.lan.filter(l=>l.z>8&&l.z<sc.L-6);const l=pick(r,c);sc.lan.splice(sc.lan.indexOf(l),1);sc.tgt=l.z}},
 {id:'lanSway',n:'風もなく揺れる提灯',sev:2,ap(sc){sc.fx.sway=1}},
 {id:'lanFollow',n:'後ろから消えていく灯',sev:2,ap(sc){sc.fx.follow=1}},
 {id:'signMirror',n:'裏返った看板',sev:2,ap(sc,r){const s=pick(r,sc.shops.filter(s=>s.sign&&s.z0>4&&s.z1<sc.L-3));s.sign.mirror=true;sc.tgt=s.z0}},
 {id:'signBlank',n:'字のない看板',sev:3,ap(sc,r){const s=pick(r,sc.shops.filter(s=>s.sign&&s.z0>4&&s.z1<sc.L-3));s.sign.blank=true;sc.tgt=s.z0}},
 {id:'signSwap',n:'入れ替わった看板',sev:3,ap(sc,r){const c=sc.shops.filter(s=>s.sign&&s.z0>0&&s.z1<sc.L-2);const a=c[0],b=c[c.length-1];if(a&&b&&a!==b){const t=a.sign.tx;a.sign.tx=b.sign.tx;b.sign.tx=t;if(a.sign.tx===b.sign.tx)a.sign.tx='鬼'}}},
 {id:'norenColor',n:'色の変わった暖簾',sev:2,ap(sc,r){const s=pick(r,sc.shops.filter(s=>s.kind==='shop'&&s.z0>2&&s.z1<sc.L-2));const old=s.noren.col;s.noren.col=NOREN.filter(c=>c!==old)[r()*4|0];if(s.noren.col[0]===old[0])s.noren.col=[90,20,110];sc.tgt=s.z0}},
 {id:'norenWind',n:'吹き上がる暖簾',sev:2,ap(sc){sc.fx.norenUp=1}},
 {id:'shutterOpen',n:'半開きのシャッター',sev:1,ap(sc,r){const s=pick(r,sc.shops.filter(s=>s.kind==='shutter'&&s.z0>2&&s.z1<sc.L-2));s.open=true;sc.tgt=s.z0}},
 {id:'windowFig',n:'二階の人影',sev:2,ap(sc,r){const s=pick(r,sc.shops.filter(s=>s.kind!=='gap'&&s.z0>6&&s.z1<sc.L-2));s.win.lit=true;s.win.fig=true;sc.tgt=s.z0-4}},
 {id:'poleTilt',n:'傾いた電柱',sev:2,ap(sc,r){const p=pick(r,sc.poles);p.tilt=.12;sc.tgt=p.z}},
 {id:'wireDown',n:'垂れ下がった電線',sev:2,ap(sc){sc.wires[0].sag=4.6}},
 {id:'catTwo',n:'二匹の猫',sev:2,ap(sc){const c=sc.props.find(p=>p.type==='cat');sc.props.push({...c,x:c.x,z:c.z+1.1,twin:1});sc.tgt=c.z}},
 {id:'catGone',n:'いない猫',sev:3,ap(sc){const c=sc.props.find(p=>p.type==='cat');sc.props.splice(sc.props.indexOf(c),1)}},
 {id:'catBig',n:'大きすぎる猫',sev:1,ap(sc){const c=sc.props.find(p=>p.type==='cat');c.k=3.2;sc.tgt=c.z}},
 {id:'catWatch',n:'目で追う猫',sev:2,ap(sc){const c=sc.props.find(p=>p.type==='cat');c.watch=true;sc.tgt=c.z}},
 {id:'shadowFlip',n:'逆を向く影',sev:2,ap(sc){sc.shadow=-1}},
 {id:'shadowMan',n:'持ち主のいない影',sev:1,ap(sc,r){const z=14+r()*14;sc.props.push({type:'shadowman',x:(r()-.5)*1.6,z});sc.tgt=z}},
 {id:'skyGreen',n:'緑の夕焼け',sev:1,ap(sc){sc.skyHue=110}},
 {id:'twoSuns',n:'二つの夕日',sev:2,ap(sc){sc.suns=2}},
 {id:'mirror',n:'鏡写しの路地',sev:3,ap(sc){sc.mirror=true}},
 {id:'dupShop',n:'同じ店が二軒',sev:3,ap(sc,r){const c=sc.shops.filter(s=>s.kind==='shop'&&s.z0>4&&s.z1<sc.L-8);const a=pick(r,c);const b=sc.shops.find(s=>s.side===a.side&&Math.abs(s.z0-a.z1)<.01);if(b){Object.assign(b,{kind:a.kind,base:a.base,up:a.up,roof:a.roof,noren:{...a.noren},win:{...a.win},sign:a.sign?{...a.sign}:null})}}},
 {id:'jizoTurn',n:'背を向けた地蔵',sev:2,ap(sc){sc.props.find(p=>p.type==='jizo').turn=true}},
 {id:'mirrorFig',n:'カーブミラーの中の誰か',sev:2,ap(sc){sc.props.find(p=>p.type==='cmirror').fig=true}},
 {id:'figureEnd',n:'辻に立つ影',sev:1,ap(sc){sc.props.push({type:'figure',x:.4,z:sc.L+2.2,vanish:true})}},
 {id:'footprints',n:'濡れた足跡',sev:2,ap(sc,r){sc.props.push({type:'steps',x0:(r()-.5)*1.5})}},
 {id:'crowsRed',n:'こちらを見る烏',sev:2,ap(sc){for(const c of sc.crows){c.red=true;c.look=0}sc.crows.push({w:2,t:.75,look:0,red:true},{w:2,t:.62,look:0,red:true})}},
 {id:'vendRed',n:'赤く灯る自販機',sev:2,ap(sc){const v=sc.props.find(p=>p.type==='vend');v.col='red';sc.tgt=v.z}},
 {id:'bikeUp',n:'逆さの自転車',sev:2,ap(sc){const v=sc.props.find(p=>p.type==='bike');v.up=true;sc.tgt=v.z}},
 {id:'plantBig',n:'育ちすぎた鉢植え',sev:1,ap(sc){const v=sc.props.find(p=>p.type==='plant');v.k=3;sc.tgt=v.z}},
 {id:'umbrella',n:'開いた傘',sev:1,ap(sc,r){const z=16+r()*14;sc.props.push({type:'umbrella',x:(r()-.5)*1.2,z});sc.tgt=z}},
 {id:'posterEyes',n:'目が動く貼り紙',sev:2,ap(sc){const v=sc.props.find(p=>p.type==='poster');v.eyes=true;sc.tgt=v.z}},
 {id:'fogEnd',n:'辻の向こうの闇',sev:1,ap(sc){sc.fx.dark=1}},
 {id:'gutterHand',n:'側溝の手',sev:1,ap(sc,r){const s=r()<.5?-1:1,z=12+r()*18;sc.props.push({type:'hand',x:s*(HW-.2),z});sc.tgt=z}},
 {id:'stepsExtra',n:'一つ多い足音',sev:2,audio:1,ap(sc){sc.fx.steps2=1}},
 {id:'festWarp',n:'歪んだ祭囃子',sev:3,audio:1,ap(sc){sc.fx.fest=1}},
 {id:'doorHand',n:'戸の隙間の手',sev:2,ap(sc,r){const hs=sc.shops.filter(s=>s.kind==='house'&&s.z0>3&&s.z1<sc.L-3);if(hs.length){const h=pick(r,hs);h.door=true;sc.tgt=h.z0}else{const s=pick(r,sc.shops.filter(s=>s.kind==='shop'&&s.z0>3&&s.z1<sc.L-3));s.kind='house';s.door=true;sc.tgt=s.z0}}},
];
// その日の異変の順番（分かりやすいものから）
function dayOrder(seed){const r=rng(seed*977+5);const a=ANOM.map(x=>({x,k:x.sev+r()*1.6}));a.sort((p,q)=>p.k-q.k);return a.map(o=>o.x.id)}
function walkPlan(seed,idx,used){if(idx===0)return null;const r=rng(seed*1013+idx*7919);if(r()>=.56)return null;
  const ord=dayOrder(seed);const id=ord.find(i=>!used.has(i))||ord[r()*ord.length|0];return id}
function buildWalk(seed,id){const sc=genScene(seed);if(id){const a=ANOM.find(x=>x.id===id);try{a.ap(sc,rng(seed*31+id.length*7))}catch(e){console.warn(e)}}return sc}
