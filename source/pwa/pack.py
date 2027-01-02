import os,shutil,json,time,re,zipfile
import subprocess;subprocess.run(['python3','/home/claude/build/build.py'],check=True);G='/home/claude/out/site';D='/home/claude/pwa/site';shutil.rmtree(D,ignore_errors=True)
shutil.copytree(G,D,ignore=shutil.ignore_patterns('js','css'))
for f in('manifest.json','icon-180.png','icon-192.png','icon-512.png','app.js','awake.mp4'):shutil.copy(f'/home/claude/pwa/{f}',D)
shutil.copytree('/home/claude/pwa/fonts',D+'/fonts')
import base64
from datetime import datetime;from zoneinfo import ZoneInfo;n=datetime.now(ZoneInfo('Europe/Madrid'))
face=lambda n,w,f:f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(fonts/{f}) format('woff2')}}\n"
FONTS=face('Jersey 10',400,'jersey-10-latin-400-normal.woff2')+''.join(face('Alegreya Sans',w,f'alegreya-sans-latin-{w}-normal.woff2') for w in(400,500,700))
# index.html is the first screen (menu.html); it loads hollowmarch.js or march.js into itself
open(D+'/index.html','w').write(open('/home/claude/pwa/menu.html').read().replace('__FONTS__',FONTS).replace('__B__',n.strftime('%-d %b %Y, %H:%M')))
shutil.copytree('/home/claude/pwa/menu',D+'/menu')
subprocess.run(['python3','/home/claude/idle/build.py'],check=True)
for f in('march.js','march.css'):shutil.copy('/home/claude/idle/out/'+f,D)
c=D+'/hollowmarch.css';t=open(c).read()
open(c,'w').write(FONTS+t)
fs=sorted(os.path.relpath(os.path.join(r,f),D) for r,_,n in os.walk(D) for f in n)
sw=open('/home/claude/pwa/sw.js').read().replace('__V__',str(int(time.time()))).replace('__FILES__',json.dumps(['./']+fs))
open(D+'/sw.js','w').write(sw)
z='/home/claude/out/hollowmarch-home-screen.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as a:
    for f in fs+['sw.js']:a.write(os.path.join(D,f),f)
print(z,os.path.getsize(z),len(fs)+1)
