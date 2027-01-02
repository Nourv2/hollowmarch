import sys,json
from playwright.sync_api import sync_playwright
from PIL import Image
L=[x['p'] for x in json.load(open('/tmp/snap_light.json')) if x['st']>=3][:3]
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    g=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2).new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' else None)
    def s(): g.wait_for_timeout(500);g.screenshot(path='/tmp/f.png');I.append(Image.open('/tmp/f.png').convert('RGB'))
    for c in L:c['won']=1;c['id']=c['h'][0]['n']
    g.add_init_script("localStorage.getItem('z')||(localStorage.setItem('z',1),localStorage.setItem('hollowmarch.champions.light',%s))"%json.dumps(json.dumps(L)));g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
    g.evaluate("""()=>{const m=HM.state.meta,r=new HM.Rng(5);m.tips={asked:1,welcome:1};m.crowns=14;m.crownsAll=40;m.throne=['rumours','keepbox'];m.edicts={glass:2,echo:1};m.sworn=['glass'];m.asc={best:12,tries:3,week:0,wbest:0};m.dust=90;for(let i=0;i<9;i++)m.regBag.push(HM.rollReg(r,8+i,15));for(let i=0;i<5;i++)HM.Regalia.wear(m,m.regBag[0].u);HM.UI.save();HM.UI.show('throne')}""");s()
    for t in ['Edicts','Regalia','Ascent']:g.get_by_role('button',name=t,exact=True).click();s()
    g.evaluate("HM.UI.show('throne',{tab:'regalia'})");g.wait_for_timeout(400);g.locator('.regs1').first.click();s();g.get_by_role('button',name='Close').last.click()
    g.evaluate("HM.UI.show('throne',{tab:'ascent'})");g.wait_for_timeout(500)
    for _ in range(9):g.get_by_role('button',name='Lower').click();g.wait_for_timeout(60)
    g.get_by_role('button',name='Climb floor').click()
    for k in range(3):
        g.wait_for_timeout(700);g.evaluate("HM.state.settings.speed=4");g.get_by_role('button',name='Start combat').click();
        if k==0:g.wait_for_timeout(900);s()
        for _ in range(150):
            g.wait_for_timeout(200)
            if g.evaluate("!!HM.debug.battle.over"):break
        print(k,g.evaluate("[HM.debug.battle.over,HM.debug.battle.t]"));s()
        if k<2 and g.locator('.upanel .item').count():g.wait_for_timeout(400);g.locator('.upanel .item').first.click()
        else:break
    g.reload();g.wait_for_selector('.menu');print(g.evaluate("JSON.stringify([HM.state.meta.asc,HM.state.meta.crownsAll,HM.state.meta.regBag.length,Object.keys(HM.state.meta.reg),HM.state.meta.edicts])"))
    w,h=I[0].size;n=len(I);k=5;o=Image.new('RGB',(w*k,h*((n+k-1)//k)));[o.paste(x,(i%k*w,i//k*h)) for i,x in enumerate(I)];o.resize((o.width//2,o.height//2)).save('/tmp/reign.png')
