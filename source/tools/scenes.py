# scenes.py side out [scene,...] : each scene as the fight shows it
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
side,out=sys.argv[1],sys.argv[2];want=sys.argv[3].split(',') if len(sys.argv)>3 else None
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu');ims=[]
    for i,(reg,st) in enumerate([('moor',0),('chapel',1),('orchard',2),('moor',3),('chapel',4),('orchard',5),('salt',0),('undermill',1),('fallen',2),('salt',3),('undermill',4),('fallen',5)]):
        if want and str(i) not in want: continue
        g.evaluate("""([reg,st])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(5),r=R.create(C[0],[],7,0,{});r.party=C.slice(0,5).map((c,i)=>{const h=R.makeHero(q,c,20);h.sub=HM.CLASSES[c].subs[st%4];h.slot=[1,3,0,4,5][i];h.hp=1;return h});r.region=reg;r.stage=st;r.phase='room';r.room={type:'combat',seed:5,foes:R.makeFoes(q,r,'combat',6)};HM.state.run=r;HM.state.meta.tips={asked:1,welcome:1};HM.UI.show('fight')}""",[reg,st]);g.wait_for_timeout(1100);n=f'/tmp/s{i}.png';g.screenshot(path=n,clip={'x':0,'y':50,'width':440,'height':505});ims.append(Image.open(n).convert('RGB'))
    w,h=ims[0].size;k=min(3,len(ims));o=Image.new('RGB',(w*k,h*((len(ims)+k-1)//k)))
    for i,x in enumerate(ims): o.paste(x,(i%k*w,i//k*h))
    f=min(1,2000/o.width);o.resize((int(o.width*f),int(o.height*f)),Image.LANCZOS).save(out)
