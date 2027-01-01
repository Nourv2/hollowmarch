# goals, stats, difficulty screens: claim, share, add, broken files, keep after reload
import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 440;H=int(sys.argv[2]) if len(sys.argv)>2 else 956;bad=0;LOG=open('/tmp/log.txt').read()
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print(('ok   ' if c else 'FAIL ')+n,x if not c else '')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
    ev=pg.evaluate; U='http://localhost:8123/game/'; shot=lambda n:pg.screenshot(path=f'/tmp/g_{n}_{W}.png')
    def tap(s,n=0,w=350): pg.locator(s).nth(n).tap(timeout=5000); pg.wait_for_timeout(w)
    def wide(n): ok(n+' fits',ev("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#app .btn,#app .goal,#app .strow,#app .wchip')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1})"))
    pg.goto(U); pg.wait_for_selector('.menu'); pg.wait_for_timeout(600); shot('title0'); wide('title')
    ok('title menu inside screen',ev("document.querySelector('.menu').getBoundingClientRect().bottom<=innerHeight"),ev("document.querySelector('.menu').getBoundingClientRect().bottom"))
    tap('text=Stats'); shot('stats0'); tap('.sheet .iconbtn')
    ev("()=>{Object.assign(HM.state.meta,{runs:30,wins:6,night:6,topped:5,best:50,tree:Object.keys(HM.META).filter(k=>!HM.META[k].fork).slice(0,90),tips:{welcome:1,asked:1,tree:1},rec:{fighter:6,gatewarden:6,mage:2,skyrender:2},tot:{kills:1500,elites:30,bosses:22},feats:['solo'],bonds:Object.keys(HM.BONDS).slice(0,31),reacts:[]});const q=HM.Save.clean(HM.state).meta;HM.state.meta.tree=q.tree;HM.state.meta.marks=0;HM.UI.save();HM.UI.show('title')}"); pg.wait_for_timeout(500); shot('title1')
    m0=ev("[HM.state.meta.marks,HM.state.meta.crowns]"); tap('.gls'); tap('.gmain .btn',1); shot('goals'); wide('goals'); tap('.goal.ready .btn'); ok('one claim pays',ev("HM.state.meta.goals.length")==1 and ev("HM.state.meta.marks")>m0[0]); tap('text=/Claim all/'); ok('all claimed',ev("HM.goalsReady(HM.state.meta).length")==0); n=ev("HM.state.meta.goals.length"); m1=ev("[HM.state.meta.marks,HM.state.meta.crowns]")
    for i,t in enumerate(['lev','hero','coll','feat']): tap('.bseg .btn',i+1); shot('goals_'+t); wide('goals '+t)
    pg.goto(U); pg.wait_for_selector('.menu'); pg.wait_for_timeout(500); print(m1,n,ev('[HM.state.meta.marks,HM.state.meta.crowns,HM.state.meta.goals.length,HM.state.meta.rec]')); ok('kept after reload',ev("[HM.state.meta.marks,HM.state.meta.crowns]")==m1 and ev("HM.state.meta.goals.length")==n and ev("HM.state.meta.rec.gatewarden")==6)
    tap('text=Stats'); tap('text=Add stats'); pg.locator('.modal textarea').fill('hello'); tap('.modal .btn.pri'); ok('junk refused','not a stats' in pg.locator('.modal').inner_text()); pg.locator('.modal textarea').fill(LOG); tap('.modal .btn.pri',0,600); ok('merged',ev("HM.Log.runs('all').length")==120,ev("HM.Log.runs('all').length")); ok('not mine',ev("HM.Log.runs('me').length")==0)
    for i,t in enumerate(['cls','subs','skills','items','killers']): tap('.tabs.five .btn',i); shot('stats_'+t); wide('stats '+t)
    pg.goto(U); pg.wait_for_selector('.menu'); ok('log kept',ev("HM.Log.runs('all').length")==120); ok('same file adds nothing',ev("t=>HM.Log.merge(t)",LOG)==0)
    ok('hostile files',ev("""()=>['HMSTATS1{','HMSTATS1null','HMSTATS1{"me":"x","runs":[1,null,{"i":"a","c":"__proto__"},{"i":"<b>","c":"mage"},{"i":"a","c":"mage","h":[["mage","constructor","",1e99,-5,{"toString":9},["<img>"]]]}]}'].map(t=>HM.Log.merge(t)).join()""")=='-1,-1,1')
    ev("HM.UI.stats()"); pg.wait_for_timeout(300)
    # a real end of a run is logged, recorded and paid
    r=ev("""()=>{const r=HM.Run.create('mage',[],77,4);r.won=true;r.stats.fights=20;r.stats.rows=42;r.stats.kills=90;r.stats.deaths=0;r.party[0].sub='skyrender';HM.state.run=r;HM.state.meta.night=4;HM.state.meta.topped=3;HM.state.meta.feats=[];HM.Log.clear();HM.UI.endRun();const m=HM.state.meta;return [HM.Log.runs('me').length,m.topped,m.night,m.rec.mage,m.rec.skyrender,m.feats.join()]}"""); ok('run recorded',r[:5]==[1,4,5,5,5] and 'clean' in r[5],r)
    ev("HM.state.meta.tips={welcome:1,asked:1};HM.UI.show('pick')"); pg.wait_for_timeout(500); tap('[aria-label=Harder]'); tap('[aria-label=Harder]'); tap('[aria-label=Harder]'); pg.locator('.ladp').scroll_into_view_if_needed(); pg.wait_for_timeout(300); shot('pick'); wide('pick'); tap('text=/All active rules/'); shot('rules'); ok('3 rules',pg.locator('.modal .lrow').count()==3); tap('.modal .btn')
    print('errors',E[:5]); print('bad',bad+len(E))
