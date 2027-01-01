import os,shutil,json,time,re,zipfile
import subprocess;subprocess.run(['python3','/home/claude/build/build.py'],check=True);G='/home/claude/out/site';D='/home/claude/pwa/site';shutil.rmtree(D,ignore_errors=True)
shutil.copytree(G,D,ignore=shutil.ignore_patterns('js','css'))
for f in('manifest.json','icon-180.png','icon-192.png','icon-512.png','app.js'):shutil.copy(f'/home/claude/pwa/{f}',D)
shutil.copytree('/home/claude/pwa/fonts',D+'/fonts')
p=D+'/index.html';s=open(p).read()
s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
s=s.replace('</head>','''<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Hollowmarch">
</head>''').replace('</body>','<script src="app.js"></script>\n</body>')
s=re.sub(r'<link[^>]*fonts\.(googleapis|gstatic)[^>]*>\n?','',s)
open(p,'w').write(s)
c=D+'/hollowmarch.css';t=open(c).read()
face=lambda n,w,f:f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(fonts/{f}) format('woff2')}}\n"
open(c,'w').write(face('Jersey 10',400,'jersey-10-latin-400-normal.woff2')+''.join(face('Alegreya Sans',w,f'alegreya-sans-latin-{w}-normal.woff2') for w in(400,500,700))+t)
fs=sorted(os.path.relpath(os.path.join(r,f),D) for r,_,n in os.walk(D) for f in n)
sw=open('/home/claude/pwa/sw.js').read().replace('__V__',str(int(time.time()))).replace('__FILES__',json.dumps(['./']+fs))
open(D+'/sw.js','w').write(sw)
z='/home/claude/out/hollowmarch-home-screen.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as a:
    for f in fs+['sw.js']:a.write(os.path.join(D,f),f)
print(z,os.path.getsize(z),len(fs)+1)
