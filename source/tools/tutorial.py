# a new player: asked once, lessons come in order, can be skipped, restarted from Settings, and survive a reload
from playwright.sync_api import sync_playwright
import subprocess
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)+e.stack[:300]));g.on('console',lambda m:E.append(m.text) if m.type=='error' else None);g.goto('http://localhost:8123/game/');g.wait_for_timeout(1200);g.add_style_tag(content=':root{--sat:62px!important;--sab:34px!important}')
    N=[]
    def shot(n):g.screenshot(path=f'/tmp/s_{n}.png');N.append(n)
    co=lambda:g.locator('.coach').count()
    def through(tag,pics=()):
        try:g.wait_for_selector('.coach',timeout=2500)
        except Exception:print(tag,'NO LESSON');return
        g.wait_for_timeout(450);i=0;T=[]
        while co():
            T.append(g.locator('.coach h3').inner_text());
            if i in pics:shot(tag+str(i))
            g.locator('.coach .pri').tap();g.wait_for_timeout(380);i+=1
        print(tag,T)
    g.get_by_role('button',name='New run').tap();g.wait_for_timeout(500);shot('ask');g.get_by_role('button',name='Show me').tap();g.wait_for_timeout(400)
    through('pick',(0,1));g.locator('.rfoot .pri').tap();g.wait_for_timeout(500);through('map',(1,3))
    g.reload();g.wait_for_timeout(1300);g.get_by_role('button',name='Continue').tap();g.wait_for_timeout(1500);print('after reload, lesson again:',co());g.add_style_tag(content=':root{--sat:62px!important;--sab:34px!important}')
    g.locator('.node.can').first.tap();g.wait_for_timeout(700)
    print(g.evaluate("HM.state.run.room.type"));through('fight',(0,1));g.get_by_role('button',name='Start combat').tap();g.evaluate("for(const u of HM.debug.battle.units)if(u.side)u.hp=1");g.wait_for_function("HM.UI.screen==='room'",timeout=20000);through('reward',(0,))
    g.evaluate("HM.UI.party('abilities')");through('skills',(0,));g.evaluate("HM.UI.party('gear')");through('gear');g.evaluate("HM.UI.closeSheet(1)")
    TU="const t=HM.state.meta.tips"
    for t in('recruit','heal','forge','shop','treasure','keepsake','shrine','event','solitude'):
        g.evaluate("t=>{document.querySelectorAll('.modal').forEach(m=>m.remove());const r=HM.state.run;r.phase='room';r.room=HM.Run.makeRoom(new HM.Rng(4),r,t);HM.UI.resume()}",t);through(t,(0,) if t=='recruit' else ())
    g.evaluate("()=>{const r=HM.state.run;r.room=null;r.phase='map';r.docPts=1;r.party[0].lvl=10;HM.UI.show('map')}");through('sub',(0,));g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove());HM.state.run.skipped=[HM.state.run.party[0].id+'sub'];HM.UI.show('map')");through('team',(0,))
    for s in('meta','throne'):g.evaluate("s=>HM.UI.show(s)",s);through(s)
    g.evaluate("HM.UI.restartTutorial();HM.UI.show('map')");g.wait_for_selector('.coach');g.wait_for_timeout(450);g.get_by_role('button',name='Skip tutorial').tap();g.wait_for_timeout(1500);print('skipped, lesson open:',co(),'setting',g.evaluate("HM.set('tutorial')"))
    g.evaluate("HM.UI.settings()");g.wait_for_timeout(500);shot('set');g.get_by_role('button',name='Tutorial: On').tap();g.wait_for_timeout(300);print('on again',g.evaluate("[HM.set('tutorial'),Object.keys(HM.state.meta.tips)]"))
    print('ERRORS',E);b.close()
for i in range(0,len(N),6):
    r=N[i:i+6];subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'/tmp/s_{n}.png'] for n in r],[])+(['-filter_complex',f'hstack={len(r)}'] if len(r)>1 else [])+[f'/tmp/tu{i//6}.png'])
