# both sides keep their own cloud save
from playwright.sync_api import sync_playwright
import json
S={}
MOCK='''window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{doc:p=>({get:async()=>{const r=await window.srvGet(p);return{exists:!!r,metadata:{fromCache:false},data:()=>JSON.parse(r)}},set:async o=>{await window.srvSet(p,JSON.stringify(o))}})}};'''
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def page(side):
        c=b.new_context(viewport={'width':440,'height':956});g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.expose_function('srvGet',lambda q:S.get(q));g.expose_function('srvSet',lambda q,d:S.__setitem__(q,d));g.add_init_script(MOCK+(f"localStorage.setItem('hollowmarch.side','{side}')"));g.goto('http://localhost:8123/game/');g.wait_for_timeout(2500);return g
    def put(g,n): g.evaluate("n=>{HM.state.meta.marks=n;HM.state.meta.runs=1;HM.UI.save()}",n);g.wait_for_timeout(2500)
    put(page('light'),111);put(page('dark'),222);a=page('light').evaluate("HM.state.meta.marks");d=page('dark').evaluate("HM.state.meta.marks")
    print('ok' if (a,d)==(111,222) and len(S)==2 else 'FAIL',a,d,list(S),E)
