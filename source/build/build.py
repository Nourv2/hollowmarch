# the version people load: all scripts in one small file. The readable sources go along unchanged, in js/.
import re,os,shutil,subprocess,sys
G='/home/claude/game';D='/home/claude/out/site';shutil.rmtree(D,ignore_errors=True);shutil.copytree(G,D,ignore=shutil.ignore_patterns('.git','*.md'))
h=open(G+'/index.html').read();L=re.findall(r'<script src="(js/[^"]+)"></script>',h)
open('/tmp/all.js','w').write('\n'.join(f'/* {f} */\n'+open(f'{G}/{f}').read() for f in L))
subprocess.run(['/home/claude/build/node_modules/.bin/esbuild','/tmp/all.js','--minify','--charset=utf8','--target=safari15',f'--outfile={D}/hollowmarch.js','--log-level=warning'],check=True)
subprocess.run(['/home/claude/build/node_modules/.bin/esbuild',G+'/css/style.css','--minify','--target=safari15',f'--outfile={D}/hollowmarch.css','--log-level=warning'],check=True)
i=h.index('<!-- data:');j=h.index('</body>');h=h[:i]+'<!-- Made from the readable files in js/ and css/. To change the game, change those and build again. -->\n<script src="hollowmarch.js"></script>\n'+h[j:]
h=h.replace('css/style.css','hollowmarch.css').replace('<link rel="stylesheet" href="hollowmarch.css">','<link rel="stylesheet" href="hollowmarch.css">\n<link rel="preload" href="hollowmarch.js" as="script">')
open(D+'/index.html','w').write(h);print(len(L),'files ->',os.path.getsize(D+'/hollowmarch.js'),os.path.getsize(D+'/hollowmarch.css'))
