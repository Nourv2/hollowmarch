import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    for side in ['light','dark']:
        g=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2).new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
        for reg,ids in [('chapel',['choir','anchor','bellcrab','acolyte','siren']),('orchard',['palestag'])]:
            g.evaluate("""([reg,ids])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(4),r=R.create(C[0],[],11,0,{});r.party=C.map((c,j)=>{const h=R.makeHero(q,c,30);h.sub=HM.CLASSES[c].subs[(j+1)%4];h.slot=[2,7,1,6,8][j];return h});r.region=reg;r.stage=1;r.phase='room';r.room={type:ids.length>1?'combat':'boss',seed:5,foes:{list:ids.map((id,i)=>({id,slot:[2,1,3,7,6][i],threat:26})),mul:{hp:6,dmg:.2}}};HM.state.run=r;HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('fight')}""",[reg,ids]);g.wait_for_timeout(600);g.get_by_role('button',name='Start combat').click()
            for _ in range(200):
                g.wait_for_timeout(40)
                if g.evaluate("HM.debug.battle.units.filter(u=>u.wind&&u.wind.t/u.wind.of>.45).length"):break
            g.evaluate("()=>{const u=HM.debug.battle.units.find(u=>u.side);HM.debug.view.sel=u}");g.screenshot(path='/tmp/f.png');I.append(Image.open('/tmp/f.png').convert('RGB'))
        v=g.evaluate("()=>{const c=document.querySelector('.fight canvas').getBoundingClientRect(),v=HM.debug.view,u=HM.debug.battle.units.find(u=>u.side),p=v.vu(u);return [c.left+p.x*v.k,c.top+(p.y-25)*v.k]}");g.mouse.click(*v);g.wait_for_timeout(300);g.screenshot(path='/tmp/f.png');I.append(Image.open('/tmp/f.png').convert('RGB'))
    w,h=I[0].size;o=Image.new('RGB',(w*6,h));[o.paste(x,(i*w,0)) for i,x in enumerate(I)];o.resize((w*3,h//2)).save('/tmp/wind.png')
