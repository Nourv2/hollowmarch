from playwright.sync_api import sync_playwright
import json
MOCK='''window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{doc:p=>({get:async()=>{await new Promise(r=>setTimeout(r,window.__d??50));const r=await window.srvGet(p);if(r==='FAIL')throw Error('net');return{exists:!!r,metadata:{fromCache:false},data:()=>JSON.parse(r)}},set:async o=>{await window.srvSet(p,JSON.stringify(o))}})}};'''
S={'d':None,'fail':False}
with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(d=50):
        c=b.new_context(viewport={'width':440,'height':780},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
        g.expose_function('srvGet',lambda p:'FAIL' if S['fail'] else S['d'] if p.endswith('3') else S.get('old'));g.expose_function('srvSet',lambda p,s:S.__setitem__('d' if p.endswith('3') else 'WROTE OLD',s));g.add_init_script(f'window.__d={d};'+MOCK);g.goto('http://localhost:8123/game/');g.wait_for_timeout(1800);return g
    marks=lambda g:g.evaluate('HM.state.meta.marks'); cloud=lambda:S['d'] and json.loads(json.loads(S['d'])['json'])['meta']['marks']
    earn=lambda g,n:(g.evaluate(f'HM.state.meta.marks={n};HM.state.meta.runs++;HM.UI.save()'),g.wait_for_timeout(2000))
    a=dev();earn(a,500);print('1 upload',cloud()==500)
    c=dev();print('2 new device adopts',marks(c)==500)
    earn(c,600);a.reload();a.wait_for_timeout(2000);print('3 old device adopts newer',marks(a)==600)
    e=dev(4000);earn(e,7);e.evaluate("HM.UI.show('title')");e.wait_for_timeout(5500);print('4 slow net: cloud kept',cloud()==600,'| asked',e.get_by_text('Two saves found').count()==1)
    e.screenshot(path='/tmp/conf.png');e.get_by_role('button',name='Cloud').tap();e.wait_for_timeout(600);print('5 choose cloud',marks(e)==600)
    S['fail']=True;earn(a,650);earn(c,900) ;S['fail']=False;c.evaluate("HM.UI.show('title')");c.wait_for_timeout(2500);print('6 offline then up',cloud()==900)
    a.reload();a.wait_for_timeout(2500);print('7 both changed asks',a.get_by_text('Two saves found').count()==1,cloud()==900);a.get_by_role('button',name='This device').tap();a.wait_for_timeout(2500);print('8 choose device',cloud()==650)
    a.evaluate("HM.Save.replace(HM.Save.fresh());HM.UI.show('title')");a.wait_for_timeout(2500);a.reload();a.wait_for_timeout(2500);print('9 erase sticks',marks(a)==0 and cloud()==0)
    t1=dev();t2=t1.context.new_page();t2.goto('http://localhost:8123/game/');t2.wait_for_timeout(1500);earn(t2,321);earn(t1,5);print('10 two tabs warned',t1.get_by_text('Open in two places').count()==1);t1.get_by_role('button',name='Carry on').tap();t1.wait_for_timeout(700);print('   newest kept',marks(t1)==321)
    # version 2 device and cloud: read once, moved, never written
    [x.close() for x in b.contexts]
    S.update(d=None,old=None);z=dev();st=z.evaluate("JSON.stringify({...HM.Save.fresh(),meta:{...HM.Save.fresh().meta,marks:777,wins:2,runs:9,crowns:2}})");S['old']=json.dumps({'t':5000,'json':st});z.context.close()
    z=dev();z.wait_for_timeout(2500);print('11 old cloud found',marks(z)==777,'moved',cloud()==777,'old untouched','WROTE OLD' not in S)
    c=b.new_context(viewport={'width':440,'height':780});g=c.new_page();g.goto('http://localhost:8123/game/');g.evaluate("s=>{localStorage.clear();localStorage.setItem('hollowmarch.save',JSON.stringify({t:9,synced:null,data:JSON.parse(s)}))}",st);g.reload();g.wait_for_timeout(1200);print('12 old local save found',marks(g)==777)
    # settings on one device never make a conflict
    [x.close() for x in b.contexts]
    S.update(d=None,old=None);a=dev();earn(a,40);q=dev();q.evaluate("HM.state.settings.speed=3;HM.Save.keepSettings();HM.UI.save()");q.wait_for_timeout(2000);earn(a,90);print('13 settings cause no conflict',cloud()==90)
    b.close()
