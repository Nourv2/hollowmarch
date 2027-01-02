import sys,json
from playwright.sync_api import sync_playwright
# shot.py out.png "js to run first" wait
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2,has_touch=True,is_mobile=True);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:er.append(m.text[:300]) if m.type in('error',) else None)
    g.goto('http://localhost:8123/idle/out/index.html');g.wait_for_timeout(1500)
    for i in range(1,len(sys.argv),3):
        o,js,w=sys.argv[i:i+3]
        try:
            r=g.evaluate(js) if js else None
            if r is not None:print(r)
        except Exception as e:er.append('EVAL '+str(e)[:300])
        g.wait_for_timeout(int(w));g.screenshot(path='/tmp/'+o)
    print(er[:8]);b.close()
