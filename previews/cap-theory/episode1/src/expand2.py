import re, pathlib
p = pathlib.Path(__file__).with_name('ep1.txt'); s = p.read_text(encoding='utf8')


def after(anchor, add):
    global s
    assert anchor in s, anchor[:60]
    i = s.index(anchor) + len(anchor)
    k = s.find('\n> ', i); k = k if k != -1 else len(s)
    nxt = s.find('\n## ', i)
    if nxt != -1 and nxt < k: k = nxt
    s = s[:k] + '\n' + add.strip('\n') + s[k:]


after("> And then, decades later, he showed up again, old and gray, to give Sam the shield.", """> And Bucky wasn't surprised. Two years later, The Falcon and the Winter Soldier made it clear: Bucky knew what Steve was planning, before Steve ever stepped onto that platform.
= lakeBench | bucky | Bucky watching from a distance, a small knowing nod | medium |
= lakeBench | bucky, steve | flashback tint: Steve and Bucky talking quietly by the platform | two-shot |""")
after("> In the comics, this has actually happened. Steve once lost his powers, aged into an old man, and Sam took over as Captain America.", """> According to the comics, a villain drained the serum out of Steve's body, and the years caught up with him all at once. He couldn't hold the shield anymore, so he gave it to Sam.
= comicShop | steveOld | a comic panel: old Steve sitting with the shield across his knees | insert |
= comicShop | sam | the next panel: Sam with wings and the shield, flying | insert |
> Sam's run as Captain America in the comics reportedly started in 2014. And it didn't stick forever. Steve got his youth back, and the shield went back and forth between them.
= comicShop | fans | a fan holds up two comics side by side, one in each hand | medium |""")
after("> So the most likely version? Sam keeps the shield. Steve comes back as something else. A father. A friend. Maybe a man with nothing left to prove.", """> Because the movies have spent six years on Sam earning that shield. Taking it away now would undo all of it. And if there's one thing Steve never did, it's take back a gift.
= rooftop | sam | Sam turns, the shield catching the light, wings opening | low angle |
= lakeBench | steveOld | old Steve on the bench, hands folded, at peace | medium |""")
after("> Before you go, let's separate what we know from what we're guessing.", """> Because with a movie this close, the internet is full of rumors. Leaked toys. Leaked posters. Leaked everything. We only counted what Marvel has shown, or what the creators said on the record.
= hallway | fans | fans holding up blurry phone photos, a big MAYBE stamp over them | wide |""")
p.write_text(s, encoding='utf8')
ps = [l for l in s.splitlines() if l.startswith('> ')]
print(len(re.findall(r"[A-Za-z0-9'’]+", ' '.join(ps).replace('[pause]', ''))), 'words', len(ps), 'paras', s.count('\n= '), 'rows')
