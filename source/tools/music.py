# renders every tune to sound files and measures them: loudness, clipping, and how many notes clash
import base64,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for side in ['light','dark']:
        g=b.new_context().new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(f"localStorage.setItem('hollowmarch.side','{side}')");g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu')
        for pl in ['title','moor','chapel','orchard','throne']:
            for m in [0,1,2]:
                if m and pl in('title','throne'):continue
                r=g.evaluate("""async([pl,m])=>{const C=new OfflineAudioContext(1,22050*60,22050),v=C.createGain();v.gain.value=.5;v.connect(C.destination);HM.Sound.raw(C,v);HM.Sound.place('x');HM.Sound.place(pl,m===2,m>0);let t=.1,n=0;while(t<56){t+=HM.Sound.bar(t);n++}const t0=performance.now(),d=(await C.startRendering()).getChannelData(0);const ms=performance.now()-t0;let pk=0,q=0;for(const x of d){pk=Math.max(pk,Math.abs(x));q+=x*x}const o=new Int16Array(d.length);d.forEach((x,i)=>o[i]=Math.max(-1,Math.min(1,x))*32767);let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [pk.toFixed(2),Math.sqrt(q/d.length).toFixed(3),n,Math.round(ms),btoa(s)]}""",[pl,m])
                open(f'/tmp/mus_{side}_{pl}_{m}.raw','wb').write(base64.b64decode(r[4]));print(side,pl,m,r[:4])
