"""
Creates FEMALE voice recordings (mp3) for every letter and word in data.js.
  English   : en-US-JennyNeural   (female)
  Malayalam : ml-IN-SobhanaNeural (female)
Needs internet ONCE, while generating. Afterwards the app plays the mp3 files
offline, with no voice installed on the computer.

Usage:   py make_voices.py                  (skips files that already exist)
         py make_voices.py --force          (re-creates everything)
         py make_voices.py --only ru,kha    (re-creates just these ids, e.g. ka, kha, ru)

FIXING A WRONG MALAYALAM PRONUNCIATION
Add the letter's id and a different spelling to SAY below, then run
   py make_voices.py --only <id>
Example: SAY = {"letter:ru": "ഋ", "word:oonjal": "ഊഞ്ഞാൽ"}
Keys are "letter:<id>" or "word:<id>"; the ids are in data.js. Try spelling the
sound the way it should be read until it sounds right.
Edit VOICE_EN / VOICE_ML below to try another voice (list: py -m edge_tts --list-voices).
"""
import asyncio, re, sys
from pathlib import Path

VOICE_EN = "en-US-JennyNeural"
VOICE_ML = "ml-IN-SobhanaNeural"
RATE = "-15%"          # slower is clearer for children
SAY = {}                # pronunciation fixes, see above

ROOT = Path(__file__).resolve().parent
FORCE = "--force" in sys.argv
ONLY = set()
if "--only" in sys.argv:
    i = sys.argv.index("--only")
    ONLY = {x.strip() for x in sys.argv[i + 1].split(",")} if i + 1 < len(sys.argv) else set()
    FORCE = True

# English letter names, so "A" is read as the letter and not the word "a"
LETTER_NAMES = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    ["ay","bee","see","dee","ee","eff","gee","aitch","eye","jay","kay","el","em",
     "en","oh","pee","cue","are","ess","tee","you","vee","double you","ex","why","zee"]))

def load_items():
    src = (ROOT / "data.js").read_text(encoding="utf-8")
    items = []   # (language, id, letter_text, word_text)
    for cap, word in re.findall(r'\bE\("([^"]+)","([^"]*)"', src):
        items.append(("english", cap.lower(), LETTER_NAMES.get(cap, cap), word))
    for id_, letter, word in re.findall(r'\bM\("([^"]+)","([^"]+)","([^"]*)"', src):
        items.append(("malayalam", id_, letter, word))
    return items

async def main():
    try:
        import edge_tts
    except ImportError:
        print("Please run:  py -m pip install edge-tts"); return
    items = load_items()
    jobs = []
    for lang, id_, letter, word in items:
        out = ROOT / "assets" / "audio" / lang
        out.mkdir(parents=True, exist_ok=True)
        voice = VOICE_EN if lang == "english" else VOICE_ML
        if ONLY and id_ not in ONLY:
            continue
        jobs.append((out / f"{id_}-letter.mp3", SAY.get(f"letter:{id_}", letter), voice))
        if word:
            jobs.append((out / f"{id_}-word.mp3", SAY.get(f"word:{id_}", word), voice))
    # the "Super!" shown when a letter is traced (Level 2)
    if not ONLY or "super" in ONLY:
        out = ROOT / "assets" / "audio" / "english"
        out.mkdir(parents=True, exist_ok=True)
        jobs.append((out / "super.mp3", "Super!", VOICE_EN))
    made = failed = 0
    for path, text, voice in jobs:
        if path.exists() and not FORCE:
            continue
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, voice, rate=RATE).save(str(path))
                made += 1; print("ok  ", path.name); break
            except Exception as e:
                if attempt == 2:
                    failed += 1; print("FAIL", path.name, e)
                else:
                    await asyncio.sleep(1.5)
    print(f"\nDone. Created {made} files, {failed} failed, total wanted {len(jobs)}.")

asyncio.run(main())
