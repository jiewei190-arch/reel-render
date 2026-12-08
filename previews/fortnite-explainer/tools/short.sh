#!/usr/bin/env bash
# short.sh Sxx — render one vertical Short end-to-end: frames (30 fps, 1080x1920) -> audio slice mix (-14 LUFS) -> loop-clean -> mux.
set -euo pipefail; cd "$(dirname "$0")/.."
ID=$1; SS=${SS:-1.25}; mkdir -p shorts
read T0 T1 SLUG < <(python3 -c "import json,re;s=[x for x in json.load(open('shorts.json')) if x['id']=='$ID'][0];print(s['t0'],s['t1'],re.sub(r'[^a-z0-9]+','-',s['title'].lower()).strip('-'))")
node render.mjs --vertical --timeline engine/episode.js --short $ID --ss $SS --workers ${WORKERS:-3} --out short_${ID}_video.mp4
python3 audio/mix.py slice $T0 $T1 build/short_${ID}_audio.wav
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 build/short_${ID}_video.mp4)
# loop-clean: the last 0.4 s dissolves into frame 1 (hook frame), so the loop point is seamless
ffmpeg -v error -y -i build/short_${ID}_video.mp4 -i build/short_${ID}_audio.wav -filter_complex \
 "[0:v]split[a][b];[b]trim=end_frame=1,loop=loop=-1:size=1,trim=duration=$D,setpts=PTS-STARTPTS[f1];[a][f1]blend=all_expr='A*(1-clip((T-($D-0.4))/0.4\,0\,1))+B*clip((T-($D-0.4))/0.4\,0\,1)'[v]" \
 -map "[v]" -map 1:a -c:v libx264 -profile:v high -preset slow -crf 17 -pix_fmt yuv420p -r 30 -fps_mode cfr -g 60 -keyint_min 30 -sc_threshold 0 -bf 2 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart shorts/${ID}_${SLUG}.mp4
python3 audio/mix.py measure shorts/${ID}_${SLUG}.mp4 2>/dev/null || true
echo "done shorts/${ID}_${SLUG}.mp4"
