# draws the pictures of the first screen out of the games' own art: two scenes, two bands, two titles
import base64
from playwright.sync_api import sync_playwright
LOGO=open('/home/claude/game/js/logo.js').read()
a=LOGO.index('const L = {');b=LOGO.index('const BONE')
JS="""()=>{const out={};const url=c=>c.toDataURL('image/png').split(',')[1];const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
for(const [n,id] of [['hm','moor'],['lm','fallen']]){const W=232,H=232,s=HM.scene(id,W,H,128);HM.air(s,true,true);const c=mk(W,H),g=c.getContext('2d');HM.drawScene(g,s,2,false,{detail:2,move:true,fog:true,light:true,flash:0});HM.drawFront(g,s,2,false);out[n+'-scene']=url(c)}
const bands={hm:['healer','mystic','archer','rogue','fighter'],lm:['dawnbringer','gazer','stormhag','werewolf','gatewarden']};
for(const n in bands){const P=bands[n].map(l=>['idle0','idle1','idle2','idle3','idle4','idle5'].map(p=>HM.sprite(l,p,{rim:n==='hm'?'#ff9258':'#9fe8ff'}))),w=64,h=64,c=mk(w*6,h*5),g=c.getContext('2d');P.forEach((r,y)=>r.forEach((s,x)=>g.drawImage(s,x*w+32-s.cx,y*h+60-s.feet)));out[n+'-band']=url(c)}
"""+LOGO[a:b].replace("C: [13,","T: [13, [[0, 0], [13, 1], [13, 6], [9, 5], [9, 21], [4, 22], [4, 5], [0, 6]]], E: [12, [[0, 0], [11, 0], [12, 5], [5, 4], [5, 9], [10, 9], [10, 13], [5, 13], [5, 18], [12, 17], [11, 22], [0, 22]]], N: [15, [[0, 22], [0, 0], [4, 0], [10, 12], [10, 0], [15, 1], [15, 22], [11, 21], [5, 10], [5, 21]]], G: [14, [[13, 2], [12, 7], [9, 5], [6, 4], [4.5, 8], [4.5, 14], [6, 18], [9, 17], [9, 14], [7, 14], [7, 10], [14, 10], [14, 20], [8, 22], [3, 21], [0, 16], [0, 6], [3, 1], [8, 0]]], C: [13,")+"""
const logo=(txt,BONE,CRACK,moon)=>{const H=34,W=230,P=new HM.Paint(W,H);let x=3;const y=6;txt.split('').forEach((ch,i)=>{if(ch===' '){x+=8;return}const dy=i===0||i===txt.length-1?-2:0;if(ch==='O'){P.ell(x+7,y+11+dy,7,11,BONE,{r:4});for(let v=-6;v<=6;v++)for(let u=-3;u<=3;u++)if((u/3)**2+(v/6.4)**2<=1)P.erase(x+7+u,y+11+v+dy);if(i===moon)for(let v=-12;v<12;v++){const u=Math.round(3+v*.28+Math.sin(v*1.3)*1.2);P.erase(x+7+u,y+11+v);if(Math.abs(v)<11&&Math.hypot(u/7,v/11)<1&&Math.hypot(u/3.3,v/6.8)>1)P.px(x+7+u,y+11+v,CRACK,v%3?3:4)}x+=15;return}const [w,poly,hole]=L[ch];P.poly(poly.map(([a,b])=>[x+a,y+b+dy]),BONE,{r:3,grad:.5});if(hole){const t=new HM.Paint(W,H);t.poly(hole.map(([a,b])=>[x+a,y+b+dy]),BONE);t.m.forEach((m,k)=>{if(m)P.m[k]=null})}x+=w+1.4});for(let i=0;i<60;i++)P.shift((i*37)%(W-2),19+(i*13)%9,-1);const c=P.canvas(),o=mk(Math.ceil(x)+3,H);o.getContext('2d').drawImage(c,0,0);return o};
out['hm-logo']=url(logo('HOLLOWMARCH','bone','cyan',1));out['lm-logo']=url(logo('THE LONG MARCH','bone','cyan',5));return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('http://localhost:8123/idle/out/index.html');g.wait_for_timeout(1500)
    for k,v in g.evaluate(JS).items():open(f'/home/claude/pwa/menu/{k}.png','wb').write(base64.b64decode(v))
    b.close()
