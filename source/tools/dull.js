// node dull.js : awakenings that only change a number (cooldown, one stat), with the skill they belong to
require('./load.js');let n=0,all=0;const own={};for(const c in HM.CLASSES)for(const k of HM.CLASSES[c].row)own[k]=c;for(const s in HM.SUBS)for(const k of HM.SUBS[s].row)own[k]=s;
for(const k in own){const d=HM.ABILITIES[k];d.aw.forEach((w,i)=>{all++;const q=Object.keys(w).filter(x=>!['name','text','cdx','add','mods','vx'].includes(x));if(q.length)return;n++;console.log(own[k]+'.'+k+'.'+i+' ['+d.name+' cd'+d.cd+'] '+d.text+' // '+w.name+': '+w.text+'   '+JSON.stringify({cdx:w.cdx,add:w.add,mods:w.mods,vx:w.vx}))})}
console.log(n,'of',all);
