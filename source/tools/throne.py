# throne.py [side]: pictures of edicts, regalia, ascent, a recruit choice, a cursed item, the defeat screen
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
side=sys.argv[1] if len(sys.argv)>1 else 'light';bad=[]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':440,'height':956},has_touch=True).new_page();g.on('pageerror',lambda e:bad.append(str(e)));g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu');I=[]
    def shot(ms=700): g.wait_for_timeout(ms);g.screenshot(path='/tmp/x.png');I.append(Image.open('/tmp/x.png').convert('RGB'))
    g.evaluate("""()=>{const m=HM.state.meta,R=HM.Run,K=Object.keys(HM.CLASSES);HM.set&&(HM.state.settings.tutorial=false);m.crowns=40;m.crownsAll=90;m.runs=5;m.asc={best:12,tries:3,week:HM.Ascent.week(),wbest:11};const r=R.create(K[0],[],7);r.won=1;const g=new HM.Rng(4);for(const c of [K[0],K[1],K[2],K[3],K[4]]){const h=R.makeHero(g,c,30,[]);r.party.push(h)}r.party.forEach((h,i)=>{h.slot=i;h.lvl=30;h.pts=15;let c;while(c=HM.needsChoice(h)){const o=R.options(r,h,c);if(!o.length)break;R.pick(r,h,c,o[0])}R.autoSpend(h,g)});HM.Ascent.enlist(r);window.__n=HM.Ascent.champions().length;HM.UI.show('throne',{tab:'ascent'})}""");print('champions',g.evaluate('window.__n'));shot()
    g.evaluate("HM.UI.show('throne',{tab:'regalia'})");shot();g.get_by_role('button',name='Order a piece').tap();shot();g.wait_for_timeout(600);g.locator('.modal .btn').first.tap();shot();print('crowns after order',g.evaluate('HM.state.meta.crowns'),g.evaluate('HM.state.meta.regBag.length'))
    g.evaluate("""()=>{document.querySelectorAll('.modal').forEach(m=>m.remove());const m=HM.state.meta,R=HM.Run,K=Object.keys(HM.CLASSES),r=R.create(K[0],[],9);r.debut=1;r.stats.rows=9;r.stats.best=9;HM.state.run=r;const g=new HM.Rng(5);const L=Object.keys(HM.ITEMS).filter(k=>HM.ITEMS[k].price).slice(0,2);r.room={type:'treasure',items:[]};HM.__c=L;r.phase='defeat';r.room={type:'combat',left:1};HM.UI.show('defeat')}""");shot()
    g.evaluate("HM.UI.show('title')");shot()
    code=g.evaluate("HM.Save.encode(HM.state).length");back=g.evaluate("(()=>{const c=HM.Save.encode(HM.state);localStorage.removeItem('hollowmarch.champions.'+HM.SIDE);const q=HM.Save.decode(c);HM.Save.replace(q);return HM.Ascent.champions().length})()");print('code',code,'champions after loading it',back)
    o=Image.new('RGB',(440*len(I),956));[o.paste(i,(440*n,0)) for n,i in enumerate(I)];o.save(f'/tmp/throne_{side}.png');print('errors',bad)
