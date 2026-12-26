#!/bin/bash
# 六柱ぜんぶを、操作のしかたごとに比べる： SV=記録のフォルダ tools/all6.sh 危険度 回数 [操作]
cd "$(dirname "$0")/.."; D=${1:-1}; N=${2:-9}; P=${3:-updown,aim,mid,look}; T=$(mktemp -d)
for g in "0 1 2" "3 4 5"; do for a in $g; do timeout 115 node tools/duel.js $a $D 0 $N $P > $T/$a.txt 2>&1 & done; wait; done; cat $T/?.txt | sed 's/ 旋 .*//'
