import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{const s=__kb.compose(77,2,1,false);window.__s=s;const buf=await __kb.renderSong(s);const L=buf.getChannelData(0);let nan=0,pk=0,rms=[];
 for(let i=0;i<L.length;i++){if(L[i]!==L[i])nan++;pk=Math.max(pk,Math.abs(L[i]))}
 const sr=buf.sampleRate;for(let sec=0;sec<L.length/sr;sec+=2){let a=0;for(let i=sec*sr;i<Math.min(L.length,(sec+2)*sr);i++)a+=L[i]*L[i];rms.push(Math.sqrt(a/(2*sr)).toFixed(3))}
 // 16bit wav 22k mono downsample
 const ds=2,n=Math.floor(L.length/ds),out=new Int16Array(n);for(let i=0;i<n;i++)out[i]=Math.max(-32767,Math.min(32767,L[i*ds]*32767));
 let bin='';const u8=new Uint8Array(out.buffer);for(let i=0;i<u8.length;i+=8192)bin+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));
 return {mel:s.mel.slice(0,24).map(m=>[+m.t.toFixed(2),m.m]),root:s.root,nan,pk,rms:rms.join(' '),sr:sr/ds,b64:btoa(bin),bpm:s.bpm,secs:s.bars.map(b=>b.sec[0]).join('')}});
const pcm=Buffer.from(r.b64,'base64');const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(r.sr,24);h.writeUInt32LE(r.sr*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
fs.writeFileSync('/tmp/song.wav',Buffer.concat([h,pcm]));delete r.b64;console.log(r);await b.close();
