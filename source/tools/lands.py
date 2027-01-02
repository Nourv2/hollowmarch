# lands.py side : the region choice, the map, a crowded fight and the boss in every new place
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
side=sys.argv[1];I=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None);g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
    SET="""([reg,st,type])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),q=new HM.Rng(11+st),r=R.create(C[0],[],7,0,{});r.party=C.concat(C[1]).map((c,i)=>{const h=R.makeHero(q,c,20+st*6);h.sub=HM.CLASSES[c].subs[(st+i)%4];h.slot=[1,3,5,6,8,2][i];h.pts=12;h.hp=1;return h});r.party.forEach(h=>R.autoSpend(h,q));r.region=reg;r.stage=st;HM.state.run=r;HM.state.settings.tutorial=false;HM.state.meta.tips={asked:1,welcome:1};if(type==='map'){r.map=R.makeMap(q,r);r.phase='map';HM.UI.show('map');return}if(type==='region'){r.stats.rows=14;R.toRegion(r);HM.UI.show('region');return}r.phase='room';let f;for(let i=0;i<60;i++){f=R.makeFoes(q,r,type==='boss'?'boss':'combat',10);if(type==='boss'||f.list.length>8)break}r.room={type:type==='boss'?'boss':'combat',seed:5,foes:f};HM.UI.show('fight')}"""
    def shot(): g.screenshot(path='/tmp/x.png');I.append(Image.open('/tmp/x.png').convert('RGB'))
    g.evaluate(SET,['moor',0,'region']);g.wait_for_timeout(900);shot()
    for i,r in enumerate(['salt','undermill','fallen']):
        g.evaluate(SET,[r,i,'map']);g.wait_for_timeout(700);shot()
        for t in ['combat','boss']:
            g.evaluate(SET,[r,i,t]);g.wait_for_timeout(700);g.get_by_role('button',name='Start combat').tap();g.wait_for_timeout(4200 if t=='combat' else 3600);shot()
    b.close()
w,h=I[0].size;k=5;o=Image.new('RGB',(w*k//3,h*2//3))
for i,x in enumerate(I): o.paste(x.resize((w//3,h//3),Image.LANCZOS),(i%k*w//3,i//k*h//3))
o.save(f'/tmp/lands_{side}.png')
I[2].crop((0,150,1320,1900)).resize((880,1166)).save(f'/tmp/crowd_{side}.png')
