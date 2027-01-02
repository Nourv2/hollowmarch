# art.py : copies the painters of Hollowmarch into the idle game so that both sides are there at once. Run again after the art of Hollowmarch changed.
import re,os
G='/home/claude/game/js/';D='/home/claude/idle/art/';os.makedirs(D,exist_ok=True)
F=['paint.js','art.js','art-foes.js','art-heroes.js','art-beasts.js','art-elder.js','dark/look.js','art-places.js','dark/folk.js','icons.js','skin.js','backdrop.js','dark/scenes.js','scenes-places.js','sound.js']
for f in F:
    s=open(G+f).read()
    if f=='dark/scenes.js': s=s.replace("if (!HM.DARK || !HM.SceneKit) return;","")
    if f=='scenes-places.js': s=s.replace("  if (!HM.DARK) return;\n","",1)
    if f=='sound.js':
        i=s.find("if (HM.DARK) {"); print('sound dark at',i)
    if f=='skin.js': s=s.replace("  HM.dress();\n","")
    if f=='icons.js': s=re.sub(r"  for \(const \[k, g\] of Object\.entries\(HM\.DARK \? OWND : OWN\)\)[^\n]*\n","",s)
    open(D+f.replace('/','-'),'w').write(s)
