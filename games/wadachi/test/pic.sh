#!/bin/bash
# LIST の各場面を撮って /tmp/m.png に並べる
cd ~/truck; node test/shot.mjs; python3 - <<'P'
import os,json
from PIL import Image
L=[x[0] for x in json.loads(os.environ['LIST'])];t=os.environ.get('TAG','a');I=[Image.open(f'shots/{t}_{n}.png') for n in L]
c=int(os.environ.get('COL','2'));w=1920//c;h=w*I[0].height//I[0].width;m=Image.new('RGB',(1920,h*((len(L)+c-1)//c)))
for k,i in enumerate(I): m.paste(i.resize((w,h)),(k%c*w,k//c*h))
m.save('/tmp/m.png')
P
