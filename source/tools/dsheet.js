// node sheet.js out.png scale look,look.. pose,pose
globalThis.HM={DARK:true};const fs=require('fs'),vm=require('vm'),zlib=require('zlib');
const G='/home/claude/game/js/';
for(const f of ['paint.js','art.js','art-heroes.js','art-foes.js','art-beasts.js','art-elder.js','dark/look.js','icons.js'])if(fs.existsSync(G+f))vm.runInThisContext(fs.readFileSync(G+f,'utf8'),f);
const [,,out,sc,looks,poses,cols]=process.argv;const S=+sc;
const cells=[];
if(looks==='icons'){const names=Object.keys(HM.GLYPHS).slice(+(poses||0));names.forEach(n=>cells.push(HM.paintIcon(n,{})));}
else for(const l of (looks==='heroes'?['fighter','briarguard','bloodreaver','lampwarden','rogue','mirewright','veilstep','longeye','mystic','cinderwright','rimecaller','gravecaller']:looks.split(',')))for(const p of poses.split(','))cells.push(HM.paintLook(l,p,{skin:'skinA'}));
const C=+(cols||6),cw=Math.max(...cells.map(c=>c.w)),ch=Math.max(...cells.map(c=>c.h)),R=Math.ceil(cells.length/C),W=cw*C*S,H=ch*R*S;
const buf=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++){buf[i*4]=92;buf[i*4+1]=66;buf[i*4+2]=62;buf[i*4+3]=255}
cells.forEach((c,i)=>{const b=c.bytes(),ox=(i%C)*cw,oy=Math.floor(i/C)*ch+(ch-c.h);for(let y=0;y<c.h*S;y++)for(let x=0;x<c.w*S;x++){const k=((y/S|0)*c.w+(x/S|0))*4;if(!b[k+3])continue;const j=((oy*S+y)*W+ox*S+x)*4;buf[j]=b[k];buf[j+1]=b[k+1];buf[j+2]=b[k+2]}});
const crcT=[...Array(256)].map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(~c)>>>0};
const ck=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),r=Buffer.alloc(4);r.writeUInt32BE(crc(td));return Buffer.concat([l,td,r])};
const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=6;const raw=Buffer.alloc(H*(W*4+1));for(let y=0;y<H;y++)buf.copy(raw,y*(W*4+1)+1,y*W*4,(y+1)*W*4);
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',ih),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))]));
