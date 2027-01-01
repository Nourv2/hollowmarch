# the shared database against a stand-in with the same rules (write once, text under 6000 signs)
import json
from playwright.sync_api import sync_playwright
DB={};bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print(('ok   ' if c else 'FAIL ')+n,x if not c else '')
def srv(r):
    q=r.request; k=q.url.split('/runs')[1].split('.json')[0].strip('/')
    if q.method=='PUT':
        v=json.loads(q.post_data)
        if k in DB or not isinstance(v,str) or len(v)>6000: return r.fulfill(status=401,body='{}',headers={'access-control-allow-origin':'*'})
        DB[k]=v; return r.fulfill(status=200,body=q.post_data,headers={'access-control-allow-origin':'*'})
    r.fulfill(status=200,body=json.dumps(DB or None),headers={'access-control-allow-origin':'*'})
RUN="""n=>{const r=HM.Run.create('mage',[],n,0);r.stats.fights=9;r.stats.rows=10+n;r.stats.time=n;HM.state.run=r;HM.UI.endRun();HM.UI.show('title')}"""
with sync_playwright() as p:
    b=p.chromium.launch(); E=[]
    def player():
        c=b.new_context(viewport={'width':440,'height':956}); pg=c.new_page(); pg.on('pageerror',lambda e:E.append(str(e))); pg.route('**/record.js',lambda r:r.fulfill(body=__import__('re').sub(r"HM\.DB = typeof.*?;\n","HM.DB = 'https://db.test/';\n",open('/home/claude/game/js/record.js').read()),content_type='text/javascript')); pg.route('https://db.test/**',srv); pg.goto('http://localhost:8123/game/'); pg.wait_for_selector('.menu'); pg.evaluate("HM.state.meta.tips={asked:1,welcome:1}"); return c,pg
    c,a=player(); ok('asked on opening',"Share your run" in a.locator('.modal').inner_text()); a.screenshot(path='/tmp/g_ask.png'); a.wait_for_timeout(500); a.click('.modal .pri'); a.wait_for_timeout(300); a.reload(); a.wait_for_selector('.menu'); a.wait_for_timeout(500); ok('asked only once',a.locator('.modal').count()==0); a.evaluate(RUN,1); a.wait_for_timeout(500); ok('sent by itself',len(DB)==1)
    c.set_offline(True); a.unroute('https://db.test/**'); a.evaluate(RUN,2); a.wait_for_timeout(500); ok('offline kept',len(DB)==1); c.set_offline(False); a.route('https://db.test/**',srv); a.evaluate(RUN,3); a.wait_for_timeout(600); ok('caught up',len(DB)==3,len(DB))
    _,d=player(); d.wait_for_timeout(600); d.click('.modal .btn >> nth=0'); d.evaluate(RUN,4); d.wait_for_timeout(500); ok('no means no',len(DB)==3); d.evaluate('HM.UI.settings("Play")'); d.wait_for_timeout(300); d.screenshot(path='/tmp/g_set.png'); d.click('.shr .btn:has-text("On")'); d.wait_for_timeout(500); ok('runs played while off stay private',len(DB)==3); d.evaluate(RUN,6); d.wait_for_timeout(500); ok('on in settings',len(DB)==4); d.evaluate('HM.UI.settings("Play")'); d.wait_for_timeout(300); d.click('.shr .btn:has-text("Off")'); d.wait_for_timeout(200); d.evaluate(RUN,5); d.wait_for_timeout(400); ok('off in settings',len(DB)==4); list(map(DB.pop,[k for k in DB if k.endswith('-'+'4-14')])); DB['junk']='{"x":'; DB['junk2']='{"i":"a","c":"zz"}'
    d.evaluate("HM.UI.stats()"); d.wait_for_timeout(600); print(d.evaluate("HM.Log.pull().then(x=>[x,HM.Log.runs('all').length,HM.DB])"),list(DB.values())[0][:200]); d.click('text=Everyone',timeout=3000); d.wait_for_timeout(300); ok('sees the others',d.evaluate("HM.Log.runs('all').length")==6 and '2 players' in d.locator('.sheet').inner_text(),d.evaluate("HM.Log.runs('all').length")); d.screenshot(path='/tmp/g_db.png'); print('size',max(map(len,DB.values())),'errors',E,'bad',bad+len(E))
