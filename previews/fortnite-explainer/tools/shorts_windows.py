"""shorts_windows.py — Shorts windows from the script's candidate list, timed to the REAL narration (audio/build/beats.json).
Trims trailing beats until each Short is <= 55 s (MAIN rule: 30–55 s). Writes shorts.json."""
import json, re
B = json.load(open('audio/build/beats.json'))['beats']; bt = {b['beat']: b for b in B}; order = [b['beat'] for b in B]
txt = open('script.md').read().split('## Shorts candidates')[1]
items = re.findall(r'\d+\. \*\*(B[\d.]+)–(B[\d.]+)\*\*.*?Hook: "([^"]+)"\s*Title: "([^"]+)"', txt)
OVERRIDE = {'S01': ('B05.03', 'B05.11'), 'S07': ('B07.02', 'B07.10'), 'S09': ('B09.05', 'B09.12')}   # editorial: end each Short on a payoff line
out = []
for k, (a, b, hook, title) in enumerate(items, 1):
    if f'S{k:02d}' in OVERRIDE: a, b = OVERRIDE[f'S{k:02d}']
    i0, i1 = order.index(a), order.index(b)
    while True:
        t0 = bt[order[i0]]['start'] - 0.08; t1 = bt[order[i1]]['end'] + 0.45; d = t1 - t0
        if d <= 55 or i1 <= i0 + 3: break
        i1 -= 1
    out.append({'id': f'S{k:02d}', 'beats': [order[i0], order[i1]], 'orig': [a, b], 't0': round(t0, 3), 't1': round(t1, 3), 'dur': round(d, 2), 'hook': hook, 'title': title, 'last_line': bt[order[i1]]['text']})
    print(out[-1]['id'], order[i0], order[i1], '(orig', b, ')', round(d, 1), 's |', bt[order[i1]]['text'][:80])
json.dump(out, open('shorts.json', 'w'), indent=1)
