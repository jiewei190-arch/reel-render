# run_parts.sh [N ...] — Captain America ep1 TikTok parts, one per chapter (part 1 = cold open … part 11 = chapter 10).
# Per part: make_part.py (hook + Part tag + captions + 1 s end card; voice runs 0.35 s past the cut, music bed from the global
# score extended past the section end) -> vertical render on the GPU -> encode episode1/tiktok/partNN.mp4 -> loudness line.
cd "$(dirname "$0")/.."; mkdir -p episode1/tiktok
SECS=(x coldopen ch1 ch2 ch3 ch4 ch5 ch6 ch7 ch8 ch9 ch10)
HOOK=(x "Where is old|Steve Rogers?" "Before the shield,|he was THIS kid" "He woke up|70 years late" "Steve's ending|makes NO sense" "Marvel gave TWO|different answers" "Did the TVA|DELETE Steve?" "The shield's|darkest day" "Steve Rogers|WILL RETURN" "3 theories: where|has Steve been?" "Does Sam lose|the shield?" "Fact or theory?|Let's check")
PY=/c/Users/jiewe/reel-render/voice_lab/.venv/Scripts/python.exe
for n in ${@:-1 2 3 4 5 6 7 8 9 10 11}; do
  s=${SECS[$n]}; B=build/ep1/$s; IFS='|' read -r h1 h2 <<< "${HOOK[$n]}"
  PYTHONUTF8=1 $PY - "$s" <<'EOF'
import json, sys, soundfile as sf, pathlib
s = sys.argv[1]; G = pathlib.Path('build/ep1/global'); B = pathlib.Path('build/ep1') / s
sec = next(x for x in json.load(open(G / 'tl.json'))['sections'] if x['sec'] == s); m, sr = sf.read(G / 'music.wav')
a = int(sec['start'] * sr); b = int((sec['start'] + sec['total'] + 1.6) * sr); sf.write(B / 'music_ext.wav', m[a:b], sr, subtype='FLOAT')
EOF
  T=build/ep1/_part$n; rm -rf $T; mkdir -p $T; cp $B/tl.json $B/mix.wav $T/; cp $B/words_final.json $T/words.json; cp $B/music_ext.wav $T/music.wav
  BUILD=$T VOICE_TAIL=0.35 PYTHONUTF8=1 $PY tiktok/make_part.py --part $n --of 11 --hook "$h1" "$h2" || exit 1
  cp $T/vertical.json $T/vertical_mix.wav $B/
  node render.mjs --vertical --build $B --shots engine/ep1/cap_shots.js --workers 3 --fresh 2>&1 | tail -1
  f=episode1/tiktok/part$(printf %02d $n).mp4
  ffmpeg -y -v error -i $B/vertical_silent.mp4 -i $B/vertical_mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -tune animation -crf 24 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest $f
  echo "$f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)s $(ffmpeg -hide_banner -nostats -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+I:' | tail -1)"
  rm -rf $T
done
