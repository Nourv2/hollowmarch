import json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
L=[x['p'] for x in json.load(open('/tmp/snap_light.json'))];K=[x['p'] for x in json.load(open('/tmp/snap_dark.json'))]
big=lambda l:[p for p in l if len(p['h'])==6]
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    def shot(g):
        n=f'/tmp/d{len(I)}.png';g.screenshot(path=n);I.append(Image.open(n).convert('RGB'))
    for side in ['light','dark']:
        g=b.new_context(viewport={'width':440,'height':956},device_scale_factor=2).new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' else None)
        a,c=big(L)[3],big(K)[4];a['won']=c['won']=1
        g.add_init_script("if(!localStorage.getItem('z')){localStorage.setItem('z',1);localStorage.setItem('hollowmarch.side','%s');localStorage.setItem('hollowmarch.best.light',%s);localStorage.setItem('hollowmarch.best.dark',%s)}"%(side,json.dumps(json.dumps(a)),json.dumps(json.dumps(c))))
        g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu');g.evaluate("()=>{HM.state.meta.tips={asked:1,welcome:1}}");g.wait_for_timeout(300);shot(g)
        g.get_by_role('button',name='Duel').click();g.wait_for_timeout(400);code=g.evaluate("p=>HM.Duel.encode(p)",big(K if side=='light' else L)[7]);g.get_by_role('button',name='Add a party').click();g.locator('textarea').fill('hello '+code);g.locator('.modal input').fill('Brother');g.wait_for_timeout(600);g.get_by_role('button',name='Add',exact=True).click();g.wait_for_timeout(700);shot(g)
        print(g.evaluate("[...document.querySelectorAll('.modal')].map(x=>x.textContent)"));g.get_by_role('button',name='Fight').first.click(timeout=3000);g.wait_for_timeout(600);g.get_by_role('button',name='Start duel').click();g.wait_for_timeout(5000);shot(g)
        g.evaluate("()=>{HM.state.settings.speed=4}");
        for _ in range(60):
            g.wait_for_timeout(500)
            if g.evaluate("!!HM.debug.battle.over"):break
        g.wait_for_timeout(500);shot(g);print(side,g.evaluate("[HM.debug.battle.over,HM.debug.battle.t,HM.state.meta.duels,HM.state.meta.other,HM.state.meta.crowns]"));g.get_by_role('button',name='Done').click();g.wait_for_timeout(300)
    w,h=I[0].size;o=Image.new('RGB',(w*4,h*2));[o.paste(x,(i%4*w,i//4*h)) for i,x in enumerate(I)];o.resize((w*2,h)).save('/tmp/duel.png')
