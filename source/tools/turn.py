# the place turning halfway through a boss, on both sides
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    for side in ['dark','light']:
        g=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2).new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None);g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
        for i,reg in enumerate(['moor','chapel','orchard']):
            g.evaluate("""([reg,i])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(5),r=R.create(C[0],[],11,0,{});r.party=C.map((c,j)=>{const h=R.makeHero(q,c,40);h.sub=HM.CLASSES[c].subs[j%4];h.slot=[1,3,0,4,5][j];h.ranks={};for(const k of HM.CLASSES[c].row.concat(HM.SUBS[h.sub].row))h.ranks[k]=3;return h});r.region=reg;r.stage=i;r.phase='room';r.room={type:'boss',seed:5,foes:R.makeFoes(q,r,'boss',13)};HM.state.run=r;HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('fight')}""",[reg,i]);g.wait_for_timeout(500);g.get_by_role('button',name='Start combat').click();g.wait_for_timeout(1500)
            g.evaluate("()=>{for(const u of HM.debug.battle.units){if(u.boss)u.hp=u.S.hp*.505;if(!u.side)u.hp=u.S.hp}}");g.wait_for_timeout(3600);n=f'/tmp/t{len(I)}.png';g.screenshot(path=n,clip={'x':0,'y':40,'width':440,'height':560});I.append(Image.open(n).convert('RGB'));print(side,reg,g.evaluate("[HM.debug.battle.turned,HM.debug.view.sceneId]"))
    w,h=I[0].size;o=Image.new('RGB',(w*3,h*2));[o.paste(x,(i%3*w,i//3*h)) for i,x in enumerate(I)];o.resize((w*3*2//3,h*2*2//3)).save('/tmp/turn.png')
