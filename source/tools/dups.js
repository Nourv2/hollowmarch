// no hero may hold two skills that do the same job: same moment, same effect, same target, same stat
require('./load.js');let bad=0;const sig=id=>{const a=HM.ABILITIES[id],o=[];const f=(w,x)=>{if(x.do==='pay'||x.do==='knock')return;o.push([w,x.do,x.st||x.stat||x.unit||'',x.do==='hit'?(x.pow||'')+(x.el||''):'',x.to||'self'].join(' '))};for(const x of a.fx||[])f('cast',x);for(const t of a.on||[])for(const x of t.fx)f(t.on,x);for(const k in a.mods||{})o.push('mod '+k);for(const k in a.aura||{})o.push('aura '+k);return o};
const loose=x=>x.replace(/^(cast|start|tick|allylow|hit|cast) /,'').replace(/^mod |^aura /,'stat ');
for(const c in HM.CLASSES)for(const s of HM.CLASSES[c].subs){const ids=HM.CLASSES[c].row.concat(HM.SUBS[s].row,HM.SUBS[s].fifth);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=sig(ids[i]).map(loose),B=sig(ids[j]).map(loose);const same=A.filter(x=>B.includes(x));if(same.length){bad++;console.log(s,ids[i],ids[j],'|',same.join(', '))}}
const taunts=ids.filter(i=>/taunts/i.test(HM.ABILITIES[i].text)&&!/while taunting/i.test(HM.ABILITIES[i].text));if(taunts.length>1)console.log(s,'TAUNTS',taunts)}
console.log('pairs',bad);
