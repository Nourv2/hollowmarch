# JS time per frame in a busy fight for each preset; also heavy effects on/off and the tree
from playwright.sync_api import sync_playwright
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True,is_mobile=True); pg=c.new_page(); pg.on('pageerror',lambda e:print('E',e)); pg.goto('http://localhost:8123/game/'); pg.wait_for_selector('.menu'); pg.evaluate('HM.UI.block=()=>{}')
    for st,cls in [(0,['gatewarden','rimecaller','nightglass','rainmaker','lampwarden']),(1,['bloodreaver','skyrender','mirewright','wildkeeper','stonespeaker']),(2,['bannerlord','cinderwright','powderhand','gravecaller','greenhand'])]:
        for pr in ['saver','balanced','full']:
            pg.evaluate("p=>{Object.assign(HM.state.settings,HM.PRESETS[p],{gfx:p,speed:4})}",pr); pg.evaluate(SET,{'xp':5600,'stage':st,'room':'combat','seed':4,'cls':cls,'oaths':['crowd']}); pg.wait_for_timeout(300); pg.evaluate("()=>document.querySelectorAll('.modal').forEach(m=>m.remove())"); pg.locator('.act .pri').tap(); pg.wait_for_timeout(600)
            r=pg.evaluate("""async()=>{const v=HM.debug.view,T=[],o=v.draw.bind(v),e=v.events.bind(v);let ev=0;v.events=l=>{const t=performance.now();e(l);ev+=performance.now()-t};v.draw=(a,b)=>{const t=performance.now();o(a,b);T.push(performance.now()-t+ev);ev=0};await new Promise(r=>setTimeout(r,3500));T.sort((a,b)=>a-b);return [T.length,T[T.length>>1],T[Math.floor(T.length*.95)],T[T.length-1]].map(x=>+x.toFixed(1))}""")
            print('stage',st,pr,'frames',r[0],'median',r[1],'p95',r[2],'max',r[3])
    pg.evaluate("()=>{HM.state.run=null;HM.state.meta.tips={tree:1};HM.UI.show('meta')}"); pg.wait_for_timeout(300)
    print('tree ms',pg.evaluate("()=>{const c=HM.UI.treeCam(),o=[];for(const z of [.25,.5,.74,1.2]){c.z=z;const t=performance.now();for(let i=0;i<10;i++){c.x=i*.3;HM.UI.treeDraw()}o.push(+((performance.now()-t)/10).toFixed(1))}return o}"))
    b.close()
