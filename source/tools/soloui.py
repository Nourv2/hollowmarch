from playwright.sync_api import sync_playwright
import sys
W,H=int(sys.argv[1]),int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));n=[0]
    def shot():n[0]+=1;g.screenshot(path=f'/tmp/a{n[0]}.png')
    g.goto('http://localhost:8123/game/');g.wait_for_timeout(1200);g.evaluate("HM.state.meta.tips={words:1,welcome:1,tree:1,oaths:1,throne:1,points:1,formation:1}")
    g.get_by_role('button',name='New run').tap();g.wait_for_timeout(600);g.get_by_role('button',name='Full run').tap();g.wait_for_timeout(400);g.get_by_role('button',name='Solo',exact=True).tap();g.wait_for_timeout(400);shot()
    g.get_by_role('button',name='Party').tap();g.wait_for_timeout(400);g.locator('.rfoot .pri').tap();g.wait_for_timeout(900)
    g.evaluate("(()=>{const r=HM.state.run;r.phase='room';r.pos=null;r.room=HM.Run.makeRoom(new HM.Rng(4),r,'recruit');HM.UI.resume()})()");g.wait_for_timeout(600);shot()
    g.get_by_role('button',name='Power up').tap();g.wait_for_timeout(500);shot()
    a=g.evaluate("JSON.stringify(HM.state.run)");g.reload();g.wait_for_timeout(1400);print('reload same',a==g.evaluate("JSON.stringify(HM.state.run)"));g.get_by_role('button',name='Continue').tap();g.wait_for_timeout(700)
    b0=g.evaluate('HM.state.run.party[0].les.length');q=g.locator('.rfoot .pri').bounding_box();[g.touchscreen.tap(q['x']+30,q['y']+20) for _ in range(3)];g.wait_for_timeout(900);print('lessons',b0,'after 3 taps',g.evaluate("(r=>[r.party[0].les,r.phase,r.party[0].lvl,r.party.length])(HM.state.run)"))
    g.evaluate("(()=>{const r=HM.state.run,R=HM.Run,h=r.party[0];R.levelUp(r,h,30-h.lvl);h.sub='gatewarden';h.sub2='swordhand';h.ranks[HM.SUBS.gatewarden.row[0]]=1;h.mast=HM.SUBS.gatewarden.paths[0];h.pin=HM.SUBS.gatewarden.pins[0];for(const k of['calling:bellbreaker','trade:mage','truth','bothways','kit','thick','thick'])R.teach(r,k);HM.UI.show('map')})()");g.wait_for_timeout(500);shot()
    g.locator('.pcard').first.tap();g.wait_for_timeout(700);shot();
    for t in('Gear','Team','Bonds'):
        g.locator('.tabs button, .sheet button').filter(has_text=t).first.tap();g.wait_for_timeout(500);shot()
    print('ERRORS',E);b.close()
