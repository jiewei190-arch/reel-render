#!/usr/bin/env bash
# Long-form 16:9 1080p30 at full quality (SS 1.25, the same look as the Shorts). Resumable: rerun after any interruption.
# -> longform/fortnite_history_longform.mp4 (+ .srt), committed and pushed when done.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p longform build
node render.mjs --timeline engine/episode.js --ss ${SS:-1.25} --workers ${WORKERS:-3} --out longform_video.mp4 2>&1 | tee -a build/longform.log
OUT=longform/fortnite_history_longform.mp4
ffmpeg -v error -y -i build/longform_video.mp4 -i audio/build/mix_full.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
python3 tools/srt.py audio/build/words_final.json longform/fortnite_history_longform.srt
echo "$(date -u +%H:%M) longform ok" >> build/longform.log
git add "$OUT" longform/fortnite_history_longform.srt
git commit -qm "fortnite-explainer: long-form 16:9 1080p30 rendered + SRT

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D7r6bC4kLydfWTtY4rhqgu" || true
for i in 1 2 3 4; do git push -q origin HEAD && break || sleep $((2**i)); done
# TikTok parts from the finished long-form (one per chapter), pushed together.
nice -n 5 python3 tools/tiktok.py --video build/longform_video.mp4 2>&1 | tee -a build/longform.log
git add tiktok tiktok_parts.json tools/tiktok.py
git commit -qm "fortnite-explainer: TikTok parts 1-12 (one per chapter, cut from the long-form)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D7r6bC4kLydfWTtY4rhqgu" || true
for i in 1 2 3 4; do git push -q origin HEAD && break || sleep $((2**i)); done
echo "$(date -u +%H:%M) tiktok ok" >> build/longform.log
