# touch test of the Short Road: picks it, plays it to the end with strong heroes, reloads on the way
from playwright.sync_api import sync_playwright
import sys
W,H=int(sys.argv[1]),int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
    g.goto('http://localhost:8123/game/');g.wait_for_timeout(1200);g.evaluate("HM.state.meta.tips={welcome:1,tree:1,oaths:1,throne:1};HM.state.meta.wins=0")
    g.get_by_role('button',name='New run').tap();g.wait_for_timeout(600);g.get_by_role('button',name='The short road').tap();g.wait_for_timeout(500);g.screenshot(path='/tmp/s1.png')
    g.locator('.rfoot .pri').tap();g.wait_for_timeout(900);g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())");g.screenshot(path='/tmp/s2.png')
    print('start',g.evaluate("(r=>[r.short,r.region,r.party.map(h=>h.lvl),HM.UI.stage(),Object.values(r.map.nodes).length])(HM.state.run)"))
    a=g.evaluate("JSON.stringify(HM.state.run)");g.reload();g.wait_for_timeout(1500);print('reload same',a==g.evaluate("JSON.stringify(HM.state.run)"),'|',g.get_by_role('button',name='Continue').inner_text());g.get_by_role('button',name='Continue').tap();g.wait_for_timeout(700)
    # jump to the boss gate, then win for real through the screens
    g.evaluate("""(()=>{const r=HM.state.run,R=HM.Run,last=Object.values(r.map.nodes).find(n=>n.row===R.rows(r)-2);r.pos={id:last.id,row:last.row};r.phase='map';r.room=null;r.foe.hp=.1;r.foe.dmg=.1;r.stats.best=11;HM.UI.show('map')})()""");g.wait_for_timeout(600)
    g.locator('.node.can').first.tap();g.wait_for_timeout(900);g.screenshot(path='/tmp/s3.png');g.locator('.act .pri').tap();g.wait_for_function("HM.state.run.room&&HM.state.run.room.type==='reward'",timeout=90000);g.wait_for_timeout(3500)
    for _ in range(8):
        if g.evaluate("HM.state.run.phase")=='victory':break
        g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())");g.locator('.rfoot .pri').last.tap();g.wait_for_timeout(900)
    g.reload();g.wait_for_timeout(1400);g.locator('.menu .btn.pri').tap();g.wait_for_timeout(900);g.screenshot(path='/tmp/s4.png');m=g.evaluate("[HM.Run.marks(HM.state.run),HM.crowns(HM.state.run)]")
    q=g.get_by_role('button',name='Spend the Marks').bounding_box();
    for _ in range(3):g.touchscreen.tap(q['x']+20,q['y']+20);g.wait_for_timeout(70)
    g.wait_for_timeout(600);print('owed',m,'paid',g.evaluate("(m=>[m.marks,m.crowns,m.shorts,m.wins,m.night,m.best,m.runs])(HM.state.meta)"),'screen',g.evaluate('HM.UI.screen'));print('ERRORS',E);b.close()
