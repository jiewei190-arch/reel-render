# sheet.sh <section> [vertical] — one still per shot (mid-point) for a section -> build/ep1/<sec>/sheet.png (+ a 6 fps scrub list in sheet_times.txt)
cd "$(dirname "$0")/../.."; SEC=$1
T=$(PYTHONUTF8=1 py -3.14 -c "import json;tl=json.load(open('build/ep1/$SEC/tl.json'));print(','.join(str(round((s['start']+s['end'])/2,2)) for s in tl['shots']))")
node render.mjs --build build/ep1/$SEC --shots engine/ep1/cap_shots.js --stills "$T" --cols 6 ${2:+--vertical} 2>&1 | tail -2
cp build/stills/sheet.png build/ep1/$SEC/sheet${2:+_v}.png
