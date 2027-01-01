# v2: v1 save migration, junk ids, export/import, tree buy and respec, layout audit
from playwright.sync_api import sync_playwright
import json
V1={'v':1,'meta':{'marks':77,'unlocks':['root','pair','gift','nope'],'runs':4,'wins':1,'best':20,'seen':['grist','zzz'],'tips':{'welcome':1}},'settings':{'speed':2,'sound':False,'fx':'low'},'run':{'seed':3,'party':[{'cls':'rogue'}],'stats':{'rows':9,'bosses':0,'elites':2}}}
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True); pg=c.new_page(); E=[]
    pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
    U='http://localhost:8123/game/'; pg.goto(U); (pg.wait_for_selector('.menu'),pg.evaluate('HM.UI.block=()=>{}'),pg.wait_for_timeout(380))
    for wrap in (0,1):
        pg.evaluate("([o,w])=>localStorage.setItem('hollowmarch.save3',JSON.stringify(w?{t:5,data:o}:o))",[V1,wrap]); pg.goto(U); (pg.wait_for_selector('.menu'),pg.evaluate('HM.UI.block=()=>{}'),pg.wait_for_timeout(380)); pg.wait_for_timeout(300)
        m=pg.evaluate("HM.state.meta"); print('v1 to v2: marks',m['marks'],'expect',77+10+110+70+9*2+2*4,'runs',m['runs'],'wins',m['wins'],'best',m['best'],'seen',m['seen'],pg.evaluate("JSON.stringify(HM.state.settings)"),'\n  note:',m['note'])
    pg.screenshot(path='/tmp/note.png'); k=m['marks']
    n=pg.locator('.modal .btn'); print('note modal',n.count()); 
    if n.count(): n.first.tap()
    pg.wait_for_timeout(200); pg.goto(U); (pg.wait_for_selector('.menu'),pg.evaluate('HM.UI.block=()=>{}'),pg.wait_for_timeout(380)); print('second load keeps marks',pg.evaluate("HM.state.meta.marks")==k,'note gone',pg.evaluate("HM.state.meta.note")=='',pg.locator('.modal').count())
    print(pg.evaluate("""([v1])=>{const o=HM.Save,R=HM.Run,tree=Object.keys(HM.META);HM.state.run=R.create('assassin',tree,3);HM.state.meta.tree=[];const code=o.encode(HM.state),d=o.decode(code);
      const evil=JSON.parse(JSON.stringify(HM.state)),h=evil.run.party[0];h.name='<img src=x onerror=alert(1)>';h.ranks.zzz=3;h.sub='toString';h.mast='x';h.pet='__proto__';h.bg='nah';evil.run.keepsakes=['nope','dice','__proto__'];evil.run.doctrines=['constructor'];evil.run.shrines=[{}];evil.run.tree=['zap'];evil.run.region='zap';h.gear.weapon={base:'gone',lvl:1};evil.run.bag=[{base:'toString'},null,5];evil.meta.tree=['zap','m_c3'];evil.meta.bonds=['toString'];const q=o.clean(evil);const t=q.run&&(R.enter(q.run,R.reachable(q.run)[0]),q.run.room.type);
      const old=o.decode('HM1.'+btoa(JSON.stringify(v1)));
      const junk=[null,5,[],{},{v:2},{v:2,run:{}},{v:2,run:{party:[1],map:{nodes:{}}}},{v:99,meta:{tree:{}}},{v:2,run:{party:[{}]}}].map(x=>{try{return o.clean(x).run}catch(e){return 'THROW '+e}});
      return JSON.stringify({round:JSON.stringify(d)===JSON.stringify(HM.state),bad:[o.decode('HM1.@@@'),o.decode('hello'),o.decode('HM1.'+btoa('[]'))],q:q.run&&[q.run.party[0].name,q.run.party[0].sub,q.run.party[0].bg,q.run.party[0].pts,q.run.keepsakes,q.run.doctrines,q.run.party[0].gear.weapon,q.run.bag.length,q.run.region],tree:q.meta.tree,v1code:old&&[old.meta.marks,old.run],junk,t})}""",[V1]))
    pg.evaluate("HM.state.meta.marks=222;HM.UI.show('title')"); code=pg.evaluate("HM.Save.encode(HM.state)"); pg.evaluate("HM.state=HM.Save.fresh();HM.UI.show('title')")
    pg.locator('text=Settings').tap(); pg.locator('.tabs .btn').nth(4).tap(); pg.locator('textarea').fill('garbage'); pg.locator('text=Load code').tap(); pg.wait_for_timeout(100); print(pg.locator('.bad.small').inner_text()); pg.locator('textarea').fill(code); pg.locator('text=Load code').tap(); pg.locator('.modal .pri').tap(); pg.wait_for_timeout(200); print('import marks',pg.evaluate("HM.state.meta.marks"),pg.locator('.menu .btn').first.inner_text())
    # tree by touch: buy until dry, respec, nothing lost
    pg.evaluate("HM.state.run=null;HM.state.meta.tips={tree:1,welcome:1};HM.UI.show('meta')"); pg.wait_for_timeout(400); total=pg.evaluate("HM.state.meta.marks")
    for i in range(40):
        if pg.locator('.detail .btn.pri:not(:disabled)').count(): pg.locator('.detail .btn.pri').tap()
        q=pg.evaluate("()=>{const s=HM.state.meta,l=Object.keys(HM.META).filter(k=>!s.tree.includes(k)&&HM.canBuy(s.tree,k)&&HM.META[k].cost<=s.marks&&!HM.META[k].rankOf);return l[0]||null}")
        if not q: break
        pg.evaluate("k=>{const c=HM.UI.treeCam(),n=HM.META[k];c.x=n.x;c.y=n.y;c.z=1}",q); x,y=pg.evaluate("k=>HM.UI.treeAt(k)",q); pg.touchscreen.tap(x,y); pg.wait_for_timeout(60)
    own=pg.evaluate("HM.state.meta.tree.length"); left=pg.evaluate("HM.state.meta.marks"); pg.locator('text=Respec').tap(); pg.wait_for_timeout(150); pg.locator('.modal .btn.pri, .modal .btn.bad').last.tap(); pg.wait_for_timeout(200); print('tree bought',own,'left',left,'after respec',pg.evaluate("HM.state.meta.marks")==total,pg.evaluate("HM.state.meta.tree.length"))
    pg.evaluate("HM.UI.show('title')"); pg.locator('text=Settings').tap(); pg.locator('.tabs .btn').nth(4).tap(); pg.locator('text=Erase all progress').tap(); pg.locator('.modal .btn').last.tap(); pg.wait_for_timeout(200); print('reset',pg.evaluate("JSON.stringify([HM.state.meta.marks,HM.state.run])"))
    audit="""()=>{const o=new Set();for(const e of document.querySelectorAll('#app button')){const r=e.getBoundingClientRect(),a=getComputedStyle(e,'::after');const pw=a.content!=='none'?Math.max(r.width,parseFloat(a.width)||0):r.width,ph=a.content!=='none'?Math.max(r.height,parseFloat(a.height)||0):r.height;if(r.width&&(pw<43||ph<43))o.add(e.className+' '+Math.round(r.width)+'x'+Math.round(r.height));if(r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.treebox'))o.add('OFF '+e.className+e.textContent.slice(0,12));if(e.scrollWidth>e.clientWidth+3&&!e.closest('.treebox'))o.add('CLIP '+e.textContent.slice(0,24)+' '+e.scrollWidth+'>'+e.clientWidth)}const s=new Set();for(const e of document.querySelectorAll('#app *')){if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13)s.add(e.className+getComputedStyle(e).fontSize)}const r=[[...o].slice(0,8),[...s]];if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)r.push('PAGE SCROLLS');return r}"""
    SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
    for w,h in [(360,640),(390,844),(440,780),(440,956)]:
        pg.set_viewport_size({'width':w,'height':h}); bad={}
        def look(n):
            pg.wait_for_timeout(150); a=pg.evaluate(audit)
            if a[0] or a[1] or len(a)>2: bad[n]=a
        pg.evaluate(SET,{'xp':2700,'stage':1,'row':5}); look('map')
        for t in ['abilities','gear','bonds','stats','team']: pg.evaluate("t=>HM.UI.party(t)",t); look(t)
        for rm in ['shop','heal','recruit','forge','treasure','keepsake','shrine','event','combat']: pg.evaluate(SET,{'xp':700,'room':rm,'cls':['gatewarden','rimecaller','wildkeeper']}); look(rm)
        pg.locator('.act .pri').tap(); pg.wait_for_timeout(1500); look('fight'); pg.locator('.fchip').nth(1).tap(); look('chart')
        for s in ['title','pick','meta','throne']: pg.evaluate("s=>{HM.UI.show(s)}",s); look(s)
        pg.evaluate("()=>{HM.UI.show('title');HM.UI.synergies()}"); look('synergies'); pg.evaluate("()=>{HM.UI.show('title');HM.UI.codex()}"); look('codex'); pg.evaluate("()=>{HM.UI.show('title');HM.UI.settings()}"); look('settings')
        for t in ['Play','Graphics','Sound','Reading','Save']: pg.evaluate("t=>HM.UI.settings(t)",t); look('set'+t)
        for x in (1,2):
            pg.evaluate("x=>{HM.state.settings.text=x;HM.applySettings()}",x)
            pg.evaluate(SET,{'xp':2700,'stage':1,'row':5})
            for t in ['abilities','gear','bonds','stats','team']: pg.evaluate("t=>HM.UI.party(t)",t); look(t+'-text'+str(x))
            for rm in ['shop','recruit','forge','shrine','event','combat']: pg.evaluate(SET,{'xp':700,'room':rm,'cls':['gatewarden','rimecaller','wildkeeper']}); look(rm+'-text'+str(x))
            pg.evaluate("()=>{HM.UI.show('title');HM.UI.settings('Graphics')}"); look('set-text'+str(x))
        pg.evaluate("()=>{HM.state.settings.text=0;HM.state.settings.plain=true;HM.applySettings()}")
        pg.evaluate(SET,{'xp':2700,'stage':1,'row':5,'throne':['offhand','fourthrelic','sixth']})
        for t in ['abilities','gear','stats']: pg.evaluate("t=>HM.UI.party(t)",t); look(t+'-plain')
        pg.evaluate("()=>{HM.state.settings.plain=false;HM.applySettings();Object.assign(HM.state.meta,{throne:['secondoath','companion','firstroad','headstart','heirloom'],heir:{base:'glasseye',rar:2},night:4,wins:4,oaths:['glass','dry']});HM.state.run=null;HM.UI.show('pick')}"); look('pick-throne')
        pg.locator('.oathp .btn').first.tap(); look('oaths'); pg.evaluate("()=>{HM.UI.closeSheet();HM.state.meta.throne=[]}")
        print(w,h,json.dumps(bad,indent=0) if bad else 'clean')
    print('ERR',E); b.close()
