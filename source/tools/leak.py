# memory and work left behind after many screens and fights
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--js-flags=--expose-gc']);c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));x=c.new_cdp_session(g);x.send('Performance.enable');g.add_init_script("localStorage.setItem('hollowmarch.side','%s')"%sys.argv[1]);g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
    g.evaluate("()=>{const o=requestAnimationFrame;window.__f=0;window.requestAnimationFrame=f=>o(t=>{__f++;f(t)});HM.state.meta.tips={asked:1,welcome:1};HM.state.settings.speed=4}")
    def m(l):
        g.evaluate("gc()");g.evaluate("gc()");d={k['name']:k['value'] for k in x.send('Performance.getMetrics')['metrics']};g.evaluate("__f=0");g.wait_for_timeout(1000);print(l,'heap MB',round(d['JSHeapUsedSize']/1e6,1),'nodes',int(d['Nodes']),'listeners',int(d['JSEventListeners']),'frames/s',g.evaluate("__f"))
    m('start')
    for r in range(4):
        for i in range(6):
            g.evaluate("""i=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(i+3),r=R.create(C[i%5],[],i+1,0,{});r.party=C.map((c,j)=>{const h=R.makeHero(q,c,40);h.sub=HM.CLASSES[c].subs[(i+j)%HM.CLASSES[c].subs.length];h.slot=j;return h});r.stage=i%3;r.phase='room';r.room={type:'combat',seed:i+1,foes:R.makeFoes(q,r,'combat',6)};HM.state.run=r;HM.UI.show('fight')}""",i+r*6);g.wait_for_timeout(300);g.get_by_role('button',name='Start combat').click();g.wait_for_timeout(1700)
            for s in ['title','meta','pick']: g.evaluate("s=>{HM.state.run=null;HM.UI.show(s)}",s);g.wait_for_timeout(200)
        g.evaluate("HM.UI.show('title')");g.wait_for_timeout(500);m('after %d fights'%((r+1)*6))
