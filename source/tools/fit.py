# is every moving picture drawn at the size it is shown? (a mismatch means squeezed pixels)
from playwright.sync_api import sync_playwright
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('http://localhost:8123/game/');g.wait_for_timeout(1200)
    Q="[...document.querySelectorAll('#app canvas')].filter(c=>c.clientWidth>200).map(c=>{const r=c.getBoundingClientRect();return [c.width,c.height,Math.round(r.width*3),Math.round(r.height*3),Math.abs(c.width/c.height-r.width/r.height)<.02?'ok':'SQUEEZED']})"
    for s in['title','pick','throne','meta']:g.evaluate("HM.UI.show('%s')"%s);g.wait_for_timeout(500);print(s,g.evaluate(Q))
    for t in['combat','boss','event','merchant','forge','treasure','keepsake','rest','shrine','recruit','solitude']:
        try:g.evaluate(SET,{'xp':700,'room':t});g.wait_for_timeout(450);print(t,g.evaluate(Q))
        except Exception as e:print(t,str(e)[:100])
    for s in['victory','defeat','region']:g.evaluate("HM.state.run.phase='%s';HM.UI.show('%s')"%(s,s));g.wait_for_timeout(400);print(s,g.evaluate(Q))
    print(E);b.close()
