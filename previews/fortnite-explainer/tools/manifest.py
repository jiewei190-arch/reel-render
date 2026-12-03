"""manifest.py — builds shot_manifest.json from script.md.

Timing is ESTIMATED at 200 wpm (0.3 s/word, +0.6 s per [pause]) until the real narration audio exists;
stage 6 re-times every shot to word timestamps from the actual ElevenLabs file.
Long beats are split at sentence/clause boundaries so compositions change on meaningful beats (target 2-3 s average).
Set/actor/pose/face/camera/props/fx are derived from each beat's visual hint + narration, then given
deliberate variety (no two consecutive shots share the same camera framing on the same set).
python3 tools/manifest.py
"""
import json, re, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
WPM = 200; SPW = 60 / WPM; PAUSE = 0.6; FPS = 30
BUILT = {"island_day", "island_dusk", "black_hole", "concert_stage"}

SET_RULES = [
    ("black_hole", r"black hole|void|blank screen|swallow"),
    ("concert_stage", r"concert|stage|crowd|live event|\bdj\b|performer|festival"),
    ("island_dusk", r"dusk|sunset|night|rift|crack|tease|finale|dec(ember)? 5"),
    ("lobby_hangar", r"lobby|hangar|locker|menu"),
    ("lego_village", r"lego|blocky (village|world)|brick"),
    ("race_track", r"rocket racing|race track|\bcars?\b"),
    ("save_the_world_fort", r"save the world|husk|zombie|pve"),
    ("rocket_launch", r"rocket|launch"),
    ("store_courtroom", r"court|apple|google|app store|lawsuit|judge"),
    ("office_studio", r"epic games|office|studio|developer|unreal"),
    ("island_day", r"island|bus|storm|map|drop|town|battle royale|match"),
    ("cosmos", r"space|galaxy|planet|zero point|multivers"),
]
ACTOR_RULES = [
    ("recruit_a", r"recruit|default|player|jonesy|squad"), ("recruit_b", r"duo|second recruit|squad"),
    ("banana", r"banana|peely"), ("knight", r"knight|armou?r"), ("dj", r"\bdj\b|marshmello|helmet"),
    ("llama", r"llama|pi[nñ]ata"), ("giant_silhouette", r"giant|astronomical|travis|stadium-sized"),
    ("host", r"host|narrator"), ("agents", r"agent|villain|spy"), ("blocky", r"lego|blocky"),
    ("crowd", r"crowd|millions|everyone"),
]
FACE_RULES = [("shock", r"shock|stun|stare|wide-eyed|horrif|gasp|recoil|explod|blast"), ("teeth_grit", r"grit|strain|struggl|clench"),
    ("angry", r"anger|angry|furious|glare|rage|vow|defian|seeth|cold fury"), ("sad", r"grief|griev|sad|kneel|tear|mourn|alone|lost|weep|dies|died|death"),
    ("warm_smile", r"smile|proud|warm|joy|laugh|cheer|gentle"), ("half_lidded_dry", r"smirk|dry|unimpress|sarcas|scoff|eye-roll|skeptic|wry"),
    ("eyes_closed", r"eyes closed|meditat|prays?|bows his head")]
POSE_RULES = [("seated", r"seated|sits|on the throne"), ("back_view", r"from behind|back view|walks away|turns away|silhouette against"),
    ("raised_power_hand", r"glow|magic|spell|raises|energy|power"), ("point", r"\bpoint"), ("folded_arms", r"arms crossed|folded arms|crosses his arms"),
    ("hand_to_chest", r"kneel|hand to (his|her) chest|clutch"), ("hand_to_chin", r"thinks|ponder|calculat|studies|reads"),
    ("palms_up", r"shrug|palms"), ("explain_one_hand", r"explain|argu|warn|tells|says|offers")]
PROP_RULES = [("flying_bus", r"\bbus\b"), ("storm_wall", r"storm"), ("cube", r"cube"), ("rocket", r"rocket"), ("black_hole", r"black hole"), ("glider", r"glider|drop|skydiv"),
    ("pickaxe", r"pickaxe|harvest"), ("build_walls", r"build|ramp"), ("llama", r"llama"), ("stage_rig", r"stage|concert"), ("phone", r"phone|mobile|app store"), ("clock", r"clock|countdown")]
FX_RULES = [("storm_purple", r"storm"), ("glow", r"glow|light|beam"), ("flash", r"explo|flash|blast|snap"), ("sparkle", r"star|space|cosmic"), ("confetti", r"concert|party|celebrat|crowd"),
    ("rift_crack", r"rift|crack|tear"), ("lasers", r"laser|concert|stage"), ("fireworks", r"firework")]

def first(rules, text, default=None):
    for k, rx in rules:
        if re.search(rx, text, re.I): return k
    return default
def every(rules, text): return [k for k, rx in rules if re.search(rx, text, re.I)]

def parse(path):
    chapters, beats, ch = [], [], None
    lines = open(path, encoding="utf-8").read().splitlines()
    for i, ln in enumerate(lines):
        m = re.match(r"## \[(CH\d+)\] (.+?) — est", ln)
        if m: ch = {"id": m.group(1), "title": m.group(2)}; chapters.append(ch); continue
        m = re.match(r"\*\*(B\d+\.\d+)\*\* (.+)", ln)
        if m:
            vis = ""
            for j in range(i + 1, min(i + 3, len(lines))):
                v = re.match(r"_visual: (.+)_\s*$", lines[j])
                if v: vis = v.group(1); break
            beats.append({"beat": m.group(1), "chapter": ch["id"], "text": m.group(2).strip(), "visual": vis})
    return chapters, beats

def split_text(text):
    """split a beat into 1-3 segments at sentence / clause boundaries, aiming for ~2-3.4 s each"""
    words = text.replace("[pause]", "").split(); dur = len(words) * SPW
    n = 1 if dur <= 3.6 else (2 if dur <= 6.9 else 3)
    if n == 1: return [text]
    # candidate cut points after words ending in . ? ! , ; :
    cuts = [i + 1 for i, w in enumerate(words[:-1]) if re.search(r"[.?!,;:]$", w)]
    segs, start = [], 0
    for k in range(1, n):
        ideal = round(len(words) * k / n)
        cand = [c for c in cuts if start + 3 <= c <= len(words) - 3]
        c = min(cand, key=lambda c: abs(c - ideal)) if cand and min(abs(c - ideal) for c in cand) <= 4 else ideal
        segs.append(" ".join(words[start:c])); start = c
    segs.append(" ".join(words[start:]))
    if "[pause]" in text: segs[-1] += " [pause]"
    return segs

CAMS = ["wide_establish", "medium_two_shot", "medium_single", "close_up", "insert_prop", "over_shoulder", "low_angle_hero", "reaction_close"]
def camera_for(vis, seg_idx, prev_cam, has_two):
    v = vis.lower()
    if seg_idx == 0:
        if re.search(r"close|eye slits|face", v): c = "close_up"
        elif re.search(r"wide|establish|landscape|skyline|cosmos|space", v): c = "wide_establish"
        elif re.search(r"push-in|push in", v): c = "medium_single"
        elif has_two: c = "medium_two_shot"
        else: c = "medium_single"
    else:  # follow-up segment of the same beat: change composition (reaction / insert / tighter)
        c = {"wide_establish": "medium_single", "medium_two_shot": "reaction_close", "medium_single": "close_up", "close_up": "medium_single", "insert_prop": "close_up",
             "reaction_close": "medium_two_shot", "over_shoulder": "reaction_close", "low_angle_hero": "close_up"}[prev_cam]
    if c == "medium_two_shot" and not has_two: c = "low_angle_hero" if prev_cam != "low_angle_hero" else "insert_prop"
    if c == prev_cam: c = "reaction_close" if c != "reaction_close" else "medium_single"
    move = {"wide_establish": ("push_in", 1.00, 1.04), "medium_two_shot": ("slow_pan", 1.02, 1.04), "medium_single": ("push_in", 1.00, 1.05), "close_up": ("hold_drift", 1.00, 1.02),
            "insert_prop": ("push_in", 1.00, 1.06), "over_shoulder": ("hold_drift", 1.00, 1.02), "low_angle_hero": ("tilt_up", 1.0, 1.04), "reaction_close": ("snap_hold", 1.04, 1.05)}[c]
    return c, {"framing": c, "move": move[0], "zoom_from": move[1], "zoom_to": move[2]}

def main():
    chapters, beats = parse(os.path.join(ROOT, "script.md"))
    shots, t, prev_cam, prev_set = [], 0.0, None, None
    for b in beats:
        segs = split_text(b["text"]); ctx = b["visual"] + " " + b["text"]
        set_id = first(SET_RULES, b["visual"].split(";")[0]) or first(SET_RULES, b["visual"]) or first(SET_RULES, b["text"]) or prev_set or "island_day"
        actors = every(ACTOR_RULES, b["visual"]) or every(ACTOR_RULES, b["text"]) or []
        pass
        if not actors and set_id == "concert_stage": actors = ["dj", "crowd"]
        face = first(FACE_RULES, ctx, "neutral"); pose = first(POSE_RULES, b["visual"], None) or first(POSE_RULES, b["text"], "idle")
        pass
        props = every(PROP_RULES, ctx); fx = every(FX_RULES, ctx)
        pass
        pass
        if set_id in ("cosmos", "black_hole") and "sparkle" not in fx: fx.append("sparkle")
        for k, seg in enumerate(segs):
            n_words = len(seg.replace("[pause]", "").split()); dur = n_words * SPW + (PAUSE if "[pause]" in seg else 0)
            cam_name, cam = camera_for(b["visual"], k, prev_cam, len(actors) >= 2)
            # follow-up segments focus on one actor (reaction) and its alternate face
            acts = actors[:]; f2 = face
            if k > 0 and len(actors) >= 2: acts = [actors[1] if k % 2 else actors[0]] + [a for a in actors if a not in (actors[1] if k % 2 else actors[0],)][:1]
            if k > 0: f2 = {"neutral": "half_lidded_dry", "shock": "teeth_grit", "angry": "teeth_grit", "sad": "eyes_closed", "warm_smile": "neutral", "half_lidded_dry": "angry", "teeth_grit": "angry", "eyes_closed": "sad"}[face]
            shot = {
                "id": f"S{len(shots) + 1:03d}", "beat": b["beat"], "chapter": b["chapter"], "segment": k + 1,
                "start_s": round(t, 2), "end_s": round(t + dur, 2), "start_frame": round(t * FPS), "end_frame_exclusive": round((t + dur) * FPS),
                "narration": seg, "set": {"id": set_id, "status": "built" if set_id in BUILT else "to_build", "variant": "night" if re.search(r"night|dark|moon", ctx, re.I) else "default"},
                "actors": [{"id": a, "pose": pose if i == 0 else ("idle" if pose in ("seated",) else "reaction"), "face": f2 if i == 0 else ("shock" if face == "shock" else "neutral"),
                            "eyeline": "camera" if cam_name == "close_up" and i == 0 else ("actor:" + acts[1 - i] if len(acts) > 1 else "off_screen"), "position": ["center", "left", "right"][min(i, 2)] if len(acts) == 1 else ["left", "right", "background"][min(i, 2)]} for i, a in enumerate(acts[:3])],
                "camera": cam, "props": props, "fx": fx, "visual_hint": b["visual"], "transition_in": "cut" if prev_set == set_id or not shots else "cut_new_set",
            }
            shots.append(shot); t += dur; prev_cam = cam_name; prev_set = set_id
    # RE-TIME to the real narration when audio/build/beats.json exists (beat word timings from Whisper on the tightened track)
    bj = os.path.join(ROOT, "audio", "build", "beats.json"); timed = False
    if os.path.exists(bj):
        J = json.load(open(bj)); bt = {b["beat"]: b for b in J["beats"]}; order = [b["beat"] for b in J["beats"]]; timed = True
        for bi, beat in enumerate(order):
            ss = [x for x in shots if x["beat"] == beat]; b0 = 0.0 if bi == 0 else bt[beat]["start"] - 0.06; b1 = (bt[order[bi + 1]]["start"] - 0.06) if bi + 1 < len(order) else J["total"]
            wsum = sum(max(1, len(x["narration"].replace("[pause]", "").split())) for x in ss); acc = b0
            for x in ss:
                d = (b1 - b0) * max(1, len(x["narration"].replace("[pause]", "").split())) / wsum; x["start_s"], x["end_s"] = round(acc, 3), round(acc + d, 3); acc += d
                x["start_frame"], x["end_frame_exclusive"] = round(x["start_s"] * FPS), round(x["end_s"] * FPS)
        t = J["total"]
    durs = [s["end_s"] - s["start_s"] for s in shots]
    todo = sorted({s["set"]["id"] for s in shots if s["set"]["status"] == "to_build"})
    out = {
        "kind": ("shot manifest TIMED TO THE REAL NARRATION (Whisper word timings on the tightened ElevenLabs track)" if timed else "estimated shot manifest — timings at 200 wpm from script.md; re-time to real audio"),
        "fps": FPS, "width": 1920, "height": 1080, "wpm": WPM, "pause_s": PAUSE,
        "total_estimated_s": round(t, 2), "shot_count": len(shots), "avg_shot_s": round(sum(durs) / len(durs), 2), "min_shot_s": round(min(durs), 2), "max_shot_s": round(max(durs), 2),
        "chapters": [{**c, "start_s": next(s["start_s"] for s in shots if s["chapter"] == c["id"]), "end_s": [s for s in shots if s["chapter"] == c["id"]][-1]["end_s"]} for c in chapters],
        "sets_built": sorted(BUILT), "sets_to_build_before_full_render": todo,
        "vocab": {"faces": ["neutral", "warm_smile", "half_lidded_dry", "angry", "sad", "shock", "eyes_closed", "teeth_grit"],
                  "poses": ["idle", "explain_one_hand", "palms_up", "point", "folded_arms", "hand_to_chest", "hand_to_chin", "raised_power_hand", "seated", "back_view", "reaction"],
                  "camera_framings": CAMS},
        "shots": shots,
    }
    json.dump(out, open(os.path.join(ROOT, "shot_manifest.json"), "w"), indent=1)
    print(f"{len(shots)} shots, {t:.1f}s ({t/60:.1f} min), avg {out['avg_shot_s']}s, min {out['min_shot_s']} max {out['max_shot_s']}; to build: {todo}")

if __name__ == "__main__":
    main()
