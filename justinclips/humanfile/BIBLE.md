# HUMAN FILE: the Justin clips format (from Dec 3, 2026)

This replaces MOTE (`justinclips/mote/`, rejected by the owner as too kid-like) and the SPECIMEN idea.
The owner wants an adult audience and "anything human related", every day.

## Scope: anything about humans
- **Body and brain:** new science, bizarre anatomy, medicine, sleep, psychology, behaviour.
- **Human stories in the news:** survival, records, strange true events, discoveries about ancient humans.
- **Human "what ifs":** the limits of the body (how long without sleep, how deep can you dive), backed by real data.

Daily is the target. A news-pegged story (last 24–72 h) is preferred. An evergreen human fact fills any gap day.

## The fixed frame
1. **Frame 1:** a case tag "HUMAN FILE #0xx", a date stamp, and a 3–7 word hook title.
2. **First line:** states the shocking claim within 2 seconds.
3. **End:** a "TOMORROW'S FILE:" teaser card, plus one CTA after the payoff ("Follow for tomorrow's file").
4. **Voice:** the same deep, dry documentary narrator every time. Never whispered.

Everything else changes per episode: the subject, the visuals and the structure. This keeps us inside YouTube's repetitive-content policy.

## Look
To be picked by the owner from the three style frames:
- A, Engraved Plate
- B, Abyss Noir
- C, Lab Archive

The frames are being built in `previews/humanfile/style_frames/` on the builder branch. Whichever look is picked has to be adult and premium, never cartoon-cute.

## Rules
- Every claim is sourced, with at least 2 sources for news, and hedged where the science is early (e.g. "a small study", "in mice").
- On-screen numbers must match the narration.
- **Real people:**
  - Never show their faces or likeness. Use silhouettes, anatomy, places, objects and documents.
  - No outlet logos and no footage.
  - Use crime labels only for people the sources say were charged or convicted.
  - Don't exploit fresh tragedies (deaths of named people in the last week, disasters in progress).
- No gore and no medical advice. Health stories carry "not medical advice" in the description.
- Titles are 60 characters or fewer. No hashtags or tags.
- Descriptions list the sources, then "Voice is synthetic."
- Shorts are 35–55 s, 1080x1920, 30 fps, at -14 LUFS.
- Nothing off-niche goes on this channel: no Marvel, Fortnite, games, business or nature-only stories.
