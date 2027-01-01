# every dark hero look standing in the real scenes: base forms, then subclasses
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script("localStorage.setItem('hollowmarch.side','dark')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
    C=g.evaluate("Object.keys(HM.CLASSES).map(c=>[c,[null,...HM.CLASSES[c].subs]])");ims=[]
    sets=[[(c,s[0]) for c,s in C]]+[[(c,s[i]) for c,s in C] for i in (1,2,3,4)]
    for i,S in enumerate(sets):
        for reg in (['moor','chapel','orchard'] if i==0 else [['moor','chapel','orchard'][i%3]] if 'q' in sys.argv else ['moor']):
            g.evaluate("""([S,reg,st])=>{const R=HM.Run,r=R.create(S[0][0],[],7,0,{}),q=new HM.Rng(5);r.party=S.map(([c,s],i)=>{const h=R.makeHero(q,c,20);h.sub=s;h.slot=[1,3,0,4,5][i];h.hp=1;return h});r.region=reg;r.stage=st;r.phase='room';r.room={type:'combat',seed:5,foes:{list:[{id:'hound',slot:0,threat:5},{id:'crow',slot:4,threat:5}],mul:{hp:1,dmg:1}}};HM.state.run=r;HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('fight')}""",[S,reg,['moor','chapel','orchard'].index(reg)]);g.wait_for_timeout(900);n=f'/tmp/l{len(ims)}.png';g.screenshot(path=n,clip={'x':0,'y':40,'width':440,'height':520});ims.append(Image.open(n).convert('RGB'))
    w,h=ims[0].size;k=4;o=Image.new('RGB',(w*k,h*((len(ims)+k-1)//k)))
    for i,x in enumerate(ims): o.paste(x,(i%k*w,i//k*h))
    o.resize((o.width*6//10,o.height*6//10)).save('/tmp/lineup.png')
