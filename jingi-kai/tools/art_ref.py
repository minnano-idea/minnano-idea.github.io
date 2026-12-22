#!/usr/bin/env python3
"""ChatGPTに添付する見本の画像を作る: python3 tools/art_ref.py 1 出力.png（ART.md の何枚目か）"""
import sys,os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art')
R={1:['m2','m3','i5','i12'],2:['i1','i3','i2','i4'],3:['i13','i14','i15',None],4:['e2','e21','e16','e8'],5:['e21','e14','e18','b10'],6:['e8','e11','e4','e5'],7:['e15','e8','e17','b11'],8:['xu0','xu1','xu2','xu3'],9:['xu4','xu5','xu6','xu7'],10:['n_bokuto','n_katana','n_bfuda','n_bhelm'],11:['n_bgreat','n_bspear','n_btwin','n_bscythe'],12:['n_barmor','n_bboots','n_bbeads',None]}
s=Image.new('RGB',(1024,1024),(255,0,255))
for i,n in enumerate(R[int(sys.argv[1])]):
    if not n:continue
    f=os.path.join(D,n+'.webp')
    if not os.path.exists(f):sys.exit('まだない絵: '+n+'（先に、その絵を取り込む）')
    a=Image.open(f).convert('RGBA');r=380/max(a.size);a=a.resize((round(a.width*r),round(a.height*r)),Image.LANCZOS);s.paste(a,(i%2*512+(512-a.width)//2,i//2*512+(512-a.height)//2),a)
s.save(sys.argv[2])
