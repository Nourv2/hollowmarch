# regression checks for the screen fixes. real taps, guard active
from playwright.sync_api import sync_playwright
import json,sys
W,H=int(sys.argv[1]) if len(sys.argv)>1 else 440,int(sys.argv[2]) if len(sys.argv)>2 else 780
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=getattr(p,__import__("os").environ.get("ENG","chromium")).launch(); c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); pg=c.new_page(); E=[]
    pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
    U='http://localhost:8123/game/'
    def boot(): pg.goto(U); pg.wait_for_selector('.menu'); pg.wait_for_timeout(500)
    boot(); ev=pg.evaluate; ok=lambda n,v:print('ok  ' if v else 'FAIL',n)
    def room(t,**k): ev(SET,{'xp':700,'room':t,'cls':['gatewarden','rimecaller','wildkeeper'],**k}); pg.wait_for_timeout(500)
    def dbl(sel,i=0):
        q=pg.locator(sel).nth(i).bounding_box(); x,y=q['x']+q['width']/2,q['y']+q['height']/2; pg.touchscreen.tap(x,y); pg.wait_for_timeout(60); pg.touchscreen.tap(x,y); pg.wait_for_timeout(450)
    R=lambda:ev("(()=>{const r=HM.state.run;return r&&{phase:r.phase,type:r.room&&r.room.type,used:r.room&&r.room.used,bag:r.bag.length,pts:r.party.reduce((a,h)=>a+h.pts,0),gold:r.gold,keep:r.keepsakes.length,party:r.party.length,path:r.path.length}})()")
    # 1 double tap on every kind of map node
    for t in ['heal','point','shop','treasure','keepsake','shrine','forge','recruit','event','combat']:
        ev(SET,{'xp':700,'cls':['gatewarden','rimecaller']}); ev("t=>{const r=HM.state.run;for(const k of HM.Run.reachable(r))r.map.nodes[k].type=t;HM.UI.show('map')}",t); pg.wait_for_timeout(500); dbl('.node.can'); s=R(); 
        ok('double tap node '+t,s['phase']=='room' and s['type']==t and not s['used'] and ev("HM.state.run.room.result==null&&!HM.state.run.room.started"))
    # double tap on every confirm
    for t,sel in [('treasure','.rfoot .pri'),('keepsake','.rfoot .pri'),('recruit','.rfoot .pri'),('heal','.rbody .item'),('point','.rbody .item'),('event','.rbody .opt:not(:disabled)')]:
        room(t); a=R(); dbl(sel); s=R(); d={k:(a[k],s[k]) for k in s if s[k]!=a[k]}; ok(f'double tap {t} {d}', s['path']==a['path'] and abs(s['bag']-a['bag'])<=1 and s['keep']-a['keep']<=1 and s['party']-a['party']<=1 and (s['pts']-a['pts']<=2 or t=='recruit'))
        pg.screenshot(path=f'/tmp/f_{t}.png')
    room('shrine'); dbl('.rbody .item'); dbl('.rfoot .pri'); ok('shrine once',ev("HM.state.run.shrines.length")==1)
    room('forge'); pg.locator('.rbody .it').first.tap(); pg.wait_for_timeout(100); print('    forge text:',pg.locator('.rbody .opt').all_inner_texts()); dbl('.rbody .opt'); ok('forge used once',R()['type']=='forge')
    room('shop'); ev("HM.state.run.gold=900;HM.UI.show('room')"); pg.wait_for_timeout(400); n=R(); pg.locator('.rbody .item').first.tap(); pg.wait_for_timeout(400); dbl('.modal .btn.pri'); ok('bought once',R()['bag']==n['bag']+1)
    # full bag
    ev("()=>{const r=HM.state.run,g=new HM.Rng(4);while(r.bag.length<48)r.bag.push(HM.makeItem(g,9,{rar:2}));HM.UI.show('room')}"); pg.wait_for_timeout(400); pg.locator('.rbody .item:not(:disabled)').nth(0).tap(); pg.wait_for_timeout(350); ok('full bag blocks buying',pg.locator('.modal .btn.pri').inner_text()=='Your bag is full'); pg.locator('.modal .btn').first.tap(); 
    print('   ',ev("()=>{const r=HM.state.run,g=new HM.Rng(5),it=HM.makeItem(g,2,{rar:0});HM.Run.addItem(r,it);const a=!r.bag.some(x=>x.uid===it.uid),l=HM.Run.lost.splice(0);const best=HM.makeItem(g,9,{rar:4});HM.Run.addItem(r,best);return JSON.stringify({poorScrapped:a,l,l2:HM.Run.lost.splice(0),bestKept:r.bag.some(x=>x.uid===best.uid),n:r.bag.length,takeOff:HM.Run.unequip(r,r.party[0].gear.weapon.uid)})}"))
    # 9 empty keepsake room
    room('keepsake'); ev("()=>{HM.state.run.room.offers=[];HM.UI.show('room')}"); pg.wait_for_timeout(400); pg.locator('.rfoot .btn').last.tap(); pg.wait_for_timeout(100); ok('empty keepsake exits',R()['phase']=='map'); ok('no empty keepsake rooms',ev("()=>{const r=HM.state.run;r.keepsakes=Object.keys(HM.KEEPSAKES);return HM.Run.makeRoom(new HM.Rng(3),r,'keepsake').type}")=='treasure')
    # fights: tap does not swap, drag does; release after start; started fight resumes; result kept at once
    room('combat'); P="(()=>{const v=HM.debug.view,r=v.c.getBoundingClientRect();return v.battle.units.filter(u=>u.side===0&&u.kind==='hero').map(u=>{const q=v.slotPos(0,u.slot);return [q[0]*v.k+r.left,(q[1]-15)*v.k+r.top]})})()"; S="HM.state.run.party.map(h=>h.slot).join()"
    q=ev(P); a=ev(S); pg.touchscreen.tap(*q[0]); pg.wait_for_timeout(80); pg.touchscreen.tap(*q[2]); pg.wait_for_timeout(80); ok('tapping two heroes keeps places',ev(S)==a)
    pg.mouse.move(*q[0]); pg.mouse.down(); pg.mouse.move((q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2); pg.mouse.move(*q[1]); pg.mouse.up(); pg.wait_for_timeout(100); ok('drag swaps',ev(S)!=a)
    a=ev(S); q=ev(P); pg.mouse.move(*q[0]); pg.mouse.down(); pg.mouse.move(q[1][0]-8,q[1][1]-8); pg.evaluate("document.querySelector('.act .pri').click()"); pg.wait_for_timeout(900); t=ev("HM.debug.battle.t"); pg.mouse.up(); pg.wait_for_timeout(200); ok('release after start harmless',ev("HM.debug.battle.t")>=t>0 and ev(S)==a)
    # 20 chip follows settings, 8 banner waits, 7 result saved
    ev("HM.UI.settings()"); pg.wait_for_timeout(350); pg.locator('text=x3').last.tap(); pg.wait_for_timeout(60); pg.locator('.sheet .iconbtn').tap(); pg.wait_for_timeout(350); ok('speed chip',pg.locator('.fchip').first.inner_text().strip()=='x3')
    sig=ev("JSON.stringify(HM.state.run.room.foes)+HM.state.run.room.seed"); pg.reload(); pg.wait_for_selector('.menu'); pg.wait_for_timeout(600); pg.locator('.menu .btn').first.tap(); pg.wait_for_timeout(700); ok('started fight resumes running',ev("HM.debug.battle.t")>0 and pg.locator('.act').count()==0 and ev("JSON.stringify(HM.state.run.room.foes)+HM.state.run.room.seed")==sig)
    pg.screenshot(path='/tmp/f_resume.png')
    for side,name in ((1,'win'),(0,'defeat')):
        room('combat'); pg.locator('.act .pri').tap(); pg.wait_for_timeout(300); ev("s=>{const b=HM.debug.battle;for(const u of b.units)if(u.side===s)u.hp=.001,u.shield=0;for(const u of b.units)if(u.side===s)b.lose?b.lose(b.units.find(x=>x.side!==s),u,99999,{type:'true'}):0}",side); pg.wait_for_function("document.querySelector('.fover')",timeout=60000); x=json.loads(ev("localStorage.getItem('hollowmarch.save3')")); r=x['data']['run']; ok(name+' saved at once',(r['room']['type']=='reward') if side else r['phase']=='defeat')
        ev("HM.UI.settings()"); pg.wait_for_timeout(3400); ok('  sheet stays over the banner',pg.locator('.sheet').count()==1); pg.locator('.sheet .iconbtn').tap(); pg.wait_for_function("HM.UI.screen!=='fight'",timeout=9000); pg.wait_for_timeout(400); ok('  then '+ev('HM.UI.screen'),ev('HM.UI.screen')==('room' if side else 'defeat'))
    dbl('.rfoot .btn',1); ok('try again twice stays on pick',ev('HM.UI.screen')=='pick' and ev('HM.state.run')is None)
    # 2 errors
    room('combat'); pg.locator('.act .pri').tap(); ev("()=>{const o=HM.drawScene;HM.__o=o;HM.drawScene=()=>{throw Error('test draw')}}"); pg.wait_for_timeout(900); t=ev("HM.debug.battle.t"); pg.wait_for_timeout(500); ok('fight goes on without drawing',ev("HM.debug.battle.t")>t); ev("void(HM.drawScene=HM.__o)")
    ev("HM.UI.show('title')"); ev("void(HM.drawScene=()=>{throw Error('test title')})"); pg.wait_for_timeout(1500); ok('repeated errors say so',pg.locator('text=Something went wrong here').count()==1); ev("()=>{HM.drawScene=HM.__o;HM.UI.show('title');HM.UI.SCREENS.pick2=()=>{throw Error('test screen')};HM.UI.show('pick2')}"); ok('broken screen has a way out',pg.locator('text=Back to title').count()==1); pg.wait_for_timeout(400); pg.locator('text=Back to title').tap(); pg.wait_for_timeout(400); ok('  title',ev('HM.UI.screen')=='title'); E[:]=[e for e in E if 'test ' not in e]
    # 11 resize with a sheet, 19 toast, 18 chart
    ev(SET,{'xp':700,'cls':['gatewarden','rimecaller']}); ev("HM.UI.party('gear')"); pg.set_viewport_size({'width':W-30,'height':H}); pg.wait_for_timeout(300); ok('resize keeps sheet',pg.locator('.sheet').count()==1); pg.locator('.sheet .iconbtn').tap(); pg.wait_for_timeout(400); ok('map redrawn after',ev("Math.abs(parseFloat(document.querySelector('.mapin canvas').style.width)-document.querySelector('#app').clientWidth)<3")); pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(300)
    ev(SET,{'xp':2700,'cls':['gatewarden','rimecaller'],'nosub':1}); pg.wait_for_timeout(500); pg.locator('.modal .opt').first.tap(); pg.wait_for_timeout(80); pg.locator('.modal .btn.pri').last.tap(); pg.wait_for_timeout(300); ok('the choice is shown',pg.locator('.reveal').count()==1); pg.locator('.reveal .btn').tap()
    # 10 tall popup on a small phone
    pg.set_viewport_size({'width':320,'height':568}); ev(SET,{'xp':2700,'room':'shop','items':60}); ev("()=>{const r=HM.state.run;r.gold=9999;r.bag.length=3;const k=Object.keys(HM.ITEMS).find(k=>HM.ITEMS[k].slot==='trinket'&&HM.ITEMS[k].fixed===3);r.room.stock[0]={it:HM.makeItem(new HM.Rng(2),20,{base:k,rar:3}),cost:10,sold:false};HM.UI.show('room')}"); pg.wait_for_timeout(450); pg.locator('.rbody .item').first.tap(); pg.wait_for_timeout(350); q=pg.locator('.modal .btn.pri').bounding_box(); ok('buy button in reach',q['y']+q['height']<=568); pg.screenshot(path='/tmp/f_tall.png'); pg.locator('.modal .btn.pri').tap(); pg.wait_for_timeout(350); ok('  bought',R()['bag']==4)
    pg.set_viewport_size({'width':844,'height':390}); pg.wait_for_timeout(300); ok('turn notice',pg.locator('.turn').is_visible()); pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(300)
    # 36 cooldowns
    ev(SET,{'xp':3200,'cls':['gatewarden','rimecaller','hourwright']}); pg.wait_for_timeout(500); print('   ',ev("()=>{HM.UI.block=()=>{};document.querySelectorAll('x');HM.UI.party('abilities');let bad=0,n=0;const q=document.querySelectorAll('.heads .hsel').length;for(let i=0;i<q;i++){document.querySelectorAll('.heads .hsel')[i].click();const m=document.querySelectorAll('.ab').length;for(let j=0;j<m;j++){const a=document.querySelectorAll('.ab')[j],c=a.querySelector('.cdm');if(!c)continue;const t=c.textContent;a.click();n++;if(document.querySelectorAll('.detail .ameta span')[1].textContent!==t)bad++}}return 'cooldowns compared '+n+', different '+bad}"))
    # 17 tree canvas, perf, 14 map
    ev("()=>{HM.state.run=null;HM.state.meta.marks=9999;HM.UI.show('meta')}"); pg.wait_for_timeout(700); ok('tree canvas matches box',ev("()=>{const c=document.querySelector('.treecv'),b=c.parentNode.getBoundingClientRect();return Math.abs(c.height/Math.min(3,devicePixelRatio)-b.height)<1.5}")); pg.screenshot(path='/tmp/f_tree.png')
    ev(SET,{'xp':2700}); print('    map reopen ms',ev("()=>{const t=performance.now();for(let i=0;i<5;i++)HM.UI.show('map');return Math.round((performance.now()-t)/5)}"))
    print('ERR',E); b.close()
