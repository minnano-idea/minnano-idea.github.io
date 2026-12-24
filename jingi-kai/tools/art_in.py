#!/usr/bin/env python3
"""ChatGPTで作った絵を、切り抜いてゲームに入れる。
使い方: python3 tools/art_in.py <画像> <並び>    例: python3 tools/art_in.py sheet1.png n_bokuto,n_katana,n_bfuda,n_bhelm
  並び＝左上から右へ、次の段へ。1枚に1体なら名前を1つだけ書く。飛ばすますは - にする。
  --grid 2x2 でますの数（省略すると、名前の数から決める）  --out フォルダ で、ゲームに入れずに試す
  --purple e13,b9 で、体や持ち物が紫のキャラクターを知らせる（背景の残りとまちがえて色を変えないように）
  --mono で、白黒の絵の色みを全部ぬく（合戦の、色のない仲間と敵。ふちに残った背景の色も消える）
  --size 480 で長い辺の大きさ（ふつうは320。親玉にも使う n_k1〜n_k16 は480、攻撃の瞬間 a_ は400）
背景は、透明ならそのまま、1色（マゼンタや白など）なら四すみの色を見て、外側からつながった所だけを透明にする。"""
import sys,os,re,math
from PIL import Image
from collections import deque
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..')
def cutbg(im,tol=70):
    im=im.convert('RGBA');w,h=im.size;px=im.load()
    if min(px[0,0][3],px[w-1,0][3],px[0,h-1][3],px[w-1,h-1][3])<20:return im,'transparent'
    cs=[px[1,1],px[w-2,1],px[1,h-2],px[w-2,h-2]];bg=tuple(sorted(c[i] for c in cs)[1] for i in range(3))
    d=lambda c:abs(c[0]-bg[0])+abs(c[1]-bg[1])+abs(c[2]-bg[2])
    seen=bytearray(w*h);q=deque()
    for x in range(w):q.append((x,0));q.append((x,h-1))
    for y in range(h):q.append((0,y));q.append((w-1,y))
    mag=bg[0]>200 and bg[2]>200 and bg[1]<90
    while q:
        x,y=q.popleft();i=y*w+x
        if seen[i]:continue
        c=px[x,y]
        if c[3]>0 and d(c)>tol:continue
        seen[i]=1;px[x,y]=(0,0,0,0)
        if x>0:q.append((x-1,y))
        if x<w-1:q.append((x+1,y))
        if y>0:q.append((x,y-1))
        if y<h-1:q.append((x,y+1))
    if mag:
        # 囲まれた所に残ったマゼンタを消し、ふち（透明から4点以内）は、背景の色が混ざった分だけ透明にする
        for y in range(h):
            for x in range(w):
                c=px[x,y]
                if c[3] and d(c)<=tol:px[x,y]=(0,0,0,0)
        R=[(x,y) for y in range(h) for x in range(w) if px[x,y][3]==0];D=bytearray(w*h)
        for x,y in R:D[y*w+x]=1
        for _ in range(4):
            N=[]
            for x,y in R:
                for i,j in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                    if 0<=i<w and 0<=j<h and not D[j*w+i]:
                        D[j*w+i]=1;N.append((i,j));r,g,b,al=px[i,j];m=(min(r,b)-g)/255
                        if m>.05:k=1-m;px[i,j]=(max(0,min(255,round((r-255*m)/k))),min(255,round(g/k)),max(0,min(255,round((b-255*m)/k))),round(al*k))
            R=N
    return im,'#%02x%02x%02x'%bg
def demag(im,keep=False):
    # 髪のすきまや指に残った背景の紫を、まわりの色でうめる（指示文で、キャラクターに紫がかったピンクは使わない約束）
    # 体や持ち物が紫のキャラクター（keep、または紫が全体の1.5%をこえる時）は、はっきりしたマゼンタだけを直す
    px=im.load();w,h=im.size;P=[(x,y)+px[x,y] for y in range(h) for x in range(w) if px[x,y][3]>40]
    M={(x,y) for x,y,r,g,b,a in P if r-g>40 and b-g>40 and abs(r-b)<95}
    if keep or len(M)>len(P)*.015:M={(x,y) for x,y,r,g,b,a in P if (x,y) in M and g<min(r,b)*.35 and abs(r-b)<60}
    for _ in range(12):
        if not M:break
        N={}
        for x,y in M:
            c=[px[x+i,y+j] for j in(-1,0,1) for i in(-1,0,1) if 0<=x+i<w and 0<=y+j<h and (x+i,y+j) not in M and px[x+i,y+j][3]>120]
            if len(c)>1:N[x,y]=tuple(sum(q[k] for q in c)//len(c) for k in range(3))+(px[x,y][3],)
        if not N:break
        for q,c in N.items():px[q]=c
        M-=set(N)
    for x,y in M:r,g,b,a=px[x,y];px[x,y]=(g,g,g,a)
    return im
def main():
    a=sys.argv[1:];grid=None;out=os.path.join(ROOT,'art');live=True
    if '--grid' in a:i=a.index('--grid');grid=tuple(map(int,a[i+1].split('x')));del a[i:i+2]
    size=320
    if '--size' in a:i=a.index('--size');size=int(a[i+1]);del a[i:i+2]
    if '--out' in a:i=a.index('--out');out=a[i+1];live=False;del a[i:i+2]
    mono='--mono' in a
    if mono:a.remove('--mono')
    keep=[]
    if '--purple' in a:i=a.index('--purple');keep=a[i+1].split(',');del a[i:i+2]
    if len(a)!=2:sys.exit(__doc__)
    names=a[1].split(',');n=len(names)
    for k in names:
        if k!='-' and not re.fullmatch(r'[a-z]+_[A-Za-z0-9]+|[a-z]+\d+',k):sys.exit('名前がおかしい: '+k)
    if not grid:c=math.ceil(math.sqrt(n));grid=(c,math.ceil(n/c))
    im=Image.open(a[0]).convert('RGBA');W,H=im.size;cw,ch=W/grid[0],H/grid[1];os.makedirs(out,exist_ok=True);bad=0
    for i,k in enumerate(names):
        if k=='-':continue
        x,y=i%grid[0],i//grid[0];cell=im.crop((round(x*cw),round(y*ch),round((x+1)*cw),round((y+1)*ch)));cell,bg=cutbg(cell);al=cell.split()[3].point(lambda v:255 if v>24 else 0);bb=al.getbbox()
        if not bb:print('空っぽ:',k);bad=1;continue
        edge=bb[0]<=1 or bb[1]<=1 or bb[2]>=cell.width-1 or bb[3]>=cell.height-1
        cell=cell.crop(bb);cell.thumbnail((size,size),Image.LANCZOS);cell=demag(cell,k in keep or mono)
        if mono:c4=cell.split();g=Image.merge('RGB',c4[:3]).convert('L').point(lambda v:255 if v>238 else v);cell=Image.merge('RGBA',(g,g,g,c4[3]))
        f=os.path.join(out,k+'.webp');cell.save(f,'WEBP',quality=88,method=6)
        fill=sum(1 for v in cell.split()[3].tobytes() if v>24)/(cell.width*cell.height)
        print(f'{k}: {cell.size} {os.path.getsize(f)//1024}KB 背景{bg}'+('  ※ますのはしで切れているかも' if edge else '')+('  ※背景が残っているかも' if fill>.93 else ''))
    if live:
        ks=sorted(f[:-5] for f in os.listdir(out) if re.fullmatch(r'[nta]_[A-Za-z0-9]+\.webp',f))
        open(os.path.join(ROOT,'art2.js'),'w',encoding='utf8').write("/* 新しい絵の一覧。tools/art_in.py が書きかえる。n_仲間のキー＝ふだんの絵、t_仲間のキー＝真の姿、a_仲間のキー＝攻撃の瞬間 */\nwindow.ART2={"+','.join(f"'{k}':1" for k in ks)+"};\n");print('いま入っている新しい絵:',len(ks))
    sys.exit(bad)
main()
