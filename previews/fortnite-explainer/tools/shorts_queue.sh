#!/usr/bin/env bash
# renders every Short in priority order; commits + pushes after each finished file
cd "$(dirname "$0")/.."
for ID in ${@:-S10 S11 S12 S01 S02 S03 S04 S05 S06 S07 S08 S09}; do
  ls shorts/${ID}_*.mp4 >/dev/null 2>&1 && { echo "skip $ID"; continue; }
  if bash tools/short.sh $ID >> build/shorts_queue.log 2>&1; then
    (cd ../.. && git add previews/fortnite-explainer/shorts && git commit -qm "fortnite-explainer: Short $ID rendered (1080x1920, 30fps, -14 LUFS)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D7r6bC4kLydfWTtY4rhqgu" && for i in 1 2 3 4; do git push -q && break || sleep $((i*15)); done) >> build/shorts_queue.log 2>&1
    echo "$(date -u +%H:%M) $ID ok" >> build/shorts_progress.txt
  else echo "$(date -u +%H:%M) $ID FAILED" >> build/shorts_progress.txt; fi
done
echo ALLDONE >> build/shorts_progress.txt
