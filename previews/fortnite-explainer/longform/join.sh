#!/usr/bin/env bash
# Rejoins the long-form losslessly (stream copy). It's split into <100 MB segments because GitHub rejects files over 100 MB.
set -e; cd "$(dirname "$0")"
(cd segments && ls fortnite_history_longform_*.mp4) | sed "s|^|file '|; s|$|'|" > segments/list.txt
ffmpeg -v error -y -f concat -safe 0 -i segments/list.txt -c copy -movflags +faststart fortnite_history_longform.mp4
rm segments/list.txt; echo "wrote fortnite_history_longform.mp4"
