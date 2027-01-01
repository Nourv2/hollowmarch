# the dark side in the browser: crossing over, own save, screens, fights, way back
from playwright.sync_api import sync_playwright
bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print(('ok   ' if c else 'FAIL ')+n,x if not c else '')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:400])); ev=g.evaluate; w=g.wait_for_timeout; shot=lambda n:g.screenshot(path=f'/tmp/k_{n}.png')
    def tap(s,n=0,t=400): g.locator(s).nth(n).tap(timeout=6000); w(t)
    g.goto('http://localhost:8123/game/'); g.wait_for_selector('.menu'); w(400); ev("()=>{HM.state.meta.marks=777;HM.state.meta.tips={asked:1,welcome:1};HM.UI.save();HM.UI.show('title')}"); w(300); shot('light')
    tap('.sidebtn'); tap('.modal .pri',0,200); w(2500); g.wait_for_selector('.menu'); w(900); ok('crossed',ev("HM.DARK")); ok('own save',ev("HM.state.meta.marks")==0); shot('title')
    ev("()=>{const m=HM.state.meta;m.tips={asked:1,welcome:1};m.marks=5000;HM.UI.save();HM.UI.show('pick')}"); w(700); shot('pick'); ok('no light words',ev("!/Fighter|Mage\\b|Assassin|Archer|Healer/.test(document.querySelector('#app').innerText)"),ev("document.querySelector('#app').innerText.match(/.{20}(Fighter|Mage\\b|Assassin|Archer|Healer).{20}/)")); tap('.tabs5 .btn',1); shot('pick2')
    ev("HM.UI.show('meta')"); w(900); shot('tree'); ev("HM.UI.treePick('minotaur_fa')"); w(300); shot('tree2')
    for i,(cls,sub,reg,st,foes,t) in enumerate([('fighter','gorger','moor',0,"[{id:'hound',slot:0},{id:'husk',slot:1},{id:'tarback',slot:2},{id:'crow',slot:3},{id:'drummer',slot:4},{id:'cinderling',slot:5}]",'combat'),('archer','gazer','chapel',1,"[{id:'abbess',slot:1}]",'boss'),('healer','sporecaller','orchard',2,"[{id:'palestag',slot:1}]",'boss'),('assassin','werewolf','orchard',2,"[{id:'glassstag',slot:0},{id:'grafted',slot:1},{id:'sapwitch',slot:4},{id:'petalwing',slot:3}]",'combat')]):
        ev("""([cls,sub,reg,st,l,t])=>{const R=HM.Run,r=R.create(cls,[],5+st,0,{}),P=[cls,...['fighter','mage','healer','archer','assassin'].filter(c=>c!==cls)].slice(0,5),S={fighter:['gargoyle','minotaur','gravelord'],mage:['plaguecaller','hellbinder','dreadseer'],healer:['necromancer','leechmother','idolmaker'],archer:['harpy','broodmother','bonebow'],assassin:['vampire','nightmare','ratking']};r.party=P.map((c,i)=>{const h=i?R.makeHero(new HM.Rng(7+i),c,22+st*14):r.party[0];h.lvl=22+st*14;h.id='hx'+i;HM.chooseSub(h,i?S[c][st]:sub);h.pts=20;R.autoSpend(h,new HM.Rng(3));return h});const f=[1,0,2],k=[4,3,5];r.party.forEach(h=>{h.slot=['fighter','assassin'].includes(h.cls)?f.shift():k.shift()});r.region=reg;r.stage=st;r.phase='room';r.room={type:t,seed:9,foes:{list:eval(l).map(f=>({threat:st*14+8,...f})),mul:{hp:2.5,dmg:.35}}};r.pos={id:'x',row:5};HM.state.run=r;HM.UI.closeSheet();HM.UI.show('fight')}""",[cls,sub,reg,st,foes,t]); w(700); g.locator('.act .btn.glow').click(); w(5200); shot(f'f{i}')
    ev("()=>{HM.UI.party('abilities')}"); w(500); shot('skills'); ev("HM.UI.closeSheet()"); ev("()=>{const r=HM.state.run,q=HM.Run.create('assassin',[],9,0,{});q.party=r.party.map((h,i)=>({...h,sub2:null,id:'h'+i+'abc'}));HM.state.run=q;q.party.forEach(h=>{h.lvl=12});HM.UI.show('map')}"); w(600); shot('map'); ev("HM.UI.codex()"); w(400); tap('.tabs.five .btn',1); shot('codex'); ok('run is kept',ev("!!HM.state.run")); ev("()=>{HM.UI.closeSheet();HM.UI.save()}")
    g.reload(); g.wait_for_selector('.menu'); w(700); ok('dark run after a reload',ev("HM.DARK&&!!HM.state.run&&HM.state.run.party.length===5")); tap('.sidebtn',0,200); w(2500); g.wait_for_selector('.menu'); w(600); ok('back in the light',ev("!HM.DARK&&HM.state.meta.marks===777&&!HM.state.run"))
    print('errors',E[:4],'bad',bad+len(E))
    from PIL import Image
    n=['light','title','pick','pick2','tree2','f0','f1','f2','f3','skills','map','codex']; o=Image.new('RGB',(440*6,956*2))
    for i,x in enumerate(n): o.paste(Image.open(f'/tmp/k_{x}.png').convert('RGB'),(i%6*440,i//6*956))
    o.save('/tmp/dark.png')
