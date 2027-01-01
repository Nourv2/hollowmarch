// node ladder.js runs level,level,... [full|fresh] : how often the first 3 regions are cleared on each difficulty, party and solo
require('./load.js');const {play}=require('./bot.js');const N=+(process.argv[2]||100),L=(process.argv[3]||'0,5,10,15,20').split(',').map(Number),full=(process.argv[4]||'full')==='full';
const tree=full?Object.keys(HM.META).filter(k=>!HM.META[k].fork||(k.endsWith('_fa')===(k.length%2===0))):[],C=Object.keys(HM.CLASSES);
for(const night of L)for(const alone of [0,1]){const c=[0,0,0];for(let i=0;i<N;i++){const q=play({cls:C[i%5],tree,seed:i+500,night,maxStage:3,opts:alone?{alone:1}:{}});for(let s=0;s<Math.min(3,q.cleared);s++)c[s]++}console.log('difficulty',night,alone?'solo ':'party',c.map(x=>Math.round(100*x/N)+'%').join(' '))}
