#!/usr/bin/env bash
# Builds public/music/bed.m4a: ambient pad, a pulse under the build-up, and two impacts
# ("Today" and "2027"). Pure ffmpeg synthesis, no licensed music.
set -euo pipefail
cd "$(dirname "$0")/.."
T=$(mktemp -d); D=81
ffmpeg -v error -y \
 -f lavfi -i "sine=f=55:d=$D" -f lavfi -i "sine=f=110:d=$D" -f lavfi -i "sine=f=164.81:d=$D" -f lavfi -i "sine=f=246.94:d=$D" -f lavfi -i "sine=f=329.63:d=$D" \
 -filter_complex "[0]volume=0.5[a];[1]volume=0.35,tremolo=f=0.11:d=0.5[b];[2]volume=0.22,tremolo=f=0.1:d=0.6[c];[3]volume=0.12,tremolo=f=0.13:d=0.7[d];[4]volume=0.07,tremolo=f=0.15:d=0.8[e];[a][b][c][d][e]amix=inputs=5:normalize=0,lowpass=f=900,aecho=0.8:0.6:300|700:0.35|0.25,volume=0.9,afade=t=in:d=4,afade=t=out:st=74:d=7[pad]" -map "[pad]" -ar 48000 $T/pad.wav
ffmpeg -v error -y -f lavfi -i "aevalsrc='sin(2*PI*(45+60*exp(-t*30))*t)*exp(-t*7)':d=0.6:s=48000" $T/kick.wav
ffmpeg -v error -y -f lavfi -i "aevalsrc='(sin(2*PI*(30+70*exp(-t*6))*t)*0.9)*exp(-t*1.4)':d=4:s=48000" -af "lowpass=f=1200,aecho=0.8:0.7:400:0.3" $T/boom.wav
BEATS=$(python3 -c "
b=[];t=25.8
while t<55.2: b.append(t); t+=1.0 if t<46 else 0.5
print(' '.join(str(int(x*1000)) for x in b))")
ins=""; filt=""; mix=""; i=1
for ms in $BEATS; do ins="$ins -i $T/kick.wav"; filt="$filt[$i]adelay=$ms|$ms,volume=0.55[k$i];"; mix="$mix[k$i]"; i=$((i+1)); done
n=$((i-1))
ffmpeg -v error -y -i $T/pad.wav $ins -i $T/boom.wav -i $T/boom.wav \
 -filter_complex "$filt[$((n+1))]adelay=47650|47650,volume=1.1[b1];[$((n+2))]adelay=56950|56950,volume=1.3[b2];[0]$mix[b1][b2]amix=inputs=$((n+3)):normalize=0,alimiter=limit=0.8,atrim=0:$D" \
 -c:a aac -b:a 160k public/music/bed.m4a
rm -rf $T
