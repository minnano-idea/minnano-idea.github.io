#!/usr/bin/env python3
"""ゲームで使う字だけの、小さなフォントを font/ に作る。文を足したら、もう一度走らせる。
使い方：npm pack @fontsource/reggae-one @fontsource/zen-kaku-gothic-new でもらった package/files を1つの場所に集めて
  python3 -I tools/font_subset.py その場所        （fonttools と brotli が要る）
  python3 -I tools/font_subset.py その場所 --check （書かずに、足りない字だけを見る）"""
import sys,os,glob,io
from fontTools import subset
from fontTools.ttLib import TTFont
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');src=sys.argv[1];chk='--check' in sys.argv
T=''.join(open(f,encoding='utf8').read() for f in glob.glob(H+'/*.js')+glob.glob(H+'/*.html'))
U={ord(c) for c in T if ord(c)>31}|set(range(32,127))|set(range(0x3041,0x3097))|set(range(0x30a1,0x30ff))|{ord(c) for c in '、。「」『』・ー！？：（）％＋－×○△□◆◇★☆→←↑↓…～〜　０１２３４５６７８９'}
for out,name in [('reggae','reggae-one-%s-400-normal.woff2'),('zen5','zen-kaku-gothic-new-%s-500-normal.woff2'),('zen7','zen-kaku-gothic-new-%s-700-normal.woff2'),('zen9','zen-kaku-gothic-new-%s-900-normal.woff2')]:
    done=set()
    for part in ('latin','japanese'):
        f=TTFont(os.path.join(src,name%part));have=set(f.getBestCmap());want=(U&have)-done;done|=want
        if chk:continue
        o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','vert'];o.hinting=False;o.name_IDs=[0,1,2,13,14];s=subset.Subsetter(o);s.populate(unicodes=want);s.subset(f);p=f'{H}/font/{out}{"l" if part=="latin" else ""}.woff2';f.flavor='woff2';f.save(p);print(os.path.basename(p),len(want),'字',os.path.getsize(p)//1024,'KB')
    if chk:
        ex={ord(c) for g in glob.glob(f'{H}/font/{out}*.woff2') for c in map(chr,TTFont(g).getBestCmap())};print(out,'足りない字',''.join(sorted(map(chr,done-ex)))[:80] or 'なし')
