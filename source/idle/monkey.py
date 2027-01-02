import sys,random,json
from playwright.sync_api import sync_playwright
seed=int(sys.argv[1]);n=int(sys.argv[2]);state=open(sys.argv[3]).read() if len(sys.argv)>3 else None;random.seed(seed)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':random.choice([375,393,440]),'height':random.choice([667,852,956])},has_touch=True,is_mobile=True);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:er.append(m.text[:400]) if m.type=='error' else None)
    g.goto('http://localhost:8123/idle/out/index.html');g.wait_for_timeout(800)
    if state:g.evaluate(state)
    for i in range(n):
        try:
            r=g.evaluate("""r=>{const o=[...document.querySelectorAll('.ov')].pop();let l=[...(o||document).querySelectorAll('button:not(:disabled)')].filter(e=>e.offsetParent&&!/Load|Delete|Start over|Go back|Copy/.test(e.textContent));if(o&&r<.15){const x=o.querySelector('.x');if(x){x.click();return 'x'}}if(!l.length)return 'none';const e=l[Math.floor(r*997)%l.length];const t=e.textContent.slice(0,20);e.click();const S=LM.S,bad=[];for(const k of ['gold','embers','lore','shards','umbra','crowns','stage','best'])if(!isFinite(S[k])||S[k]<0)bad.push(k+S[k]);const w=document.querySelector('#app');const ov=[...document.querySelectorAll('.body *,.sheet *')].filter(e=>e.tagName!=='CANVAS'&&!e.closest('.sky')&&e.getBoundingClientRect().right>innerWidth+1);if(ov.length)bad.push('wide '+ov[0].className+' '+ov[0].textContent.slice(0,40));if(/undefined|NaN|\\[object/.test(w.textContent))bad.push('text '+w.textContent.match(/.{20}(undefined|NaN|\\[object).{20}/));if(LM.B)for(const h of LM.B.band)if(!isFinite(h.hp)||!isFinite(h.atk)||!isFinite(h.max))bad.push('hero '+h.name);return bad.length?'BAD '+t+' '+bad.join():t}""",random.random())
            if r.startswith('BAD'):print(i,r)
        except Exception as e:er.append('E '+str(e)[:200])
        g.wait_for_timeout(random.choice([20,20,60,300]))
        if i%60==59:g.evaluate("()=>{const S=LM.S;S.gold+=Math.pow(1.15,S.stage)*50;S.embers+=300;S.lore+=300;S.t-=7200000*(Math.random()<.3);S.calf=1}")
    print(seed,len(er),set(er),g.evaluate("()=>[LM.S.bestA,LM.S.fallsAll,LM.S.eclipses,LM.S.age,LM.S.goal].join()"));b.close()
