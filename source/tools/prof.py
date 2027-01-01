# where the time goes, at 1/4 CPU speed (roughly an older phone). usage: prof.py [label]
from playwright.sync_api import sync_playwright
import json,sys,collections
FR="""ms=>new Promise(d=>{const t=[],l=[];let p=performance.now(),e=p+ms;const f=n=>{t.push(n-p);p=n;n<e?requestAnimationFrame(f):d({fps:+(1000*t.length/ms).toFixed(0),worst:+Math.max(...t.slice(1)).toFixed(0),over33:t.filter(x=>x>34).length})};requestAnimationFrame(f)})"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True,is_mobile=True);g=c.new_page();s=c.new_cdp_session(g)
    s.send('Emulation.setCPUThrottlingRate',{'rate':4});E=[];g.on('pageerror',lambda e:E.append(str(e)))
    g.goto(''+__import__('os').environ.get('URL','http://localhost:8123/game/'));g.wait_for_function("window.HM&&HM.UI&&HM.UI.screen");print('boot ms',g.evaluate("[performance.timing.domContentLoadedEventEnd-performance.timing.navigationStart, Math.round(performance.now())]"))
    s.send('Profiler.enable')
    def prof(name,act,ms=3000):
        s.send('Profiler.start');t=g.evaluate("(()=>{const t=performance.now();"+act+";return Math.round(performance.now()-t)})()");fr=g.evaluate(FR,ms);r=s.send('Profiler.stop')['profile']
        n={x['id']:x for x in r['nodes']};self=collections.Counter();d=r['timeDeltas']
        for i,q in zip(r['samples'],d): f=n[i]['callFrame'];self[(f['functionName'] or 'anon')+'@'+f['url'].split('/')[-1]+':'+str(f['lineNumber']+1)]+=q/1000
        idle=sum(v for k,v in self.items() if k.startswith('(idle'));tot=sum(d)/1000
        print(f"\n## {name}: open {t}ms {fr} busy {100*(1-idle/tot):.0f}%");print('  '+', '.join(f"{k} {v:.0f}" for k,v in self.most_common(12) if not k.startswith('(idle')))
    g.evaluate("HM.state.meta.tips=new Proxy({},{get:()=>1});HM.state.meta.marks=9999;HM.state.meta.tree=Object.keys(HM.TREE||{}).slice(0,120)")
    prof('title',"HM.UI.show('title')");g.wait_for_timeout(5000);prof('tree',"HM.UI.show('meta')");prof('tree pan',"HM.UI.show('meta');let k=0;const q=setInterval(()=>{const c=HM.UI.treeCam&&HM.UI.treeCam();if(!c||k++>90)return clearInterval(q);c.x+=.05;HM.UI.treeDraw()},16)")
    g.evaluate("HM.state.meta.tree=[]")
    mk="""const R=HM.Run,r=HM.state.run=R.create('mage',[],7,0,{});for(const c of['fighter','healer','archer'])R.recruit?0:0;r.stage=2;r.region='orchard';"""
    prof('map',"const r=HM.state.run=HM.Run.create('mage',[],7,0,{alone:true});r.due=0;r.room=null;r.phase='map';HM.UI.show('map')")
    SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
    for st,cls in [(0,['gatewarden','rimecaller','nightglass','rainmaker','lampwarden']),(2,['bannerlord','cinderwright','powderhand','gravecaller','greenhand'])]:
        g.evaluate(SET,{'xp':5600,'stage':st,'room':'combat','seed':4,'cls':cls,'oaths':['crowd']});g.wait_for_timeout(2500);g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
        prof('fight start %d'%st,"document.querySelector('.act .pri').click()",700);prof('fight %d'%st,"0",4000)
        g.evaluate(SET,{'xp':5600,'stage':st,'room':'combat','seed':4,'cls':cls,'oaths':[]});g.wait_for_timeout(200);g.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    for k in ['syn','settings','oaths','pick','throne']:
        try: prof(k,"HM.UI.show('%s')"%k,700)
        except Exception as e: print(k,str(e)[:90])
    print(g.evaluate("[document.querySelectorAll('*').length,document.querySelectorAll('canvas').length,Math.round((performance.memory||{}).usedJSHeapSize/1e6)]"),E);b.close()
