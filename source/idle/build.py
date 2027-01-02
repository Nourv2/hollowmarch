import os,re,json,base64,sys
R='/home/claude/idle';rd=lambda p:open(p).read()
css=rd('/home/claude/game/css/style.css');css=css[:css.index('/* top bar */')]+rd(R+'/css.css')
F='/home/claude/pwa/fonts/';face=lambda n,w,f:f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(open(F+f,'rb').read()).decode()}) format('woff2')}}\n"
fonts=face('Jersey 10',400,'jersey-10-latin-400-normal.woff2')+''.join(face('Alegreya Sans',w,f'alegreya-sans-latin-{w}-normal.woff2') for w in(500,700))
js=['js/world.js','js/forms.js','js/data.js','js/lore.js','js/core.js','js/tiles.js']+['art/'+f for f in 'paint.js art.js art-foes.js art-heroes.js art-beasts.js art-elder.js dark-look.js art-places.js dark-folk.js icons.js skin.js backdrop.js dark-scenes.js scenes-places.js sound.js'.split()]+['js/view.js','js/ui.js']
code='\n'.join(rd(R+'/'+f).replace('</script','<\\/script') for f in js)
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>The Long March</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#0d080f">
<style>{fonts}{css}</style></head>
<body><div id="app"></div><script>{code}
LM.boot();</script></body></html>'''
os.makedirs(R+'/out',exist_ok=True);open(R+'/out/index.html','w').write(html);print(len(html)//1024,'KB')

# the website loads the same game as two files into its first screen; its fonts are there already
import subprocess
open('/tmp/march.js','w').write(code+'\nLM.boot();');open('/tmp/march.css','w').write(css)
for a in(['/tmp/march.js','--charset=utf8',f'--outfile={R}/out/march.js'],['/tmp/march.css',f'--outfile={R}/out/march.css']):subprocess.run(['/home/claude/build/node_modules/.bin/esbuild',a[0],'--minify','--target=safari15','--log-level=warning',*a[1:]],check=True)
