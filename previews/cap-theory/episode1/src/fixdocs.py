import pathlib, re
d = pathlib.Path(__file__).resolve().parents[1]
b = d / 'tools' / 'build_docs.py'; s = b.read_text(encoding='utf8')
s = s.replace('The ENTIRE History of Ned Leeds', 'Where Is Old Steve Rogers?')
s = s.replace('"**Running gag:** \\"guy in the chair\\" (and the empty chair), which flips in chapter 10."', '"**Running gag:** the bench and the dance (the promise from chapter 1 pays off in the last line)."')
s = s.replace('The only quotes are \\"guy in the chair\\" and \\"something\'s kind of missing\\" (an actor interview).', 'The only quotes are the teaser text \\"Steve Rogers will return\\" and two short creator quotes, each sourced.')
s = s.replace("open(", "open(", 1)
b.write_text(s, encoding='utf8')
# chapter card lines read aloud: "Chapter one. <title>."
p = d / 'src' / 'ep1.txt'; t = p.read_text(encoding='utf8')
words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
out = []
for ln in t.splitlines():
    out.append(ln)
    m = re.match(r'## CH(\d+) \| ([^|]+)\|', ln)
    if m:
        n = int(m.group(1)); title = m.group(2).strip()
        out.append(f'> Chapter {words[n - 1]}. {title}.')
        out.append(f'= void | — | chapter card: CHAPTER {n} and the title | graphic |')
p.write_text('\n'.join(out) + '\n', encoding='utf8')
ps = [l for l in out if l.startswith('> ')]
print(len(re.findall(r"[A-Za-z0-9'’]+", ' '.join(ps).replace('[pause]', ''))), 'words')
