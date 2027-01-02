const fs=require('fs'),vm=require('vm'),G=__dirname.replace(/tools$/,'game/js/');
if(process.env.DARK)globalThis.HM_SIDE='dark';const html=fs.readFileSync(G+'../index.html','utf8');// same files and order as the page
const list=[...html.matchAll(/src="js\/([^"]+)"/g)].map(m=>m[1]).filter(f=>f.startsWith('data/')||(f.startsWith('dark/')&&f!=='dark/look.js'&&f!=='dark/folk.js')||['rules.js','combat.js','duel.js','run.js','ascent.js','save.js','record.js'].includes(f));
for(const f of list)vm.runInThisContext(fs.readFileSync(G+f,'utf8'),f);
if(process.env.B)Object.assign(HM.BALANCE,JSON.parse(process.env.B));
module.exports={G,fs};
