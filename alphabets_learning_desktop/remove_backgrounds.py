"""
Removes the background from every picture in assets/english and assets/malayalam,
crops each object tightly (no enlarging, so no quality loss) and saves it as a real transparent PNG.
Your originals are copied to  assets/_originals/  first, so nothing is lost.

Run from the app folder:
    py -m pip install "rembg[cpu]" pillow
    py remove_backgrounds.py
The first run downloads a model (about 170 MB). Needs internet once.

Only some pictures?   py remove_backgrounds.py apple ball cat
"""
import shutil, sys
from pathlib import Path
from PIL import Image
from rembg import remove, new_session

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
BACKUP = ASSETS / "_originals"
MAX = 1400         # pictures are only ever shrunk to this, never enlarged
PAD = 0.06         # empty margin around the object

only = {a.lower() for a in sys.argv[1:]}
session = new_session("isnet-general-use")

done = failed = 0
for lang in ("english", "malayalam"):
    folder = ASSETS / lang
    if not folder.exists():
        continue
    for p in sorted(folder.glob("*.*")):
        if p.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp") or p.stat().st_size == 0:
            continue
        if only and p.stem.lower() not in only:
            continue
        try:
            (BACKUP / lang).mkdir(parents=True, exist_ok=True)
            saved = BACKUP / lang / p.name
            if not saved.exists():
                shutil.copy2(p, saved)
            src = Image.open(saved).convert("RGBA")      # always cut from the original
            # alpha matting keeps thin parts (fins, rays, whiskers) and removes halos
            cut = remove(src, session=session, alpha_matting=True,
                         alpha_matting_foreground_threshold=235,
                         alpha_matting_background_threshold=15,
                         alpha_matting_erode_size=6)
            box = cut.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
            if box:
                cut = cut.crop(box)
            w, h = cut.size
            scale = min(1.0, MAX / max(w, h))      # never enlarge: keeps full quality
            if scale < 1.0:
                cut = cut.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
            pad = int(max(cut.size) * PAD)
            canvas = Image.new("RGBA", (cut.width + 2 * pad, cut.height + 2 * pad), (0, 0, 0, 0))
            canvas.paste(cut, (pad, pad), cut)
            canvas.save(folder / (p.stem + ".png"), "PNG")
            if p.suffix.lower() != ".png":
                p.unlink()                    # replaced by the .png version
            done += 1
            print("ok   ", lang, p.name)
        except Exception as e:
            failed += 1
            print("FAIL ", lang, p.name, e)

print(f"\nDone: {done} pictures cleaned, {failed} failed.")
print("Originals are saved in assets/_originals  (copy one back to undo).")