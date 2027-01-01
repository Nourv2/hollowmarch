// node short.js [runs] [fresh|full] : the Short Road, with an estimate of how long it takes
require('./load.js');const {play}=require('./bot.js');const N=+(process.argv[2]||150),mode=process.argv[3]||'fresh',R=HM.Run;
const tree=mode==='full'?Object.keys(HM.META).filter(k=>!HM.META[k].fork||k.endsWith('_fa')):[];const C=Object.keys(HM.CLASSES);
let w=0,cls={},reg={},lv=[],mk=[],mins=[],rows={},rooms=0,sz=[];
for(let i=0;i<N;i++){const c=C[i%5],q=play({cls:c,tree,seed:i+1,clean:i<20,stopAtWin:1,maxStage:5,opts:{short:true}}),r=q.run,won=r.won;cls[c]=cls[c]||[0,0];cls[c][0]++;reg[r.region]=reg[r.region]||[0,0];reg[r.region][0]++;if(won){w++;cls[c][1]++;reg[r.region][1]++;lv.push(r.party.reduce((a,h)=>a+h.lvl,0)/r.party.length);sz.push(r.party.length);mins.push((q.time/1.5+q.fights*12+r.stats.rows*22)/60);}else{const y=r.pos?r.pos.row+1:0;rows[y]=(rows[y]||0)+1}mk.push(R.marks(r));}
const avg=a=>(a.reduce((x,y)=>x+y,0)/(a.length||1)).toFixed(1);mk.sort((a,b)=>a-b);
console.log(mode,'won',(100*w/N).toFixed(0)+'%','| level at end',avg(lv),'size',avg(sz),'| est. minutes of a won run at x1.5',avg(mins),'| marks 25/50/75',mk[N>>2],mk[N>>1],mk[(N*3)>>2]);
console.log(Object.entries(cls).map(([k,v])=>k+' '+(100*v[1]/v[0]).toFixed(0)).join('  '),'|',Object.entries(reg).map(([k,v])=>k+' '+(100*v[1]/v[0]).toFixed(0)).join('  '),'| lost at row',JSON.stringify(rows));
