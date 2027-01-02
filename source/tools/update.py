# the update button: none -> new -> page comes back on the new version with the run kept, even from a run
import subprocess
from playwright.sync_api import sync_playwright
U='http://localhost:8123/pwa/site/';pack=lambda:subprocess.run(['python3','/home/claude/pwa/pack.py'],stdout=subprocess.DEVNULL)
with sync_playwright() as p:
    pack(); b=p.chromium.launch(); c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True); g=c.new_page();g.add_init_script("sessionStorage.setItem('hollowmarch.game','hm')"); g.on('pageerror',lambda e:print('ERR',e)); g.goto(U); g.wait_for_timeout(3500); g.reload(); g.wait_for_timeout(2500); k=g.evaluate("caches.keys()")
    g.evaluate("()=>{HM.state.run=HM.Run.create('mage',[],5,0);HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('map');HM.UI.settings('Save')}"); g.wait_for_timeout(500); g.screenshot(path='/tmp/upd.png'); g.click('text=Check for updates'); g.wait_for_timeout(1500); print('none:',g.locator('text=newest version').count()==1)
    pack(); g.evaluate("HM.UI.settings('Save')"); g.wait_for_timeout(400); g.click('text=Check for updates'); g.wait_for_timeout(7000); k2=g.evaluate("caches.keys()"); print('new:',k2!=k and len(k2)==1,'title',g.evaluate("HM.UI.screen"),'run kept',g.evaluate("!!HM.state.run"))
