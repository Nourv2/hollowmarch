# tappable words: picking a card still works, a word in the chosen card explains itself, own numbers show
from playwright.sync_api import sync_playwright
import subprocess
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('http://localhost:8123/game/');g.wait_for_timeout(1000);g.add_style_tag(content=':root{--sat:62px!important;--sab:34px!important}')
    N=[]
    def shot(n,ms=600):
        g.wait_for_timeout(ms);g.screenshot(path=f'/tmp/s_{n}.png');N.append(n)
    cl="document.querySelectorAll('.modal').forEach(m=>m.remove())"
    def go(o):g.evaluate(SET,o);g.evaluate("HM.state.meta.tips={words:1,welcome:1,points:1,formation:1}");g.wait_for_timeout(300);g.evaluate(cl)
    top=lambda:g.evaluate("(m=>m?[...m.querySelectorAll('h3,p')].map(x=>x.textContent).join(' | '):null)([...document.querySelectorAll('.modal')].pop())")
    X=['lampwarden','veilstep','greenhand']
    go({'xp':2700,'cls':X});g.evaluate("HM.state.run.room=null;HM.state.run.phase='map';HM.UI.show('map')");g.wait_for_timeout(600)
    g.locator('.pcard').nth(2).tap();shot('tip');print('tip',top());g.evaluate(cl);g.wait_for_timeout(400)
    g.locator('.ab').filter(has_text='egrow').first.tap();g.wait_for_timeout(500);shot('skill')
    for i in range(g.locator('.detail .kw').count()):
        g.locator('.detail .kw').nth(i).tap();g.wait_for_timeout(450);print(' ',top());
        if i==1:shot('word')
        g.evaluate(cl);g.wait_for_timeout(350)
    go({'xp':2700,'room':'recruit','cls':X[:2]});g.get_by_role('button',name='Power up').tap();g.wait_for_timeout(500)
    it=g.locator('.rbody .item .kw');n=it.count();print('words in lessons',n)
    sel=lambda:g.evaluate("[...document.querySelectorAll('.rbody .item')].findIndex(x=>x.classList.contains('sel'))")
    for i in range(n):
        o=g.locator('.rbody .item .kw').nth(i);was=sel();o.tap();g.wait_for_timeout(500);m=top();now=sel();print('  first tap sel',was,'->',now,'window',bool(m))
        if not m:g.locator('.rbody .item .kw').nth(i).tap();g.wait_for_timeout(500);print('   second tap window',(top() or '')[:80])
        g.evaluate(cl);g.wait_for_timeout(350)
    go({'xp':2700,'room':'keepsake','cls':X});shot('keep')
    go({'xp':2700,'cls':X});g.evaluate("HM.UI.subInfo('mirewright')");shot('info');g.evaluate(cl)
    g.evaluate("HM.UI.codex()");g.wait_for_timeout(500);g.get_by_role('button',name='Words').tap();shot('codex')
    print('errors',E);b.close()
subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'/tmp/s_{n}.png'] for n in N],[])+['-filter_complex',f'hstack={len(N)}','/tmp/w.png'])
