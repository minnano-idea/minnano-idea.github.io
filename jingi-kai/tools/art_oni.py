#!/usr/bin/env python3
"""赤鬼と青鬼（2体で1つの絵 n_k14）を、親玉の戦い用に1体ずつに分ける。n_k14a＝赤鬼、n_k14b＝青鬼。
使い方: python3 tools/art_oni.py   （art/n_k14.webp を入れ直したら、もう一度）"""
import os
from PIL import Image,ImageDraw,ImageChops
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','');im=Image.open(A+'n_k14.webp').convert('RGBA');w,h=im.size
# 2体のさかい目（480×367 の絵での点）
L=[(238,0),(236,27),(222,38),(208,50),(212,64),(206,100),(208,150),(205,180),(207,240),(217,275),(218,310),(214,h)]
S=4;m=Image.new('L',(w*S,h*S),0);ImageDraw.Draw(m).polygon([(0,0)]+[(x*S,y*S) for x,y in L]+[(0,h*S)],fill=255);m=m.resize((w,h),Image.LANCZOS)
def xat(y):
    for (a,b),(c,d) in zip(L,L[1:]):
        if b<=y<=d:return a+(c-a)*(y-b)/(d-b)
for nm,mk,sg in (('n_k14b',m,-1),('n_k14a',ImageChops.invert(m),1)):
    c=im.copy();c.putalpha(ImageChops.multiply(im.split()[3],mk));p=c.load()
    for y in range(h):
        for x in range(w):
            q=(x-xat(y))*sg;r,g,b,a=p[x,y]
            if not a or q>46:continue
            if y>343:p[x,y]=(r,g,b,int(a*max(0,q)/46))   # 光の輪は、切り口でうすく消す
            elif q<3.2:p[x,y]=(24,14,18,a)                # 切り口に黒いふち
    c=c.crop(c.getbbox());c.save(A+nm+'.webp','WEBP',quality=88,method=6);print(nm,c.size)
