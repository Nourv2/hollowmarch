# full-strength playthrough with real taps. args: seed W H [full] [seconds]
import sys,json,time,random
from playwright.sync_api import sync_playwright
seed=int(sys.argv[1]);random.seed(seed);W,H=int(sys.argv[2]),int(sys.argv[3]);late=len(sys.argv)>4 and sys.argv[4]=='late';full=late or len(sys.argv)>4 and sys.argv[4]=='full';LIM=int(sys.argv[5]) if len(sys.argv)>5 else 500
errs=[];seen={};log=[]
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400]))
    def boot(): pg.goto('http://localhost:8123/game/'); (pg.wait_for_selector('.menu'),pg.evaluate('HM.UI.block=()=>{}'),pg.wait_for_timeout(380))
    boot()
    if full: pg.evaluate("()=>{HM.state.meta.tree=Object.keys(HM.META).filter(k=>!HM.META[k].fork||k.endsWith('_fa'));HM.state.meta.throne=Object.keys(HM.THRONE);HM.state.meta.runs=9;HM.state.meta.wins=3;HM.state.meta.tips={oaths:1,throne:1};HM.UI.save()}")
    st=lambda:pg.evaluate("()=>{const r=HM.state.run;return r?{phase:r.phase,type:r.room&&r.room.type,stage:r.stage,row:r.pos&&r.pos.row,party:r.party.length,lv:r.party.map(h=>h.lvl),sub:r.party.map(h=>h.sub),mast:r.party.map(h=>h.mast),sc:HM.UI.screen}:{sc:HM.UI.screen}}")
    def tap(s,n=0): pg.locator(s).nth(n).tap(timeout=5000); pg.wait_for_timeout(90)
    def n(s): return pg.locator(s).count()
    tap('text=New run'); tap('.tabs5 .btn',seed%5)
    tap('.oathp .btn',0); ok=pg.locator('.opt.oath:not(:disabled)'); tap('.opt.oath:not(:disabled)',random.randrange(ok.count())); tap('.sheet .rfoot .pri'); log.append('oaths '+pg.evaluate("[...document.querySelectorAll('.oathp .oi .hd')].map(e=>e.textContent).join()")); tap('.rfoot .pri') 
    if n('.modal'): tap('.modal .btn',-1)
    if late: # a strong party near the end of region 2; level choices still open. enemies untouched
        SET=open('/home/claude/tools/stage.py').read().split("SETUP='''")[1].split("'''")[0]
        C=[['gatewarden','rimecaller','nightglass','wildkeeper','lampwarden'],['bannerlord','hourwright','bloodletter','runeshot','veinpriest'],['rustbreaker','skyrender','mirewright','wildkeeper','greenhand']][seed%3]
        pg.evaluate(SET,{'xp':4300,'stage':1,'row':12,'cls':C,'nosub':1,'nomast':1,'seed':seed,'items':70,'docs':8})
    reloads=0; t0=time.time(); fights=0; best=''
    while time.time()-t0<LIM:
        s=st()
        if s['sc'] in('title','meta'): break
        if s['sc']=='defeat': log.append('defeat '+json.dumps(s)); tap('.rbody .btn.pri'); log.append('tree opened, marks '+pg.locator('.top .cur').inner_text()); break
        if s['sc']=='victory': log.append('VICTORY'); tap('.rfoot .pri'); seen['victory']=1; continue
        if n('.modal'):
            if n('.modal .subl'): o='.modal .subl .opt:not(.locked)'; tap(o,random.randrange(n(o))); tap('.modal .btn.pri',-1); seen['subclass']=seen.get('subclass',0)+1; continue
            if n('.modal .petc'): tap('.modal .petc',random.randrange(6)); tap('.modal .btn.pri',-1); seen['pet']=1; continue
            if n('.modal .opt'):
                k=pg.locator('.modal h3').first.inner_text().split(': ')[-1]; tap('.modal .opt',random.randrange(n('.modal .opt'))); tap('.modal .btn.pri'); seen[k]=seen.get(k,0)+1; continue
            tap('.modal .btn',-1); continue
        if s['sc']=='map':
            if n('.pcard .dot'):
                tap('.pcard:has(.dot)')
                if n('.modal'): continue
                if n('.sheet .btn.glow'): tap('.sheet .btn.glow'); continue
                for _ in range(3):
                    if n('.detail .btn.pri:not(:disabled)') and random.random()<.6: tap('.detail .btn.pri')
                    elif n('.abs .ab'): tap('.abs .ab',random.randrange(n('.abs .ab')))
                if n('text=Spend for me'): tap('text=Spend for me')
                tap('.tabs .btn',1)
                if n('.inv .it'): tap('.inv .it')
                if pg.locator('text=Equip best for all').is_enabled(): tap('text=Equip best for all')
                tap('.tabs .btn',random.choice([2,3])); tap('.tabs .btn',4)
                for d in range(25):
                    if not n('.detail .btn.pri:not(:disabled)') or d>24: break
                    tap('.detail .btn.pri'); tap('.body .it',random.randrange(n('.body .it')))
                tap('.sheet .iconbtn')
            if n('.modal'): continue
            can=pg.locator('.node.can'); ids=[can.nth(i).get_attribute('aria-label').split(',')[0] for i in range(can.count())]
            pr={'Recruit':-9 if s['party']<5 else 5,'Campfire':-3,'Elite':4 if s['stage']==0 else 1}; k=min(range(len(ids)),key=lambda i:(pr.get(ids[i],0)+min(3,seen.get(ids[i],0))*.5,random.random())); seen[ids[k]]=seen.get(ids[k],0)+1; tap('.node.can',k); continue
        if s['sc']=='fight':
            fights+=1; seen['second life']=seen.get('second life',0)+pg.evaluate('HM.state.run.room.again?1:0')
            if fights==2:
                a=pg.evaluate("HM.state.run.party.map(h=>h.slot).join()"); q=pg.evaluate("()=>{const v=HM.debug.view,r=v.c.getBoundingClientRect(),u=v.battle.units[0],q=v.slotPos(0,u.slot),z=v.slotPos(0,u.slot===0?2:0);return [q[0]*v.k+r.left,(q[1]-15)*v.k+r.top,z[0]*v.k+r.left,(z[1]-15)*v.k+r.top]}")
                pg.mouse.move(q[0],q[1]); pg.mouse.down(); pg.mouse.move((q[0]+q[2])/2,(q[1]+q[3])/2); pg.mouse.move(q[2],q[3]); pg.mouse.up(); pg.wait_for_timeout(150); log.append('drag '+a+' -> '+pg.evaluate("HM.state.run.party.map(h=>h.slot).join()"))
            tap('.act .pri')
            while pg.locator('.fchip').nth(0).inner_text().strip()!='x4': tap('.fchip')
            if fights%4==1:
                tap('.fchip',1); pg.wait_for_timeout(300); 
                if n('.cr'): tap('.ctab',random.randrange(4)); seen['chart']=1
            if fights==3:
                tap('.fchip',2); t1=pg.evaluate("HM.debug.battle.t"); pg.wait_for_timeout(500); log.append('pause holds '+str(t1==pg.evaluate("HM.debug.battle.t"))); tap('.fchip',2)
            pg.wait_for_function("HM.UI.screen!=='fight'||document.querySelector('.act .pri')",timeout=160000); pg.wait_for_timeout(150); continue
        if s['sc']=='region': seen['region']=seen.get('region',0)+1; tap('.rbody .item',random.randrange(3)); tap('.rfoot .pri'); continue
        if s['sc']=='room':
            t=s['type']
            if reloads<6 and random.random()<.2:
                a=pg.evaluate("JSON.stringify(HM.state.run)"); boot(); tap('.menu .btn'); q=pg.evaluate("JSON.stringify(HM.state.run)"); same=json.loads(a)==json.loads(q); reloads+=1; log.append(f'reload in {t}: same={same}')
                if not same: A,B=json.loads(a),json.loads(q); log.append(str([k for k in A if A.get(k)!=B.get(k)]))
                continue
            if t=='shop' and n('.rbody .item:not(:disabled):has(.it):has(.cost:not(.no))'): tap('.rbody .item:not(:disabled):has(.it):has(.cost:not(.no))')
            if n('.modal .btn.pri:not(:disabled)'): tap('.modal .btn.pri')
            if n('.modal'): tap('.modal .btn',0)
            if t=='event' and n('.rbody .opt:not(:disabled)'): tap('.rbody .opt:not(:disabled)'); continue
            if t=='heal' and full and n('text=Everyone recovers 45%'): tap('.rbody .item',0); continue
            if t=='heal' and not full and n('text=Everyone recovers 45%'): tap('.rbody .item',0); tap('.rfoot .btn',-1); continue
            if t=='point' and n('.rbody .item'): tap('.rbody .item'); tap('.sheet .iconbtn'); continue
            if t=='forge' and full and n('.rbody .opt:not(:disabled)'): tap('.rbody .opt:not(:disabled)'); continue
            if t=='forge' and n('.rbody .it') and not n('.rbody .opt') and not n('.rfoot .pri'):
                tap('.rbody .it')
                if n('.rbody .opt:not(:disabled)'): tap('.rbody .opt:not(:disabled)'); continue
                tap('.rfoot .btn',-1); continue
            if t=='shrine': tap('.rbody .item')
            if t=='recruit' and s['party']>=5: tap('.rfoot .ghost',-1); continue
            tap('.rfoot .btn',-1); continue
    log.append('end '+json.dumps(st())); print('SEED',seed,W,H,'\n'.join(log)); print('rooms',seen,'fights',fights,'sec',int(time.time()-t0)); print('ERRORS',errs); b.close()
