# 目の位置の表、その2。me_hyou.js の info.json から eye.txt を作る。python3 -I me_hyou.py フォルダ
import json,re,sys,os
D=sys.argv[1] if len(sys.argv)>1 else '.'
I=json.load(open(os.path.join(D,'info.json')));out=[]
hx=lambda c:'%02x%02x%02x'%tuple(c[:3])
def med(L):
    L=sorted(L);return L[len(L)//2]
def pick(cs):
    g=[c for c in cs if c[3]>200]
    m=[med([c[i] for c in g]) for i in range(3)]
    ok=[c for c in g if all(abs(c[i]-m[i])<34 for i in range(3))]
    ok=ok or [m+[255]]
    mm=[sum(c[i] for c in ok)//len(ok) for i in range(3)]
    t=cs[0] if cs[0] in ok else mm; b=cs[1] if cs[1] in ok else [int(v*.97) for v in mm]
    return hx(t)+hx(b)
for k,v in I.items():
    f=[r for r in v['R'] if r['k']=='f']
    if f:
        f=f[-1];w,h=v['w'],v['h'];n=lambda x:round(x*1000)
        out.append('%s:"%d,%d,%d,%d,%d,%s,%s,%s"'%(k,n(f['A'][0]/w),n(f['A'][1]/h),n(f['B'][0]/w),n(f['B'][1]/h),n(f['s']/h*10),{'dot':'d','mad':'m','joy':'j','zz':'z','flat':'f','glow':'g','tear':'t'}[f['e']],pick(f['c'][0]),pick(f['c'][1])))
s='{'+','.join(out)+'}';open(os.path.join(D,'eye.txt'),'w').write(s);print(len(out),'体',len(s),'字')
