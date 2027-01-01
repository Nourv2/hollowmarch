from playwright.sync_api import sync_playwright
import json
MOCK='''window.__w=0;window.claude={use:async n=>{await new Promise(r=>setTimeout(r,500));return n==='user'?{id:async()=>'u1'}:{doc:p=>({get:async()=>{const r=await window.srvGet();return{exists:!!r,metadata:{fromCache:false},data:()=>JSON.parse(r)}},set:async o=>{await window.srvSet(JSON.stringify(o))}})}}};'''
store={'d':None}
with sync_playwright() as p:
    b=p.chromium.launch()
    def page():
        c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);g=c.new_page()
        g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        g.expose_function('srvGet',lambda *a:store['d']);g.expose_function('srvSet',lambda *a:store.__setitem__('d',a[-1]));g.add_init_script(MOCK)
        g.goto('http://localhost:8123/game/');g.wait_for_timeout(2500);return g
    g=page();g.get_by_role('button',name='New run').tap();g.wait_for_timeout(400);[x.tap() for x in g.locator('.modal .btn').all()[:1]];g.wait_for_timeout(300);g.locator('.rfoot .pri').tap();g.wait_for_timeout(400);g.wait_for_timeout(300)
    g.locator('.node.can').first.tap();g.wait_for_timeout(500);g.get_by_role('button',name='Start combat').tap();g.wait_for_selector('.rbody',timeout=90000);g.wait_for_timeout(2500)
    A=g.evaluate("JSON.stringify(HM.state.run)");print('cloud written',store['d'] and len(store['d']))
    h=page();B=h.evaluate("JSON.stringify(HM.state.run)");print('second device same run',A==B);h.get_by_role('button',name='Continue').tap();h.wait_for_timeout(800);h.screenshot(path='/tmp/dev2.png')
    g.reload();g.wait_for_timeout(2500);print('reload same',g.evaluate("JSON.stringify(HM.state.run)")==A)
    b.close()
