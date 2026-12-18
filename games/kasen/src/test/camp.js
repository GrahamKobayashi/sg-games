(()=>{const N=+(window.NRUN||20);const res={ok:0,fail:[],opW:Array(8).fill(0),opN:Array(8).fill(0),t:[]};
const ids=__ks.OPS.map(o=>o.id);const PERK=['ap','mag','quick','light','plate','vital','medic','pack','eye','frenzy','grit','lead','boom','steady','back','vamp'];
for(let r=0;r<N;r++){let op=0,resv=3,cr=0;const upg={fire:0,armor:0,move:0,gear:0,squad:0},perks={};const unl=['hayate','kiri','iwaki'];
  while(op<8){const pick=unl[Math.floor(Math.random()*unl.length)];
    // 均等に買う
    for(let g=0;g<20;g++){const ks=Object.keys(upg).sort((a,b)=>upg[a]-upg[b]);const k=ks[0];const lv=upg[k];const C=[120,220,340,480];if(lv>=4||cr<C[lv])break;cr-=C[lv];upg[k]++}
    const x=__ks.sim(op,pick,{perks,upg});res.opN[op]++;res.t.push(x.t);
    cr+=(x.win?260:110)+x.k*12+Math.round(x.dmg/25);
    if(x.win){res.opW[op]++;op++;if(op===2)unl.push('senri');if(op===4)unl.push('temma');if(op===6)unl.push('koharu');const pool=PERK.filter(p=>!perks[p]);const c=pool.sort(()=>Math.random()-.5).slice(0,3);perks[c[0]]=1}
    else{resv--;if(resv<=0){res.fail.push(op);break}}}
  if(op>=8)res.ok++}
res.rate=res.opW.map((w,i)=>res.opN[i]?Math.round(w/res.opN[i]*100):0);res.tAvg=Math.round(res.t.reduce((a,b)=>a+b,0)/res.t.length);delete res.t;return res})()
