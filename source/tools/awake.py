# the page keeps the screen on: by lock, and by the silent clip where the lock is refused
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for refuse in(0,1):
        c=b.new_context(has_touch=True,viewport={'width':440,'height':956});g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.add_init_script("Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{%s;const t=new EventTarget();t.release=async()=>t.dispatchEvent(new Event('release'));return t}}})"%("throw new DOMException('no','NotAllowedError')" if refuse else ''))
        g.goto('http://localhost:8123/pwa/site/');g.wait_for_timeout(1800);print('refused' if refuse else 'granted','| at start:',g.evaluate("HM.awakeBy()"),end=' ');g.touchscreen.tap(20,300);g.wait_for_timeout(900);print('| after a tap:',g.evaluate("HM.awakeBy()"),end=' ');g.evaluate("HM.state.settings.awake=false;HM.applySettings()");g.wait_for_timeout(300);print('| setting off:',repr(g.evaluate("HM.awakeBy()")),E)
    b.close()
