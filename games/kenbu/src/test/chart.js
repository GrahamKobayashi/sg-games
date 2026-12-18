const fs=require('fs');global.document={querySelector(){},querySelectorAll(){return[]}};
eval(fs.readFileSync(__dirname+'/../b.js','utf8')+';global.compose=compose;global.NIGHTS=NIGHTS');
for(const diff of [0,1,2]){const row=[];for(let ni=0;ni<6;ni++){let nps=0,kinds={},mx=0,len=0;const K=20;
 for(let s=0;s<K;s++){const sg=compose(1000+s*31+ni,ni,diff,false);const real=sg.notes.filter(n=>!n.decoy);nps+=real.length/(sg.len-sg.BAR*3);len+=sg.len;
  for(const n of sg.notes)kinds[n.kind]=(kinds[n.kind]||0)+1;
  // 最も密な2秒
  for(let i=0;i<real.length;i++){let j=i;while(j<real.length&&real[j].t-real[i].t<2)j++;mx=Math.max(mx,(j-i)/2)}}
 row.push(`${ni}: nps ${(nps/K).toFixed(2)} peak ${mx.toFixed(1)} len ${(len/K).toFixed(0)}s ${Object.entries(kinds).map(([k,v])=>k+':'+(v/K).toFixed(1)).join(' ')}`)}
 console.log('diff',diff);console.log(row.join('\n'))}
