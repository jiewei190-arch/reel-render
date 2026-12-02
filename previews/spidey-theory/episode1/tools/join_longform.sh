#!/bin/bash
# Join the 11 rendered sections into the YouTube long-form (16:9). Each section's pilot.mp4-style file: build/ep1/<sec>/section.mp4
# Hard cuts at chapter cards; one final loudness pass (-14 LUFS, TP <= -1 dBTP) over the joined audio; video stream copied.
set -e; cd "$(dirname "$0")/../.."; L=build/ep1/longform_list.txt; : > $L
for s in coldopen ch1 ch2 ch3 ch4 ch5 ch6 ch7 ch8 ch9 ch10; do f=build/ep1/$s/section.mp4; [ -f $f ] || { echo "missing $f"; exit 1; }; echo "file '$PWD/$f'" >> $L; done
ffmpeg -y -v error -f concat -safe 0 -i $L -c copy build/ep1/longform_raw.mp4
ffmpeg -y -v error -i build/ep1/longform_raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart episode1/ep1_longform.mp4
sha256sum episode1/ep1_longform.mp4 > episode1/ep1_longform.sha256; cat episode1/ep1_longform.sha256
ffmpeg -hide_banner -nostats -i episode1/ep1_longform.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
