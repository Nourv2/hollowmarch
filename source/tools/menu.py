import subprocess
from playwright.sync_api import sync_playwright
pack=lambda:subprocess.run(['python3','/home/claude/pwa/pack.py'],stdout=subprocess.DEVNULL)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8123/pwa/site/');g.wait_for_timeout(4000);g.reload();g.wait_for_timeout(1500);k=g.evaluate('caches.keys()')
    g.click('.game.lm');g.wait_for_timeout(3000);pack();g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");g.wait_for_timeout(5000);print('game not disturbed',g.evaluate("HM.playing"),g.evaluate('caches.keys().then(k=>k.length)'),'versions kept')
    g.evaluate('exitGame()');g.wait_for_timeout(6000);print('updated at the first screen',g.evaluate('caches.keys()')!=k,g.evaluate('HM.atMenu()'));b.close()
