# the new bosses, squads and an elite with two powers, drawn in a fight
from playwright.sync_api import sync_playwright
SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':440,'height':956}); E=[]; pg.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); pg.goto('http://localhost:8123/game/'); pg.wait_for_selector('.menu'); pg.wait_for_timeout(300)
    F=[('moor',0,"[{id:'houndmother',slot:1}]",'boss'),('chapel',1,"[{id:'choirmaster',slot:1}]",'boss'),('orchard',2,"[{id:'palestag',slot:1}]",'boss'),('moor',3,"[{id:'colossus',slot:1,elite:'growing',elite2:'volatile'},{id:'reaper',slot:0},{id:'emptysaint',slot:4},{id:'powder',slot:3},{id:'drummer',slot:5}]",'elite'),('orchard',2,"[{id:'stalker',slot:0},{id:'warden',slot:1},{id:'rotpod',slot:2},{id:'digger',slot:3},{id:'siren',slot:4}]",'combat'),('chapel',1,"[{id:'spinecrab',slot:0},{id:'mound',slot:1},{id:'bellcrab',slot:2},{id:'acolyte',slot:4}]",'combat')]
    for i,(reg,st,l,t) in enumerate(F):
        pg.evaluate("""([reg,st,l,t])=>{const r=HM.Run.create('fighter',[],5+st,0,{});r.region=reg;r.stage=st;const q=HM.Run;for(const c of ['mage','healer','archer'])r.party.push(Object.assign(q.makeHero(new HM.Rng(7),c,20+st*14),{slot:3+r.party.length%3}));r.party[0].lvl=20+st*14;r.party.forEach((h,i)=>{h.slot=[1,3,4,5][i];h.id='hx'+i});HM.state.meta.tips={asked:1,welcome:1};r.phase='room';r.room={type:t,seed:9,foes:{list:eval(l).map(f=>({threat:st*14+5,...f})),mul:{hp:1.6,dmg:.4},...(t==='combat'?{squad:reg==='chapel'?'wall':'grove'}:{})}};r.pos={id:'x',row:5};HM.state.run=r;HM.UI.closeSheet();HM.UI.show('fight')}""",[reg,st,l,t]); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/b{i}a.png'); pg.locator('.act .btn.glow').click(); pg.wait_for_timeout(5200); pg.screenshot(path=f'/tmp/b{i}.png')
    print('errors',E[:3])
    from PIL import Image
    o=Image.new('RGB',(1320,1200))
    for i in range(6): o.paste(Image.open(f'/tmp/b{i}.png').convert('RGB').crop((0,0,440,600)),(i%3*440,i//3*600))
    o.save('/tmp/bosses.png')
