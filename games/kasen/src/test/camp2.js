(()=>{const N=+(window.NRUN||30),CI=+(window.CI||0);__ks.setCamp(CI);const C=__ks.CAMPS[CI];const L=C.ops.length;
const res={ok:0,fail:[],opW:Array(L).fill(0),opN:Array(L).fill(0),t:[]};
const PERK=['ap','mag','quick','light','plate','vital','medic','pack','eye','frenzy','grit','lead','boom','steady','back','vamp'];
for(let r=0;r<N;r++){let op=0,resv=3,cr=C.cr||0;const upg={fire:0,armor:0,move:0,gear:0,squad:0},perks={};const unl=C.unl.slice();
  while(op<L){const pick=unl[Math.floor(Math.random()*unl.length)];
    for(let g=0;g<20;g++){const ks=Object.keys(upg).sort((a,b)=>upg[a]-upg[b]);const k=ks[0];const lv=upg[k];const CC=[120,220,340,480];if(lv>=4||cr<CC[lv])break;cr-=CC[lv];upg[k]++}
    const x=__ks.sim(op,pick,{perks,upg});res.opN[op]++;res.t.push(x.t);
    cr+=(x.win?260:110)+x.k*12+Math.round(x.dmg/25);
    if(x.win){res.opW[op]++;op++;for(const[id,at]of Object.entries(C.unlockAt))if(op>=at&&!unl.includes(id))unl.push(id);const pool=PERK.filter(p=>!perks[p]);const c=pool.sort(()=>Math.random()-.5).slice(0,3);perks[c[0]]=1}
    else{resv--;if(resv<=0){res.fail.push(op);break}}}
  if(op>=L)res.ok++}
res.rate=res.opW.map((w,i)=>res.opN[i]?Math.round(w/res.opN[i]*100):0);res.tAvg=Math.round(res.t.reduce((a,b)=>a+b,0)/res.t.length);delete res.t;return res})()
