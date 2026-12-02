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


after("> Then a scientist picks him for an experiment. A super-soldier serum.", """> The scientist doesn't pick him for his muscles. He picks him because he's the one guy who'd never abuse the power. A good man, not a perfect soldier.
= lab | steve1940 | Steve on an exam table, the scientist leaning in, kind eyes | two-shot |
= lab | steve1940 | Steve sits up straighter, surprised | close-up |""")
after("> He fights his way across Europe with his best friend, Bucky Barnes.", """> They go up against Hydra, a secret science army run by a man called the Red Skull. Steve smashes their bases one by one.
= warForest | steve | Steve bursts through a factory door, shield up, sparks flying | wide | hydra
= void | — | a red map of Europe, glowing dots blinking out one by one | graphic |""")
after("> Steve wakes up in modern New York. The war is over. Everyone he knew is old, or gone.", """> He wakes in a room dressed up to look like the 1940s, with a baseball game on the radio. But something is off, and he runs straight out into Times Square.
= hospital | steve | Steve sitting up in a fake vintage room, an old radio beside the bed | medium |
= canyon | steve | Steve runs into a square full of giant screens, frozen in place | wide |""")
after("> He does what he does best. He fights. He leads a brand-new team called the Avengers.", """> In 2012 they stop an alien army over New York. Steve calls the plays on the street, like it's 1944.
= canyon | steve | Steve directs traffic in the middle of a battle, pointing up at the sky | wide |""")
after("> And then he finds out his best friend never died. Bucky had been captured, and turned into a weapon called the Winter Soldier.", """> Worse, Steve finds out the spy agency he works for has been secretly run by Hydra the whole time. He tears it down from the inside, and when Bucky is ordered to finish him, Bucky pulls him out of the river instead.
= newsSet | critic | breaking news graphic, a crashing aircraft carrier icon | medium |
= rooftop | bucky | Bucky dripping wet on a riverbank, staring at his own metal hand | close-up |""")
after("> Then the Avengers split down the middle. Steve and Tony Stark fight, for real.", """> It starts with a set of rules called the Sokovia Accords, which would put the Avengers under government control. Tony signs. Steve won't.
= newsSet | critic | a thick stack of papers with a pen, two signature lines | insert |
= airport | tony | Tony holding the pen out, frowning | close-up | tony stark
> And then Tony learns Bucky, brainwashed, killed his parents decades ago. And Steve knew.
= airport | tony | Tony's face falls, eyes wide | close-up |""")
after("> And then comes the big fight. Steve finally gets to lead everyone into battle, all at once.", """> Oh, and in the middle of that fight, Steve picks up Thor's hammer. Turns out he was worthy all along.
= battlefield | steve | Steve holds a glowing hammer high, lightning crackling around him | low angle |
= battlefield | — | cut-out heroes freeze and stare, jaws open | wide |""")
after("> They even said Peggy's mystery husband was Steve all along.", """> Stephen McFeely put it simply. Tony must lose his life, and Steve must get one.
= newsSet | critic | the interviewer nods slowly, setting the card down | medium |""")
after("> In Loki, we meet the TVA. An agency that watches the timeline and deletes any branch that grows where it shouldn't.", """> They call the main line the sacred timeline. Anything that wanders off it is a variant. And variants get reset.
= tva | — | a huge glowing wall diagram, one bright main line, red stubs being erased | wide |
= tva | critic | the clerk files a folder labelled VARIANT and slams the drawer | medium |""")
after("> It doesn't go well. Walker loses control and kills a man in public. With the shield.", """> People film it on their phones. The shield, the symbol Steve carried, is covered in blood, in front of the whole world. The government strips Walker of the title.
= canyon | fans | a crowd of phones held up, screens glowing | wide |
= newsSet | critic | a news ticker: TITLE REVOKED | medium |""")
after("> Isaiah tells Sam a Black man will never be accepted as Captain America. Sam decides to prove him wrong.", """> Bucky pushes him too. He tells Sam that Steve had a reason for handing him the shield, and Sam needs to figure out what that reason was.
= kitchen | bucky, samCasual | Bucky and Sam talking on a dock by a boat | two-shot |""")
after("> In 2025, Captain America: Brave New World made it official. Sam is Captain America now. Steve gets mentioned, but he never shows up.", """> Sam even goes up against a giant red monster who used to be the President. No super-soldier serum. Just wings, a shield, and a lot of stubbornness.
= canyon | sam | Sam dives at a huge red shadow, shield first | wide |""")
after("> And then came the end of 2025. Marvel's first teaser for Avengers: Doomsday.", """> Remember, Chris Evans had told interviewers he was happily retired. When reports said he was coming back, he even said they weren't true.
= newsSet | critic | the interviewer holds up a card that says NOT TRUE?, eyebrows raised | medium |""")
after("> We don't know which one is true. Marvel hasn't said. But each one changes what comes next.", """> If it's the branch, there could be a whole other world where Steve never stopped being Steve. If it's our world, then old Steve might still be out there, on that bench, watching. And if it's theory three, somebody has big plans for him.
= void | steveOld | old Steve on a bench in an empty white space, a single lamp above | wide |""")
s += """

## CH10 | Fact or theory | What we actually know, and what we're guessing.
> Before you go, let's separate what we know from what we're guessing.
= void | — | a split screen: FACT on the left in white, THEORY on the right in yellow | graphic |
> Fact. Steve went back in time, stayed with Peggy, and handed the shield to Sam as an old man. That's on screen.
= lakeBench | steveOld, samCasual | the handoff, frozen like a photo | two-shot |
> Fact. Sam is Captain America, on screen and in Marvel's cast list for Doomsday.
= rooftop | sam | Sam, wings folded, shield on his back | medium |
> Fact. Marvel's teaser says Steve Rogers will return, and Doomsday opens on December eighteenth, 2026.
= void | — | DECEMBER 18 stamped on a calendar page | graphic |
> Also a fact. The people who made Endgame gave two different answers about where Steve lived. Both were on the record.
= newsSet | critic | two cards side by side, BRANCH and SAME WORLD | medium |
> Theory. That the Steve in the teaser comes from his life with Peggy in a branch. Theory. That he was Peggy's secret husband in our world. Theory. That the TVA deleted his branch and somebody saved him.
= void | — | three yellow THEORY labels stack up | graphic |
> And here's the one thing nobody has told us yet. Whether the shield is going to change hands again.
= museum | — | the empty glass case, spotlight on, nothing inside | slow push |
> So, which Steve do you think is coming back? Tell us. And if the shield ends up back on Steve's arm, well, that's another video.
= porch | steve | Steve smiles at the camera, then looks off, the sun behind him | medium |
"""
p.write_text(s, encoding='utf8')
ps = [l for l in s.splitlines() if l.startswith('> ')]
print(len(re.findall(r"[A-Za-z0-9'’]+", ' '.join(ps).replace('[pause]', ''))), 'words', len(ps), 'paras', s.count('\n= '), 'rows')
