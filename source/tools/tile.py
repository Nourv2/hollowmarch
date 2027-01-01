# tile.py dir out cols names...
import sys
from PIL import Image
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f'{d}/{n}.png').convert('RGB') for n in fs];w,h=ims[0].size;r=-(-len(ims)//c);O=Image.new('RGB',(w*c+8*(c-1),(h+8)*r))
for i,m in enumerate(ims):O.paste(m,((i%c)*(w+8),(i//c)*(h+8)))
O.save(o)
