from playwright.sync_api import sync_playwright
import re
src=open('/home/claude/tools/stage.py').read();SETUP=re.search(r"SETUP='''(.*?)'''",src,re.S).group(1)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':818},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://localhost:8123/game/');g.wait_for_timeout(1300);g.evaluate("HM.UI.block=()=>{};HM.state.meta.tips={welcome:1,tree:1};HM.state.meta.marks=98;HM.UI.show('meta')");g.wait_for_timeout(300);g.locator('.tn').nth(5).tap();g.wait_for_timeout(700);g.screenshot(path='/tmp/q1.png')
    g.evaluate("HM.UI.synergies()");g.wait_for_timeout(300);g.screenshot(path='/tmp/q2.png')
    subs=g.evaluate("Object.keys(HM.SUBS)")
    print(g.evaluate(SETUP,{'cls':['gatewarden','cinderwright','needler','volley','lampwarden'],'xp':900} if 0 else {'cls':subs[:1]+subs[7:8]+subs[14:15]+subs[21:22]+subs[28:29],'xp':900}));g.wait_for_timeout(300)
    g.evaluate("HM.UI.synergies()");g.wait_for_timeout(300);g.screenshot(path='/tmp/q3.png');g.evaluate("HM.UI.closeSheet()")
    g.evaluate("HM.state.run.phase='room';HM.state.run.room=HM.Run.makeRoom(new HM.Rng(3),HM.state.run,'combat');HM.UI.resume()");g.wait_for_timeout(500);g.locator('.act .pri').tap();g.wait_for_timeout(1200);g.screenshot(path='/tmp/q4.png');g.wait_for_timeout(4000);print('known',g.evaluate("[HM.state.meta.bonds.length,HM.state.meta.reacts]"))
    b.close()
