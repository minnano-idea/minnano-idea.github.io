#!/bin/bash
# 神器による違いを、装備だけ変えて比べる。 使い方：tools/gear.sh 地 危険度 レベル 回数 手,… 装備 装備 …（plain＝神器なし el＝弱点の色の刀）
A=$1 D=$2 L=$3 N=$4 P=$5; shift 5; cd "$(dirname "$0")/.."; for G in "$@"; do GEAR=$G GR=${GR:-2,2} SEC=${SEC:-150} node tools/duel.js $A $D $L $N $P | sed "s/^/$(printf %-14s "$G") /"; done
