import sys,json
from playwright.sync_api import sync_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
O='/tmp/s_'
with sync_playwright() as p:
    b=getattr(p,__import__("os").environ.get("ENG","chromium")).launch(); c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page()
    pg.on('console',lambda m:print('C',m.type,m.text) if m.type in('error','warning') else None); pg.on('pageerror',lambda e:print('E',e,e.stack[:400]))
    pg.goto('http://localhost:8123/game/'); pg.wait_for_timeout(1500); pg.screenshot(path=O+'title.png')
    pg.get_by_role('button',name='New run').tap(); pg.wait_for_timeout(500); pg.screenshot(path=O+'pick.png')
    pg.locator('.rfoot .pri').tap(); pg.wait_for_timeout(500); pg.screenshot(path=O+'map0.png')
    pg.get_by_role('button',name='Set out').tap(); pg.wait_for_timeout(200); pg.screenshot(path=O+'map.png')
    pg.locator('.node.can').first.tap(); pg.wait_for_timeout(600); pg.screenshot(path=O+'pre.png')
    pg.get_by_role('button',name='Start combat').tap(); pg.wait_for_timeout(2500); pg.screenshot(path=O+'fight.png')
    pg.wait_for_selector('.rbody',timeout=60000); pg.wait_for_timeout(400); pg.screenshot(path=O+'reward.png')
    b.close()
