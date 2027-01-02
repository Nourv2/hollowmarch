import sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H=int(sys.argv[1]) if len(sys.argv)>1 else 440,int(sys.argv[2]) if len(sys.argv)>2 else 956
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    for side in ['light','dark']:
        g=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2).new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
        for k,(reg,ty,seed) in enumerate([('moor','combat',3),('chapel','combat',11),('orchard','boss',4),('moor','boss',5)]):
            g.evaluate("""([reg,ty,seed])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(seed),r=R.create(C[0],[],11,0,{});r.party=C.concat(C[2]).map((c,j)=>{const h=R.makeHero(q,c,30);h.sub=HM.CLASSES[c].subs[(j+seed)%4];h.slot=[2,7,1,6,8,3][j];h.ranks={};for(const k of HM.CLASSES[c].row.concat(HM.SUBS[h.sub].row))h.ranks[k]=2;return h});r.region=reg;r.stage=['moor','chapel','orchard'].indexOf(reg);r.phase='room';let best=null;for(let i=0;i<30;i++){const f=R.makeFoes(q,r,ty,9);if(!best||f.list.length>best.list.length)best=f}r.room={type:ty,seed:5,foes:best};HM.state.run=r;HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('fight')}""",[reg,ty,seed]);g.wait_for_timeout(700)
            if k==0:g.screenshot(path='/tmp/f.png');I.append(Image.open('/tmp/f.png').convert('RGB'))
            g.get_by_role('button',name='Start combat').click();g.wait_for_timeout(2600);g.screenshot(path='/tmp/f.png');I.append(Image.open('/tmp/f.png').convert('RGB'))
    w,h=I[0].size;o=Image.new('RGB',(w*5,h*2));[o.paste(x,(i%5*w,i//5*h)) for i,x in enumerate(I)];o=o.crop((0,0,w*5,h*2));o.resize((w*5//2,h)).save('/tmp/field.png')
