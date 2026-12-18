(()=>{const out=[];for(const map of ['port','tani']){const rs=[];for(let s=1;s<=24;s++){const r=__hk.sim({seed:s*13+5,map,kit:newSave().kit});rs.push(r.res[0]+Math.round(r.t)+':'+(G.res.by||'').slice(0,3))}
out.push(map+' '+rs.filter(x=>x[0]==='o').length+'/24 '+rs.join(' '))}return out})()
