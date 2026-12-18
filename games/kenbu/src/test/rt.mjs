import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{const out={};const s=__kb.compose(5,4,1,false);
 const variants={full:x=>x,noMel:x=>({...x,mel:[]}),noPluck:x=>({...x,sham:[],koto:[]}),percOnly:x=>({...x,mel:[],sham:[],koto:[]})};
 for(const k in variants){const t=performance.now();await __kb.renderSong(variants[k](s));out[k]=Math.round(performance.now()-t)}
 out.counts={mel:s.mel.length,sham:s.sham.length,koto:s.koto.length,perc:s.perc.length,len:s.len};return out});
console.log(r);await b.close();
