# contracts, mastery, legacy, ranking, weekly run, curses
import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 440;H=int(sys.argv[2]) if len(sys.argv)>2 else 956;bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print(('ok   ' if c else 'FAIL ')+n,x if not c else '')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); ev=pg.evaluate; w=pg.wait_for_timeout; shot=lambda n:pg.screenshot(path=f'/tmp/l_{n}.png')
    def tap(s,n=0,t=350): pg.locator(s).nth(n).tap(timeout=5000); w(t)
    def wide(n): ok(n+' fits',ev("document.documentElement.scrollWidth<=innerWhidth||document.documentElement.scrollWidth<=innerWidth".replace('innerWhidth','0')) and ev("[...document.querySelectorAll('.sheet *,.modal *')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.right<=innerWidth+2})"))
    pg.goto('http://localhost:8123/game/'); pg.wait_for_selector('.menu'); w(400)
    ev("()=>{const m=HM.state.meta;m.tree=HM.Save.clean({v:3,meta:{tree:Object.keys(HM.META)}}).meta.tree;Object.assign(m,{runs:30,wins:6,night:6,topped:5,best:80,marks:3000,crowns:3,crownsAll:5,tips:{asked:1,welcome:1}});HM.UI.show('title')}"); w(400); shot('title')
    tap('.gls'); shot('jobs'); wide('contracts'); ok('3 contracts',pg.locator('.job').count()==3); t0=pg.locator('.job').nth(0).inner_text(); tap('.job .btn'); ok('swap changes it',pg.locator('.job').nth(0).inner_text()!=t0 and ev("HM.state.meta.swaps")==0)
    ev("()=>{HM.state.meta.jobs[1].g=HM.state.meta.jobs[1].n;HM.UI.goals()}"); w(200); tap('.job.ready .btn'); ok('claimed and replaced',ev("HM.state.meta.jobsDone")==1 and pg.locator('.job').count()==3 and pg.locator('.job.ready').count()==0)
    # a real long run through the end
    r=ev("""()=>{const m=HM.state.meta,r=HM.Run.create('mage',m.tree,77,4,{legacy:HM.legacyFor(m),throne:[]});r.won=true;Object.assign(r.stats,{fights:40,rows:84,best:84,bosses:6,kills:500,elites:14,time:400});r.curses=['bulk','fury','poor'];HM.chooseSub(Object.assign(r.party[0],{lvl:40}),'skyrender');HM.state.run=r;const cr=HM.crownLines(r);HM.UI.endRun();HM.UI.show('title');return [cr,m.skill,m.swaps]}"""); print(r); w(900); shot('told'); ok('mastery grew',r[1]['mage']>100 and r[1]['skyrender']>100)
    tap('.gls'); tap('.gmain .btn',2); shot('mastery'); wide('mastery'); tap('.gmain .btn',3); shot('legacy'); wide('legacy'); tap('[aria-label="Buy Might"]'); tap('[aria-label="Buy Might"]'); ok('legacy bought',ev("HM.state.meta.legacy.power")==2); tap('text=Melt >> nth=-1'); tap('.modal .pri'); ok('crown melted',ev("HM.state.meta.crowns")<=r[2]+20)
    tap('.gmain .btn',4); tap('.bseg .btn',2); shot('ranks'); wide('ranking'); ok('me on the board',pg.locator('.strow.me').count()==1); tap('text=/Nickname/'); pg.locator('.modal input').fill('<b>x'); tap('.modal .pri'); ok('bad name refused',pg.locator('.modal .bad').count()==1); pg.locator('.modal input').fill('Élan 7'); tap('.modal .pri'); ok('name kept',ev("HM.Log.nick")=='Élan 7')
    sv=ev("JSON.stringify(HM.state.meta)"); pg.reload(); pg.wait_for_selector('.menu'); w(500); import json; A=json.loads(sv); B=ev('HM.state.meta'); print({k:(str(A.get(k))[:90],str(B.get(k))[:90]) for k in set(A)|set(B) if A.get(k)!=B.get(k)}); ok('all kept after reload',A==B); ok('name after reload',ev("HM.Log.nick")=='Élan 7')
    # legacy in a fight
    print(ev("""()=>{const a=HM.Run.create('fighter',[],5,0,{}),b=HM.Run.create('fighter',[],5,0,{legacy:{lv:{power:10,hp:20},cls:{fighter:5}}}),f=r=>{const u=new HM.Battle(r,{list:[{id:'hound',slot:1,threat:1}]},3).units[0];return [Math.round(u.S.power*10)/10,Math.round(u.S.hp)]};return [f(a),f(b)]}"""))
    # weekly
    tap('text=New run'); tap('.wk'); shot('weekly'); wide('weekly'); tap('.modal .pri'); ok('weekly started',ev("HM.state.run.week>1000&&HM.state.run.curses.length===1&&HM.state.run.night===3")); w(300); shot('wmap'); [x.tap() for x in pg.locator('.modal .btn').all()[:1]]; w(300); tap('.cursebar'); ok('curse explained',pg.locator('.modal .lrow').count()==1); tap('.modal .btn')
    ok('weekly is the same for all',ev("JSON.stringify(HM.UI.weeklyOf(2973))===JSON.stringify(HM.UI.weeklyOf(2973))"))
    ev("()=>{const r=HM.state.run;r.stats.rows=r.stats.best=30;r.stats.fights=9;HM.UI.endRun();HM.UI.show('title')}"); ok('weekly paid twice',ev("HM.state.meta.week.paid")==2)
    # deeper after a win: curses on the cards
    ev("()=>{const r=HM.Run.create('mage',HM.state.meta.tree,9,0,{});r.stage=2;r.region='orchard';r.won=true;HM.state.run=r;HM.Run.toRegion(r);HM.UI.next()}"); w(500); shot('region'); ok('3 different curses',ev("new Set(HM.state.run.choices.map(c=>c.curse)).size")==3); tap('.rfoot .pri'); ok('curse taken',ev("HM.state.run.curses.length")==1); ok('map shows it',pg.locator('.cursebar').count()==1)
    print(ev("(()=>{const a=JSON.parse(JSON.stringify(HM.state.run)),b=JSON.parse(JSON.stringify(HM.Run.clean(JSON.parse(JSON.stringify(a)))));return Object.keys({...a,...b}).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>[k,JSON.stringify(a[k])?.slice(0,200),JSON.stringify(b[k])?.slice(0,200)])})()"))
    ok('run survives a reload',ev("(s=>{const o=JSON.parse(s),q=JSON.parse(JSON.stringify(HM.Run.clean(JSON.parse(s))));return Object.keys(o).every(k=>JSON.stringify(o[k])===JSON.stringify(q[k]))})(JSON.stringify(HM.state.run))"))
    print('errors',E[:4],'bad',bad+len(E))
