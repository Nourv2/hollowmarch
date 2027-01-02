cd /tmp; cat > /tmp/dz.js <<'J'
globalThis.HM={DARK:true};const fs=require('fs'),vm=require('vm');const G='/home/claude/game/js/';
for(const f of ['paint.js','art.js','art-heroes.js','art-foes.js','art-beasts.js','art-elder.js','dark/look.js','art-places.js','dark/folk.js'])vm.runInThisContext(fs.readFileSync(G+f,'utf8'),f);
const L=process.argv[2].split(','),P=(process.argv[3]||'idle0,wind,hit').split(',');const o=[];for(const l of L)for(const p of P){const c=HM.paintLook(l,p,{skin:"skinA"});o.push({w:c.w,h:c.h,b:Buffer.from(c.bytes({clean:1,rim:process.env.RIM||""}).buffer).toString('base64')})}fs.writeFileSync('/tmp/dz.json',JSON.stringify(o));
J
node /tmp/dz.js $1 $3 && python3 -I -c "
import json,base64
from PIL import Image
o=json.load(open('/tmp/dz.json'));S=3;W=max(x['w'] for x in o)*S;H=max(x['h'] for x in o)*S;C=${2:-6};n=(len(o)+C-1)//C;I=Image.new('RGB',(W*C,H*n),(29,37,50))
for i,x in enumerate(o):
    m=Image.frombytes('RGBA',(x['w'],x['h']),base64.b64decode(x['b'])).resize((x['w']*S,x['h']*S),0);I.paste(m,(i%C*W,i//C*H+H-x['h']*S),m)
I.save('/tmp/dz.png')"
