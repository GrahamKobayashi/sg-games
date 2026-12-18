
// ============ 世界の決まり ============
const DAYS=7;
const QUEUE=[6,7,8,8,9,9,10];
const SPIES=[0,0,0,1,1,2,2];
const DAYLEN=150;
const dateOf=d=>9+d;               // 一日目＝卯月十日
const dstr=n=>'卯月'+kan(n)+'日';
const PROV=['武蔵','相模','駿河','甲斐','信濃','越後','尾張','近江','伊勢','上野','美濃','下総'];
const DEST=['江戸','京','大坂','伊勢','日光','善光寺','江戸','名古屋'];
const OFFICES=[
  {id:'machi',n:'町奉行',k:'町',sh:'circle',fk:'叮'},
  {id:'jisha',n:'寺社奉行',k:'寺',sh:'oct',fk:'侍'},
  {id:'dai',n:'代官所',k:'代',sh:'square',fk:'伐'},
  {id:'sho',n:'庄屋',k:'庄',sh:'gourd',fk:'圧'}];
const SHAPES=['circle','oct','square','gourd'];
const OCC=[
  {id:'kusuri',n:'薬売り',sex:'m',goods:['丸薬','膏薬','薬箱'],shop:'薬屋',sk:'薬',ans:'薬の行商でございます',of:'machi',w:3},
  {id:'gofuku',n:'呉服商',sex:'m',goods:['反物','帯'],shop:'呉服屋',sk:'呉',ans:'反物を商いに参ります',of:'machi',w:2},
  {id:'koma',n:'小間物売り',sex:'a',goods:['櫛','簪','紅'],shop:'小間物屋',sk:'小',ans:'櫛や簪を売り歩いております',of:'machi',w:2},
  {id:'daiku',n:'大工',sex:'m',goods:['鉋','鑿','墨壺'],shop:'普請場',sk:'大',ans:'普請の仕事を探しに',of:'machi',w:2},
  {id:'kaji',n:'鍛冶',sex:'m',goods:['鎚','やっとこ'],shop:'鍛冶屋',sk:'鍛',ans:'鍛冶の腕を売りに参ります',of:'dai',w:2},
  {id:'sou',n:'僧',sex:'m',goods:['経本','数珠'],shop:'寺',sk:'寺',ans:'修行の旅でございます',of:'jisha',w:2},
  {id:'junrei',n:'巡礼',sex:'a',goods:['納経帳','鈴'],shop:null,ans:'お参りの旅でございます',of:'jisha',w:2},
  {id:'hikyaku',n:'飛脚',sex:'m',goods:['封書','状箱'],shop:'飛脚問屋',sk:'飛',ans:'急ぎの文を届けに',of:'machi',w:2},
  {id:'hyaku',n:'百姓',sex:'a',goods:['米','干し柿'],shop:'茶屋',sk:'茶',ans:'親類を訪ねに参ります',of:'sho',w:3},
  {id:'ronin',n:'浪人',sex:'m',goods:['刀','握り飯'],shop:'用心棒',sk:'用',ans:'仕官の口を探しております',of:'dai',w:1},
  {id:'gei',n:'旅芸人',sex:'a',goods:['三味線','扇'],shop:'芝居小屋',sk:'芝',ans:'芝居の巡業でございます',of:'machi',w:2},
];
const TRADE=new Set(['kusuri','gofuku','koma','daiku','kaji','gei']);
const COMMON=['手拭い','草鞋','握り飯','財布','煙管','笠','竹筒'];
const MN=['与吉','源太','伊之助','茂平','清次','嘉助','権兵衛','仙蔵','卯之吉','半次郎','長八','弥七','佐吉','文吉','亀蔵','藤助','留吉','市松','彦六','新三'];
const FN=['おはる','おきく','お栄','おみつ','おせん','おりん','お志乃','おとき','おふく','お糸','おその','おまさ'];
const RN=['榊 源之丞','片桐 主水','真壁 兵庫','柘植 十内','三輪 左近','戸田 隼人'];
const SN=['了念','慈海','宗円','玄達','道覚','恵心'];
const AGES=['若','中年','老'];
const FEATS=['なし','左頬にほくろ','右目に傷','太い眉','口ひげ'];
const KIMONO=['#4a5a6e','#6b4a32','#3e5a44','#7a3b30','#5a4a6a','#806a3a','#2e3c52','#5e5e52','#8a5a4a'];
const SKIN=['#e8c4a0','#d8b08a','#c99a74'];
const SHAPE=['丸顔','面長','角顔'];
const RULES=[
  {d:1,t:'手形の<b>期限</b>が今日より前なら止める。'},
  {d:1,t:'手形の<b>印</b>は規則帳の四つと形も字も同じであること。'},
  {d:2,t:'手形の<b>人相</b>（年頃・特徴）が本人と違えば止める。'},
  {d:3,t:'女は<b>女手形</b>が要る。名が手形と違っても止める。'},
  {d:3,t:'<b>江戸へ向かう者</b>の荷に<b>鉄砲</b>があれば止める（入り鉄砲）。'},
  {d:4,t:'<b>密偵</b>が紛れる。問いへの答えが手形と食い違えば止める。'},
  {d:4,t:'<b>飛脚でない者の封書</b>は密書の恐れ。止める。'},
  {d:5,t:'<b>手配書</b>の者は名を変えていても止める。'},
  {d:6,t:'商人・職人・芸人は<b>鑑札</b>が要る。商いが手形の用向きと違えば止める。'},
];
const DAYNOTE=['着任の朝。まずは手形の期限と印を見よ。','人相書きの通りの顔か、よく見比べよ。','入り鉄砲に出女。荷を改め、女手形を確かめよ。','手形の正しい者の中に密偵が紛れ始めた。落ち着かぬ者には問え。','押し込みの一味が峠を越えるという。手配書を見よ。','商いの者には鑑札を求めることになった。','七日目。人の多い日だ。全てを見よ。'];
const FAULT_MSG={exp:'期限切れの手形',seal:'偽の印',face:'人相の違う者',onna:'女手形の不備',gun:'江戸へ向かう鉄砲',wanted:'手配書の者',kansatsu:'鑑札の不備',lie:'答えの食い違う者',letter:'飛脚でない者の封書'};

// ============ 旅人の生成 ============
function wpick(r,a){let s=0;for(const o of a)s+=o.w;let x=r()*s;for(const o of a){x-=o.w;if(x<0)return o}return a[a.length-1]}
function mkFace(r,sex,occ,age,feat){return{skin:pick(r,SKIN),shape:Math.floor(r()*3),kimono:pick(r,KIMONO),kim2:pick(r,KIMONO),pat:Math.floor(r()*3),age,feat,sex,hair:occ==='sou'?'bald':occ==='ronin'?'ronin':sex==='f'?'shimada':occ==='junrei'?'kasa':occ==='hikyaku'?'hachi':'mage',eye:r()*.3,brow:r()*.4}}
function sigOf(f){return f.age+'|'+f.feat+'|'+f.shape+'|'+(f.hair==='kasa'||f.hair==='hachi'?'mage':f.hair)}
function genWanted(r,day){const out=[];const crimes=['押し込み','火付け','人斬り','騙り'];const nick=['鼬の辰','赤目の勘八','闇夜の伝蔵','狐の小平','般若のお吟','鬼灯の千代'];
  const used=new Set();for(let i=0;i<2;i++){const sex=r()<.2?'f':'m';const occ=sex==='f'?pick(r,['koma','gei','hyaku']):pick(r,['kusuri','daiku','kaji','hyaku','gofuku']);
    const f=mkFace(r,sex,occ,pick(r,AGES),pick(r,sex==='f'?FEATS.slice(1,4):FEATS.slice(1)));
    const nk=pick(r,(sex==='f'?nick.slice(4):nick.slice(0,4)).filter(x=>!used.has(x)));used.add(nk);
    out.push({nick:nk,crime:pick(r,crimes),face:f,occ})}
  return out}
function genDay(seed,day){
  const r=rng(seed*7919+day*104729);const n=QUEUE[day-1];const T=dateOf(day);
  const wanted=day>=5?genWanted(r,day):[];const wsig=new Set(wanted.map(w=>sigOf(w.face)));
  const spyAt=new Set();while(spyAt.size<SPIES[day-1]){spyAt.add(1+Math.floor(r()*(n-1)))}
  const faultP=[.3,.38,.42,.4,.42,.45,.45][day-1];
  const list=[];
  for(let i=0;i<n;i++){
    const occ=wpick(r,OCC);let sex=occ.sex==='a'?(r()<.5?'f':'m'):occ.sex;if(day<3&&sex==='f'&&r()<.5)sex='m';
    const name=occ.id==='ronin'?pick(r,RN):occ.id==='sou'?pick(r,SN):sex==='f'?pick(r,FN):pick(r,MN);
    const age=pick(r,AGES);let feat=pick(r,FEATS);if(sex==='f'&&feat==='口ひげ')feat='なし';
    const face=mkFace(r,sex,occ.id,age,feat);
    let guard=0;while(wsig.has(sigOf(face))&&guard++<9){face.feat=pick(r,sex==='f'?FEATS.slice(0,4):FEATS);}
    const office=OFFICES.find(o=>o.id===occ.of);
    const prov=pick(r,PROV);let dest=pick(r,DEST);
    const doc={name,prov,dest,use:occ.n,exp:T+Math.floor(r()*9),age,feat:face.feat,office:office.id,seal:{k:office.k,sh:office.sh}};
    const cargo=[pick(r,COMMON),pick(r,COMMON.filter(c=>c!==COMMON[0])),...occ.goods.slice(0,1+Math.floor(r()*occ.goods.length))];
    const t={i,occ:occ.id,occN:occ.n,sex,name,face,doc,cargo:[...new Set(cargo)],onna:null,kansatsu:null,
      ans:{home:prov+'から参りました',dest:dest+'へ参ります',use:occ.ans},nervous:r()<.15,fault:null,spy:false,tell:null,wanted:null,opens:!!occ.shop&&r()<.65};
    if(sex==='f'&&day>=3)t.onna={name,office:'machi',seal:{k:'町',sh:'circle'}};
    if(TRADE.has(occ.id)&&day>=6)t.kansatsu={name,trade:occ.n,goods:occ.goods.slice(0,2).join('・')};
    // 不備を一つ仕込む
    if(spyAt.has(i)){t.spy=true;t.nervous=r()<.7;t.opens=false;
      const tells=['home','dest','use','letter'];t.tell=pick(r,tells);
      if(t.tell==='home')t.ans.home=pick(r,PROV.filter(p=>p!==prov))+'から参りました';
      if(t.tell==='dest')t.ans.dest=pick(r,DEST.filter(p=>p!==dest))+'へ参ります';
      if(t.tell==='use'){const o2=pick(r,OCC.filter(o=>o.id!==occ.id&&o.ans!==occ.ans));t.ans.use=o2.ans}
      if(t.tell==='letter'){if(occ.id==='hikyaku'){t.tell='home';t.ans.home=pick(r,PROV.filter(p=>p!==prov))+'から参りました'}else t.cargo.splice(1+Math.floor(r()*t.cargo.length),0,'封書')}
      t.fault=t.tell==='letter'?'letter':'lie';
    }else if(r()<faultP){
      const opts=['exp','seal'];if(day>=2)opts.push('face','face');if(day>=3){if(sex==='f')opts.push('onna','onna');opts.push('gun')}
      if(day>=5&&(face.hair==='mage'||face.hair==='shimada')&&wanted.some(w=>w.face.sex===sex))opts.push('wanted','wanted');if(day>=6&&t.kansatsu)opts.push('kansatsu','kansatsu');
      const f=pick(r,opts);t.fault=f;t.opens=false;
      if(f==='exp')doc.exp=T-1-Math.floor(r()*5);
      if(f==='seal'){if(r()<.5){doc.seal.sh=pick(r,SHAPES.filter(s=>s!==doc.seal.sh))}else doc.seal.k=office.fk}
      if(f==='face'){if(r()<.5){doc.age=pick(r,AGES.filter(a=>a!==face.age))}else{doc.feat=pick(r,FEATS.filter(x=>x!==face.feat&&!(sex==='f'&&x==='口ひげ')))}}
      if(f==='onna'){if(r()<.5)t.onna=null;else t.onna.name=pick(r,FN.filter(x=>x!==name))}
      if(f==='gun'){doc.dest='江戸';t.ans.dest='江戸へ参ります';t.cargo.splice(1,0,'鉄砲')}
      if(f==='wanted'){const w=pick(r,wanted.filter(w=>w.face.sex===sex));const wf=w.face;Object.assign(face,{age:wf.age,feat:wf.feat,shape:wf.shape,skin:wf.skin,eye:wf.eye,brow:wf.brow});doc.age=wf.age;doc.feat=wf.feat;t.wanted=w.nick}
      if(f==='kansatsu'){if(r()<.5)t.kansatsu=null;else t.kansatsu.trade=pick(r,OCC.filter(o=>TRADE.has(o.id)&&o.id!==occ.id)).n}
    }
    if(!t.spy&&t.fault!=='gun'&&t.cargo.includes('鉄砲'))t.cargo=t.cargo.filter(c=>c!=='鉄砲');
    list.push(t)}
  return{list,wanted}}
// 実際の判定（規則にもとづく正解）
function truthFaults(t,day){const T=dateOf(day),f=[];const d=t.doc;
  if(d.exp<T)f.push('exp');
  const of=OFFICES.find(o=>o.id===d.office);if(d.seal.k!==of.k||d.seal.sh!==of.sh)f.push('seal');
  if(day>=2&&(d.age!==t.face.age||d.feat!==t.face.feat))f.push('face');
  if(day>=3&&t.sex==='f'&&(!t.onna||t.onna.name!==d.name))f.push('onna');
  if(day>=3&&d.dest==='江戸'&&t.cargo.includes('鉄砲'))f.push('gun');
  if(day>=4&&t.spy)f.push(t.fault);
  if(day>=5&&t.wanted)f.push('wanted');
  if(day>=6&&TRADE.has(t.occ)&&(!t.kansatsu||t.kansatsu.trade!==d.use))f.push('kansatsu');
  return f}
// 指摘の当たり（どの項目を押せば正しい指摘か）
const FAULT_FIELDS={exp:['exp'],seal:['seal'],face:['age','feat','face'],onna:['onna','name'],gun:['cargo:鉄砲','dest'],wanted:['face'],kansatsu:['kansatsu','use'],lie:['ans:home','ans:dest','ans:use'],letter:['cargo:封書']};

// ============ 町 ============
const UPS=[
  {id:'hidokei',k:'日',n:'日時計',d:'一日の刻が30秒のびる',c:220},
  {id:'cha',k:'茶',n:'番茶',d:'問いと荷改めが速くなる',c:180},
  {id:'mushi',k:'虫',n:'虫眼鏡',d:'期限切れの日付が赤く滲む',c:300},
  {id:'inei',k:'印',n:'印影帳',d:'偽の印に薄い×が浮かぶ',c:340},
  {id:'inu',k:'犬',n:'番犬',d:'荷の鉄砲と封書に吠える',c:380},
  {id:'tsuke',k:'届',n:'付け届け',d:'叱責を一つ消す',c:260,rep:1.6},
  {id:'matsuri',k:'祭',n:'宿場の祭り',d:'町の店すべてが一段育つ',c:450,rep:1.8},
];
function townMult(T){const types=new Set(T.shops.filter(s=>s.lvl>0).map(s=>s.type)).size;const lv=T.shops.reduce((a,s)=>a+s.lvl,0);return(1+.1*types)*(1+.05*lv)}
function townPop(T){let p=80;for(const s of T.shops)p+=s.lvl*24;return Math.round(p*townMult(T))}
function townIncome(T){let s=0;for(const sh of T.shops)s+=sh.lvl*14;return Math.round(s*townMult(T))}
