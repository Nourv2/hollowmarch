# the hidden boss through the real screens, won and lost; then the heirloom from the title
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=getattr(p,os.environ.get('ENG','chromium')).launch()
    for win in(1,0):
        c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=os.environ.get('ENG')!='firefox');g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.goto('http://localhost:8123/game/');g.wait_for_timeout(1200)
        g.evaluate("""w=>{const m=HM.state.meta;m.tips={welcome:1,tree:1,oaths:1,throne:1,points:1,formation:1,chart:1};m.throne=['millbelow','heirloom'];const r=HM.state.run=HM.Run.create('fighter',[],5,0,{throne:m.throne});for(const h of r.party)HM.Run.levelUp(r,h,35);r.stage=2;r.region='orchard';r.pos={id:'boss',row:13};r.won=true;r.phase='victory';r.foe.hp=w?.0005:5;r.foe.dmg=w?.01:80;HM.state.settings.speed=4;HM.UI.show('victory')}""",win)
        g.wait_for_timeout(700);g.get_by_role('button',name='The mill below').tap();g.wait_for_timeout(1200);g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())");g.locator('.act .pri').tap()
        g.wait_for_function("HM.UI.screen==='victory'",timeout=60000);g.wait_for_timeout(600);print('win' if win else 'loss','-> screen',g.evaluate('[HM.UI.screen,HM.state.run.below,HM.crowns(HM.state.run)]'))
        g.reload();g.wait_for_timeout(1400);g.get_by_role('button',name='New run').tap();g.wait_for_timeout(600);g.locator('.modal .btn.pri').tap();g.wait_for_timeout(700);print('  heirloom asked',g.get_by_text('What is handed down?').count()==1,'not yet paid',g.evaluate('HM.state.meta.crowns')==0);g.get_by_role('button',name='Nothing',exact=True).tap();g.wait_for_timeout(700);print('  paid once',g.evaluate('[HM.state.meta.crowns,HM.state.meta.wins,HM.UI.screen]'),'ERR',E)
    b.close()
