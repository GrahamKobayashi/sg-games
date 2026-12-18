(()=>{const out={};const PERK=['ap','mag','quick','light','plate','vital','medic','pack','eye','frenzy','grit','lead','boom','steady','back','vamp'];
const tests=window.TESTS;for(const [name,i,en] of tests){const o=[];for(let j=0;j<12;j++){const n=Math.round(i*1.6);const up={fire:0,armor:0,move:0,gear:0,squad:0};const ks=Object.keys(up);for(let q=0;q<n;q++)up[ks[q%5]]++;
  const pk={};PERK.slice().sort(()=>Math.random()-.5).slice(0,i).forEach(p=>pk[p]=1);const c=__ks.CAMP[i];const od={map:c.map,mode:c.mode,goal:c.goal,time:180,k:i,en:en||c.en,title:c.t};
  const pick=['hayate','kiri','iwaki','senri','temma','koharu'][Math.floor(Math.random()*(i>=6?6:i>=4?5:i>=2?4:3))];o.push(__ks.sim(0,pick,{od,upg:up,perks:pk}))}
  out[name]=o.filter(r=>r.win).length+'/12 '+o.map(r=>r.sc.join('-')).join(' ')}return out})()
