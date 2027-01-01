import sys
from PIL import Image
out,d=sys.argv[1],sys.argv[2];n=sys.argv[3].split(',');ims=[Image.open(f'{d}/{x}.png') for x in n];w,h=ims[0].size;s=float(sys.argv[4]) if len(sys.argv)>4 else 1;C=int(sys.argv[5]) if len(sys.argv)>5 else 4
ims=[i.resize((int(w*s),int(h*s))) for i in ims];w,h=ims[0].size;o=Image.new('RGB',((w+8)*min(C,len(ims)),(h+8)*((len(ims)+C-1)//C)))
for k,i in enumerate(ims):o.paste(i,((k%C)*(w+8),(k//C)*(h+8)))
o.save(out)
