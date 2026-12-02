# join_long.sh — 16:9 long-form: encode each silent section identically, stream-copy join, mux the continuous master mix
# (build/ep1/global/mix.wav, already -14 LUFS / TP <= -1). Output episode1/final/ep1_long.mp4 (kept under 100 MB).
set -e; cd "$(dirname "$0")/../.."; mkdir -p episode1/sections episode1/final; L=build/ep1/long_list.txt; : > $L
CRF=${CRF:-27}
for s in coldopen ch1 ch2 ch3 ch4 ch5 ch6 ch7 ch8 ch9 ch10; do
  o=episode1/sections/$s.mp4
  [ -f $o ] && [ $o -nt build/ep1/$s/video_silent.mp4 ] || ffmpeg -y -v error -i build/ep1/$s/video_silent.mp4 -c:v libx264 -preset slow -tune animation -crf $CRF -pix_fmt yuv420p -r 24 -g 48 -an $o
  echo "file '$(pwd -W)/$o'" >> $L
done
ffmpeg -y -v error -f concat -safe 0 -i $L -c copy build/ep1/long_video.mp4
ffmpeg -y -v error -i build/ep1/long_video.mp4 -i build/ep1/global/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest episode1/final/ep1_long.mp4
ls -la episode1/final/ep1_long.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 episode1/final/ep1_long.mp4
ffmpeg -hide_banner -nostats -i episode1/final/ep1_long.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
