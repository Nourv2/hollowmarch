// node texts.js : every text a player reads on this side that is not shared with the other one
require('./load.js');const o=(h,l)=>console.log('\n## '+h+'\n'+l.join('\n'));const A=HM.ABILITIES;
o('CLASSES',Object.values(HM.CLASSES).map(c=>[c.name,c.blurb||c.desc,c.rule].filter(Boolean).join(' | ')));
for(const c in HM.CLASSES){o('ROW '+c,HM.CLASSES[c].row.map(k=>k+' '+A[k].name+': '+A[k].text+' // '+A[k].aw.map(a=>a.name+': '+a.text).join(' // ')))}
for(const s in HM.SUBS){const d=HM.SUBS[s];o('SUB '+s+' | '+d.name+' | '+d.blurb+' | '+HM.INNATE[s].name+': '+HM.INNATE[s].text,d.row.map(k=>k+' '+A[k].name+': '+A[k].text+' // '+A[k].aw.map(a=>a.name+': '+a.text).join(' // ')).concat(d.paths.concat(d.third||[]).map(k=>'  M '+k+' '+HM.MASTERIES[k].name+': '+HM.MASTERIES[k].text)))}
