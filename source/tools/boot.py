# time from opening to a drawn title, processor slowed 4x; both builds and both sides
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for u in ['game/','pwa/site/']:
        for s in ['light','dark']:
            R=[]
            for i in range(4):
                c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3);g=c.new_page();x=c.new_cdp_session(g);x.send('Emulation.setCPUThrottlingRate',{'rate':4});g.add_init_script(f"localStorage.setItem('hollowmarch.side','{s}')");g.goto('http://localhost:8123/'+u);g.wait_for_selector('.menu');R.append(round(g.evaluate("performance.now()")));last=g.evaluate("performance.getEntriesByType('longtask').length");c.close()
            print(u,s,sorted(R))
