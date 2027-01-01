# opens every party tab and the unit panel for every subclass x mastery at level 20: no errors allowed
import sys
from playwright.sync_api import sync_playwright
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True); pg=c.new_page(); E=[]
    pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8123/game/'); (pg.wait_for_selector('.menu'),pg.evaluate('HM.UI.block=()=>{}'),pg.wait_for_timeout(380)); subs=pg.evaluate("Object.keys(HM.SUBS)"); n=0; FULL=pg.evaluate("Object.keys(HM.META).filter(k=>!HM.META[k].fork||k.endsWith('_fa'))"); THR=['borrowed','offhand','fourthrelic','sixth','newleaf']
    for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 0,int(sys.argv[2]) if len(sys.argv)>2 else 35):
        cls=[subs[(i+7*k)%35] for k in range(5)]; 
        for flip in (0,1):
            pg.evaluate(SET,{'xp':5600,'stage':i%4,'cls':cls,'seed':i*2+flip,'items':40,'docs':6,'tree':FULL,'throne':THR})
            if flip: pg.evaluate("()=>{for(const h of HM.state.run.party){h.mast=HM.SUBS[h.sub].third;h.pin=HM.SUBS[h.sub].pins.find(x=>x!==h.pin);HM.Run.pick(HM.state.run,h,'loan',HM.loans(h)[1])}}")
            bad=pg.evaluate("""()=>{const o=[];for(const t of ['abilities','gear','bonds','stats','team']){HM.UI.party(t);const q=document.querySelectorAll('.heads .hsel').length;for(let k=0;k<Math.max(1,q);k++){const b=document.querySelectorAll('.heads .hsel')[k];if(b)b.click();for(const s of ['.abs .ab','.inv .it','.body .st','.body .chip2'])for(let j=0,l=document.querySelectorAll(s).length;j<l;j++){const e=document.querySelectorAll(s)[j];if(e&&e.click)e.click();document.querySelectorAll('.modal').forEach(m=>m.remove())}}const x=document.querySelector('#app').innerText.match(/undefined|NaN|null|\\[object|\\{[a-z]\\}/);if(x)o.push(t+':'+x[0])}return o}"""); n+=1
            if bad: print(cls,bad)
    print('parties',n,'errors',sorted(set(E))[:6]); b.close()
