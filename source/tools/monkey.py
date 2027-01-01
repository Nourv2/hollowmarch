# random taps through the whole game. args: side seconds seed
import sys,random,time
from playwright.sync_api import sync_playwright
side=sys.argv[1];T=float(sys.argv[2]);seed=int(sys.argv[3]);rnd=random.Random(seed);E={};seen={}
JS="""()=>{const m=[...document.querySelectorAll('.modal')].filter(x=>x.offsetParent!==null||x.getClientRects().length).pop();const o=[];const q=document.querySelectorAll('button,.node,[role=button],.slot,.card,.opt,input,select,[data-id]');let i=0;for(const e of q){e.dataset.mk=i++;const r=e.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth||e.disabled)continue;const x=Math.min(innerWidth-2,Math.max(1,r.left+r.width/2)),y=Math.min(innerHeight-2,Math.max(1,r.top+r.height/2));const h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||h.contains(e)))continue;o.push([x,y,(e.innerText||e.getAttribute('aria-label')||'').toString().slice(0,40)+' ~'+e.className])}
const t=document.body.innerText;const bad=(t.match(/.{0,40}(undefined|NaN|\\[object|Infinity|null\\b|\\{[a-z]\\}).{0,30}/)||[])[0]||'';const over=document.documentElement.scrollWidth>innerWidth+1;const S=HM.state,r=S.run;let inv='';if(r){if(r.gold<0||r.embers<0||!isFinite(r.gold))inv='money '+r.gold;const u=[...r.bag,...r.relics.filter(Boolean),...r.party.flatMap(h=>Object.values(h.gear).filter(Boolean))].map(i=>i.uid);if(new Set(u).size!==u.length)inv='duplicate item';const sl=r.party.map(h=>h.slot);if(new Set(sl).size!==sl.length)inv='two heroes in one slot';if(r.party.some(h=>h.pts<0))inv='negative points'}if(S.meta.marks<0||S.meta.crowns<0)inv='negative marks';return{o,bad,over,inv,scr:HM.UI.screen+(r?':'+r.phase:''),key:document.body.innerText.length}}"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},has_touch=True,is_mobile=True);g=c.new_page();log=[]
    def err(x): E.setdefault(x[:420],[0,log[-6:]])[0]+=1
    g.on('pageerror',lambda e:err('ERR '+str(e)+' '+(e.stack or '')[:330].replace('\n',' | ')));g.on('console',lambda m:err('CON '+m.text) if m.type=='error' else None)
    g.add_init_script(f"if(!localStorage.getItem('hollowmarch.side'))localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_timeout(1500)
    g.evaluate("()=>{const m=HM.state.meta;m.marks=%d;m.crowns=%d;m.night=%d;HM.state.settings.speed=4;HM.UI.save();HM.UI.show('title')}"%(rnd.choice([0,3000,40000]),rnd.choice([0,20]),rnd.choice([0,0,8,20])))
    DEEP='''([cls,st,sd])=>{const R=HM.Run,C=Object.keys(HM.CLASSES),r=R.create(C[cls],sd%4?Object.keys(HM.META).filter(k=>!HM.META[k].fork||k.endsWith('_fa')):[],sd,sd%3?0:12,{alone:sd%5===0}),q=new HM.Rng(sd);for(let i=1;i<5&&!r.alone;i++){const h=R.makeHero(q,C[(cls+i)%5],1);h.slot=[1,4,0,3,2][i];r.party.push(h)}r.party[0].slot=1;r.stage=st;r.region=HM.regionAfter(st)||r.region;r.gold=900;r.embers=150;for(const h of r.party)h.pts=8+st*12;for(let i=0;i<9;i++)r.bag.push(R.item(q,r,10+st*15));const z=R.clean(JSON.parse(JSON.stringify(r)));z.map=R.makeMap(q,z);z.pos=null;z.path=[];z.phase='map';z.room=null;R.giveXp(z,300*(st+1)**3);HM.state.run=z;HM.state.meta.tips={asked:1,welcome:1};HM.UI.save();HM.UI.show('map')}'''
    if len(sys.argv)>4:
        try: g.evaluate(DEEP,[seed%5,int(sys.argv[4]),seed])
        except Exception as e: print('DEEP',str(e)[:400])
    t=time.time();n=0
    while time.time()-t<T:
        n+=1
        try: s=g.evaluate(JS)
        except Exception as e: g.wait_for_timeout(600); continue
        seen[s['scr']]=seen.get(s['scr'],0)+1
        for k in('bad','inv'):
            if s[k]: err(k.upper()+' '+s['scr']+' '+s[k])
        if s['over']: err('OVERFLOW '+s['scr'])
        if s['scr']=='fight:room':
            try: g.evaluate("()=>{const b=HM.debug&&HM.debug.battle;if(b&&!b.over)for(const u of b.units)if(!u.dead){if(u.side===1)u.hp=Math.min(u.hp,u.S.hp*.04);else if(u.kind==='hero')u.hp=u.S.hp}}")
            except Exception as e: pass
            if rnd.random()<.75: g.wait_for_timeout(500);continue
        o=[x for x in s['o'] if 'dark side' not in x[2] and 'the light' not in x[2] and not ('eset' in x[2] and rnd.random()<.9) and not ('bandon' in x[2] and rnd.random()<.95)]
        pri=[x for x in o if any(w in x[2] for w in('Start','Continue','Next','Leave','Take','~node can',' pri','Claim','Collect','Confirm','On','Begin','New run'))]
        if not o: g.wait_for_timeout(200);continue
        x=rnd.choice(pri if pri and rnd.random()<.7 else o);log.append(s['scr']+'>'+x[2].replace('\n',' '))
        g.touchscreen.tap(x[0],x[1]);g.wait_for_timeout(rnd.choice([20,60,120,350]))
        if s['scr'].endswith('fight') and rnd.random()<.3:g.wait_for_timeout(1500)
        if rnd.random()<.02: g.evaluate("()=>{const r=HM.state.run;if(r&&HM.UI.screen==='map'){r.gold+=300;r.embers+=60;for(const h of r.party)h.hp=1}}")
        if rnd.random()<.004:
            a=g.evaluate("JSON.stringify([HM.state.run,HM.state.meta.marks])");g.evaluate("HM.UI.save()");a=g.evaluate("JSON.stringify([HM.state.run,HM.state.meta.marks])");g.reload();g.wait_for_timeout(900)
            z=g.evaluate("JSON.stringify([HM.state.run,HM.state.meta.marks])")
            if z!=a:
                i=next((i for i in range(min(len(a),len(z))) if a[i]!=z[i]),0);err('RELOAD CHANGED '+s['scr']+' WAS '+a[max(0,i-120):i+80]+' NOW '+z[max(0,i-20):i+80])
    print(side,seed,'taps',n,seen,'rows',g.evaluate("HM.state.run&&[HM.state.run.stage,HM.state.run.stats.rows]"))
    for k,v in E.items(): print(v[0],'x',k,'\n     ',v[1])
