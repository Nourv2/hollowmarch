import subprocess,re
from playwright.sync_api import sync_playwright
U='http://localhost:8123/pwa/site/'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True);g=c.new_page();g.add_init_script("sessionStorage.setItem('hollowmarch.game','hm')")
    g.on('pageerror',lambda e:print('ERR',e));g.goto(U);g.wait_for_timeout(4000)
    keys=lambda:g.evaluate("caches.keys()");k=keys();print('cached',k)
    print('font',g.evaluate("document.fonts.check('20px \"Jersey 10\"')&&[...document.fonts].filter(f=>f.status=='loaded').length"))
    g.reload();g.wait_for_timeout(2000);c.set_offline(True);g.reload();g.wait_for_timeout(2500);print('offline',g.get_by_role('button',name='New run').count()==1);c.set_offline(False)
    subprocess.run(['python3','/home/claude/pwa/pack.py'],stdout=subprocess.DEVNULL)
    g.reload();g.wait_for_timeout(9000);k2=keys();print('updated whole',k2!=k and len(k2)==1,'title back',g.get_by_role('button',name='New run').count()==1);b.close()
