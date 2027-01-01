// fingerprints: every picture and 60 whole runs. Must not change when code is only made faster.
const crypto=require('crypto'),{G,fs}=require('./load.js'),vm=require('vm');const H=()=>crypto.createHash('md5');const t0=Date.now();
for(const f of['paint.js','art.js','art-foes.js','art-heroes.js','art-beasts.js','icons.js'])vm.runInThisContext(fs.readFileSync(G+f,'utf8'),f);
let h=H(),n=0;const poses=['idle0','idle1','idle2','idle3','wind','hit','hurt'];
const t1=Date.now();for(const l of Object.keys(HM.LOOK_SIZE).concat(Object.keys(HM.SUBS),Object.keys(HM.CLASSES)))for(const p of poses)for(const fl of[0,1]){const P=HM.paintLook(l,p,{skin:'skinA',hair:'hair1',flipLight:fl});h.update(P.bytes(fl?{rim:'#88aaff',rimSide:-1}:{}));n++}
const t2=Date.now();const ic=new Set();const walk=(o,d)=>{if(!o||d>5)return;for(const k in o){if(k==='icon'&&typeof o[k]==='string')ic.add(o[k]);else if(typeof o[k]==='object')walk(o[k],d+1)}};for(const k of Object.keys(HM))if(typeof HM[k]==='object')walk(HM[k],0);
for(const s of [...ic].sort()){const[a,c,d]=s.split(':');h.update(HM.paintIcon(a,{c:c||undefined,d:d||undefined}).bytes());n++}
console.log('pictures',n,h.digest('hex'),'looks ms',t2-t1,'icons ms',Date.now()-t2);
const {play}=require('./bot.js');const tree=Object.keys(HM.META).filter(k=>!HM.META[k].fork||(k.endsWith('_fa')===(k.length%2===0)));const C=Object.keys(HM.CLASSES);h=H();const t3=Date.now();
for(let i=0;i<60;i++){const q=play({cls:C[i%5],tree:i%2?tree:[],seed:i,maxStage:4,opts:{}});h.update(JSON.stringify([q.cleared,q.run&&[q.run.party.map(p=>[p.lvl,p.hp,p.ranks]),q.run.gold,q.run.stats]]))}
console.log('runs',h.digest('hex'),'ms',Date.now()-t3);
