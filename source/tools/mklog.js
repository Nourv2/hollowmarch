// bot runs as a shared stats text: node mklog.js N > file
require('./load.js');const {play}=require('./bot.js');const N=+(process.argv[2]||40),C=Object.keys(HM.CLASSES),full=Object.keys(HM.META),runs=[];
for(let i=0;i<N;i++){const q=play({cls:C[i%5],tree:i%2?full:[],seed:i+40,maxStage:3,night:i%7,opts:i%4===3?{alone:1}:{}});runs.push(HM.Log.entry(q.run))}
console.log('HMSTATS1'+JSON.stringify({me:'bot1',runs}));
