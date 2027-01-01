# staged screenshots of v2. args: W H outdir dpr [names] [sat,sab]
import sys,os
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]);H=int(sys.argv[2]);O=sys.argv[3];D=float(sys.argv[4]) if len(sys.argv)>4 else 2;only=sys.argv[5].split(',') if len(sys.argv)>5 and sys.argv[5] else None;ins=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None;os.makedirs(O,exist_ok=True)
SETUP='''(o)=>{const r=new HM.Rng((o.seed||77)+5000),R=HM.Run;HM.state.meta.tips={words:1,welcome:1,tree:1};HM.state.meta.note='';HM.state.meta.tips.throne=1;HM.state.meta.tips.oaths=1;if(o.know){HM.state.meta.bonds=Object.keys(HM.BONDS).slice(0,o.know);HM.state.meta.reacts=Object.keys(HM.REACTIONS).slice(0,6);HM.state.meta.sets=Object.keys(HM.SETS).slice(0,2)}const tree=o.tree||Object.keys(HM.META).filter(k=>HM.META[k].sub);const C=o.cls||['gatewarden','rimecaller','nightglass','rainmaker','lampwarden'];
 const run=R.create(HM.SUBS[C[0]].cls,tree,o.seed||5,0,{oaths:o.oaths||[],throne:o.throne||[]});HM.state.run=run;run.party=[];C.forEach((s,i)=>{const h=R.makeHero(r,HM.SUBS[s].cls,1,run.party.map(h=>h.name));h.want=s;R.join(run,h)});
 run.stage=o.stage||0;run.region=HM.regionAfter(run.stage);if(run.stage)run.map=R.makeMap(r,run);R.giveXp(run,o.xp||0);
 run.party.forEach((h,i)=>{if(h.lvl>=10&&!o.nosub){HM.chooseSub(h,h.want);if(h.sub==='wildkeeper')h.pet=o.pet||'bear';R.sync(run,[h]);if(h.lvl>=15){const l=HM.CLASSES[h.cls].subs.filter(x=>x!==h.sub&&!HM.SUBS[x].pet);HM.chooseSub2(h,l[i%l.length]);R.sync(run,[h])}if(h.lvl>=20&&!o.nomast)HM.chooseMastery(h,HM.SUBS[h.sub].paths[i%2]);if(h.lvl>=30&&!o.nopin)HM.choosePin(h,HM.SUBS[h.sub].pins[i%2]);}delete h.want;if(!o.nospend)R.autoSpend(h,r);});
 for(let i=0;i<(o.items||18);i++)R.addItem(run,R.item(r,run,(run.stage*14)+6,{luck:2.5}));if(!o.noequip)R.equipBest(run);run.gold=140;run.embers=33;run.docPts=o.docs===undefined?2:o.docs;run.keepsakes=['stormlantern','dice','pipe'];
 const walk=n=>{for(let i=0;i<n;i++){if(run.phase!=='map')run.phase='map';const ids=R.reachable(run);run.pos={id:ids[0],row:run.map.nodes[ids[0]].row};run.path.push(ids[0]);}};walk(o.row||6);run.stats.rows=o.row||6;
 if(o.room){run.phase='room';run.room=R.makeRoom(r,run,o.room);if(o.ev)run.room.id=o.ev;}HM.UI.resume();return run.party.map(h=>h.name+h.lvl+(h.sub||''))}'''
X1=700;X2=2700;X3=5600
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=D,has_touch=True,is_mobile=W<500); pg=c.new_page()
    pg.on('console',lambda m:print('C',m.type,m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:print('E',e,(e.stack or '')[:500]))
    if ins: pg.route('**/style.css',lambda r:(lambda t:r.fulfill(body=t.replace('env(safe-area-inset-top, 0px)',f'{ins[0]}px').replace('env(safe-area-inset-bottom, 0px)',f'{ins[1]}px'),content_type='text/css'))(open('/home/claude/game/css/style.css').read()))
    pg.goto('http://localhost:8123/game/'); pg.wait_for_timeout(1400); pg.evaluate('HM.UI.block=()=>{}')
    def shot(n): pg.screenshot(path=f'{O}/{n}.png')
    def go(n,o=None,after=None,wait=500):
        if only and n not in only: return
        try:
            if o is not None: pg.evaluate(SETUP,o); pg.wait_for_timeout(wait)
            if after: after()
            shot(n)
        except Exception as e: print('FAIL',n,str(e)[:300])
    def tap(s,n=0): pg.locator(s).nth(n).tap(timeout=4000); pg.wait_for_timeout(350)
    def fight(t,extra=None):
        def f():
            tap('.act .pri'); pg.wait_for_timeout(t)
            if extra: extra()
        return f
    go('title'); go('pick',None,lambda:(pg.evaluate("HM.UI.show('pick')"),pg.wait_for_timeout(500),tap('.tabs5 .btn',3)))
    go('map',{'xp':X1,'row':4}); go('pre',{'xp':X1,'room':'combat','seed':3}); go('fight',{'xp':X1,'room':'combat','seed':3},fight(3000))
    go('boss1',{'xp':X1+300,'room':'boss','row':13},fight(5000)); go('fight2',{'xp':X2,'stage':1,'room':'combat','seed':12,'cls':['bloodreaver','skyrender','mirewright','wildkeeper','stonespeaker']},fight(5200)); go('boss2',{'xp':X2,'stage':1,'room':'boss','row':13,'cls':['bellbreaker','starkeeper','gloamtwin','longeye','dawnbringer']},fight(6000))
    go('fight3',{'xp':X3,'stage':2,'room':'combat','seed':4,'cls':['bannerlord','cinderwright','powderhand','moorgunner','greenhand']},fight(4200)); go('boss3',{'xp':X3,'stage':2,'room':'boss','row':13,'cls':['rustbreaker','hourwright','headsman','needler','shellbinder']},fight(8200)); go('deep',{'xp':9000,'stage':5,'room':'combat','seed':6,'cls':['swordhand','runeblade','bloodletter','runeshot','veinpriest']},fight(3000)); go('fight4',{'xp':X2,'stage':1,'room':'elite','seed':8,'row':9,'cls':['briarguard','gravecaller','veilstep','snarewright','fateseer']},fight(5000))
    go('chart',{'xp':X2,'stage':1,'room':'elite','seed':12,'cls':['bloodreaver','skyrender','mirewright','wildkeeper','stonespeaker']},fight(5200,lambda:tap('.fchip',1))); go('charthero',None,lambda:tap('.cr',0))
    go('result',{'xp':X2,'stage':1,'room':'combat','seed':13,'cls':['gatewarden','cinderwright','mirewright','rainmaker','lampwarden']},lambda:(pg.evaluate("()=>{const r=HM.state.run,b=HM.Run.startBattle(r);b.finishNow();HM.Run.endBattle(r,b);HM.UI.resume()}"),pg.wait_for_timeout(600)))
    go('abilities',{'xp':X1},lambda:tap('.pcard')); go('abilities20',{'xp':X2,'cls':['wildkeeper','rimecaller','nightglass','bloodreaver','lampwarden']},lambda:tap('.pcard')); go('gear',{'xp':X1,'noequip':1},lambda:(tap('.party .btn'),tap('.inv .it'))); go('bonds',{'xp':X1,'docs':0},lambda:tap('.party .btn',1)); go('team',{'xp':X1},lambda:tap('.party .btn',1)); go('stats',{'xp':X2},lambda:(tap('.pcard'),tap('.tabs .btn',3)))
    go('subclass',{'xp':X1,'nosub':1,'tree':[]},lambda:tap('.subl .opt',0)); go('subinfo',{'xp':X1,'nosub':1,'tree':[]},lambda:(tap('.subl .opt',0),tap('.subl .opt',0))); go('pet',{'xp':X1,'cls':['wildkeeper','rimecaller','nightglass','bloodreaver','lampwarden']},lambda:(pg.evaluate("()=>{HM.UI.petChoice(HM.state.run.party[0])}"),pg.wait_for_timeout(300))); go('mastery',{'xp':X2,'nomast':1},lambda:tap('.modal .opt',0))
    for rm in ['shop','heal','recruit','forge','treasure','keepsake','shrine','event']: go(rm,{'xp':X1,'room':rm,'cls':['gatewarden','rimecaller','wildkeeper'],'ev':'cards' if rm=='event' else None},(lambda:tap('.inv .it')) if rm=='forge' else None)
    go('region',{'xp':X1},lambda:(pg.evaluate("()=>{HM.Run.toRegion(HM.state.run);HM.UI.resume()}"),pg.wait_for_timeout(500)))
    def over(ph): return lambda:(pg.evaluate("(ph)=>{const r=HM.state.run,b=HM.Run.startBattle(r);b.finishNow();HM.Run.endBattle(r,b);r.phase=ph;r.won=ph==='victory';if(ph==='defeat')r.room={type:'over',report:b.report(),time:b.t};r.stats.bosses=1;r.stats.elites=2;HM.UI.resume()}",ph),pg.wait_for_timeout(600))
    go('victory',{'xp':X3,'stage':2,'room':'combat'},over('victory')); go('defeat',{'xp':X1,'room':'combat'},over('defeat'))
    TR="(ids)=>{HM.state.run=null;HM.state.meta.tips={words:1,welcome:1,tree:1};HM.state.meta.marks=150;HM.state.meta.tree=ids;HM.UI.show('meta')}"
    own=['root','t_gold1','t_reroll1','m_gate','m_c1','m_c3','m_u1','m_u1a','f_gate','f_c1']
    go('tree',None,lambda:(pg.evaluate(TR,own),pg.wait_for_timeout(300),tap('.tn',2),pg.wait_for_timeout(500))); go('treeout',None,lambda:(pg.evaluate(TR,own),pg.wait_for_timeout(300),tap('.tzoom .fchip',2),pg.wait_for_timeout(500)))
    go('synergies',None,lambda:(pg.evaluate("()=>{HM.UI.show('title');HM.UI.synergies()}"),pg.wait_for_timeout(400))); go('settings',None,lambda:(pg.evaluate("()=>{HM.UI.show('title');HM.UI.settings()}"),pg.wait_for_timeout(300))); go('codex',None,lambda:(pg.evaluate("()=>{HM.state.meta.seen=Object.keys(HM.ENEMIES);HM.UI.codex()}"),pg.wait_for_timeout(300)))
    TM="(o)=>{const m=HM.state.meta;HM.state.run=null;m.tips={words:1,welcome:1,tree:1,throne:1,oaths:1};Object.assign(m,o||{});HM.UI.show(o&&o.to||'title')}"
    ALL="Object.keys(HM.META).filter(k=>!HM.META[k].fork||k.endsWith('_fa'))"
    def meta(o,wait=500): pg.evaluate(TM,o); pg.wait_for_timeout(wait)
    go('throne0',None,lambda:meta({'to':'throne','crowns':0,'throne':[],'wins':0,'best':23})); go('throne1',None,lambda:(meta({'to':'throne','crowns':4,'wins':6,'throne':['rumours','keepbox','companion','secondoath','offhand','firstroad']}),tap('.flag',9)))
    go('pickoath',None,lambda:meta({'to':'pick','oaths':['glass','dry'],'throne':['secondoath','companion','firstroad','headstart','heirloom'],'heir':{'base':'glasseye','rar':2},'wins':3,'night':3,'runs':9,'best':42})); go('oaths',None,lambda:(meta({'to':'pick','oaths':['glass'],'throne':['secondoath'],'wins':1,'runs':5,'best':20}),tap('.oathp .btn',0))); go('daily',None,lambda:(meta({'to':'pick'}),tap('.oathp .btn',1)))
    def treeat(cls,pick=None): return lambda:(pg.evaluate("(a)=>{const m=HM.state.meta;HM.state.run=null;m.marks=900;m.tips={words:1,welcome:1,tree:1,throne:1,oaths:1};m.tree=['root','t_gold1','f_gate','f_c1','f_s1a','f_s1b','gatewarden_p1','gatewarden_p1.2','gatewarden_fa','f_c3','f_u1','f_u1b','f_bg'];HM.UI.show('meta');HM.UI.treeGo(a[0]);if(a[1])HM.UI.treePick(a[1])}",[cls,pick]),pg.wait_for_timeout(700))
    for k in ['fighter','mage','healer']: go('tree_'+k,None,treeat(k,{'fighter':'gatewarden_fb','mage':'cinderwright_ms','healer':None}[k]))
    go('tree_trunk',None,treeat('trunk','e_deep'))
    for t in ['Play','Graphics','Sound','Reading','Save']: go('set_'+t,None,lambda:(pg.evaluate("(t)=>{HM.UI.show('title');HM.UI.settings(t)}",t),pg.wait_for_timeout(300)))
    go('mapoath',{'xp':X1,'row':4,'oaths':['glass','kin']}); go('event2',{'xp':X1,'room':'event','ev':'library','throne':['rumours'],'cls':['gatewarden','rimecaller','nightglass']}); go('pin',{'xp':X3,'nopin':1},lambda:tap('.modal .opt',1)); go('abil30',{'xp':X3,'tree':['gatewarden_sk','gatewarden_fa','gatewarden_ms'],'throne':['borrowed','offhand','fourthrelic','sixth','newleaf']},lambda:(pg.evaluate("()=>{document.querySelectorAll('.modal').forEach(m=>m.remove());const r=HM.state.run;r.party.forEach(h=>{const k=HM.needsChoice(h);if(k)HM.Run.pick(r,h,k,HM.Run.options(r,h,k)[0])});HM.UI.party('abilities',r.party[0].id)}"),pg.wait_for_timeout(300)))
    go('gear4',{'xp':X2,'throne':['offhand','fourthrelic'],'tree':[]},lambda:(pg.evaluate("()=>{document.querySelectorAll('.modal').forEach(m=>m.remove());HM.UI.party('gear')}"),pg.wait_for_timeout(200),tap('.inv .it')))
    go('syn2',{'xp':X1,'know':7,'docs':0},lambda:tap('.party .btn',1)); go('recap',{'xp':X1,'room':'boss','row':12,'know':30,'oaths':['longnight']},lambda:(pg.evaluate("()=>{const r=HM.state.run;r.party.forEach(h=>{h.hp=.06;h.lvl=3});r.room.foes.list.forEach(f=>{f.threat=14});const b=HM.Run.startBattle(r);b.finishNow();HM.Run.endBattle(r,b);HM.UI.resume()}"),pg.wait_for_timeout(600)))
    go('below',{'xp':9000,'stage':2,'row':12,'throne':['millbelow'],'room':'combat'},lambda:(pg.evaluate("()=>{const r=HM.state.run;r.won=true;r.phase='victory';HM.Run.goBelow(r);HM.UI.resume()}"),pg.wait_for_timeout(500),tap('.act .pri'),pg.wait_for_timeout(5000)))
    go('win2',{'xp':X3,'stage':2,'room':'combat','oaths':['mortal','glass'],'throne':['millbelow','heirloom']},over('victory'))
    b.close()
