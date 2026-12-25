
"""
Removes the background from every picture in assets/malayalam,
crops each object tightly (without enlarging) and saves it
as a real transparent PNG.

Original pictures are backed up to:
assets/_originals/malayalam/

Run from the app folder:

    py -m pip install "rembg[cpu]" pillow
    py remove_backgrounds.py

The first run downloads the AI model (about 170 MB).
Internet is required for the first run.

To process selected pictures only:

    py remove_backgrounds.py amma aana
"""

import shutil
import sys
from pathlib import Path

from PIL import Image
from rembg import remove, new_session


# --------------------------------------------------
# FOLDER SETTINGS
# --------------------------------------------------

ROOT = Path(__file__).resolve().parent

ASSETS = ROOT / "assets"

# Malayalam pictures folder
FOLDER = ASSETS / "malayalam"

# Original image backup folder
BACKUP = ASSETS / "_originals" / "malayalam"


# --------------------------------------------------
# IMAGE SETTINGS
# --------------------------------------------------

MAX = 1400       # Never enlarge images
PAD = 0.06       # Transparent margin around object


# --------------------------------------------------
# SELECTED IMAGE FILTER
# --------------------------------------------------

only = {a.lower() for a in sys.argv[1:]}


# --------------------------------------------------
# LOAD BACKGROUND REMOVAL MODEL
# --------------------------------------------------

print("Loading background removal model...")

session = new_session("isnet-general-use")


# --------------------------------------------------
# CHECK FOLDER
# --------------------------------------------------

if not FOLDER.exists():
    print("ERROR: Malayalam assets folder not found!")
    print("Expected location:", FOLDER)
    sys.exit(1)


# --------------------------------------------------
# PROCESS IMAGES
# --------------------------------------------------

done = 0
failed = 0

for p in sorted(FOLDER.glob("*.*")):

    if p.suffix.lower() not in (
        ".png", ".jpg", ".jpeg", ".webp"
    ):
        continue

    if p.stat().st_size == 0:
        continue

    if only and p.stem.lower() not in only:
        continue

    try:

        # Create backup folder
        BACKUP.mkdir(parents=True, exist_ok=True)

        # Preserve original image
        saved = BACKUP / p.name

        if not saved.exists():
            shutil.copy2(p, saved)

        # Always process the original image
        src = Image.open(saved).convert("RGBA")

        # Remove background
        cut = remove(
            src,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=235,
            alpha_matting_background_threshold=15,
            alpha_matting_erode_size=6
        )

        # Tight cropping around the object
        box = cut.getchannel("A").point(
            lambda v: 255 if v > 20 else 0
        ).getbbox()

        if box:
            cut = cut.crop(box)

        # Resize only when image exceeds MAX
        w, h = cut.size

        scale = min(1.0, MAX / max(w, h))

        if scale < 1.0:
            cut = cut.resize(
                (
                    max(1, int(w * scale)),
                    max(1, int(h * scale))
                ),
                Image.LANCZOS
            )

        # Add transparent padding
        pad = int(max(cut.size) * PAD)

        canvas = Image.new(
            "RGBA",
            (
                cut.width + 2 * pad,
                cut.height + 2 * pad
            ),
            (0, 0, 0, 0)
        )

        canvas.paste(cut, (pad, pad), cut)

        # Save as transparent PNG
        output = FOLDER / (p.stem + ".png")

        canvas.save(output, "PNG")

        # Remove old JPG/WEBP after PNG is saved
        if p.suffix.lower() != ".png":
            p.unlink()

        done += 1

        print("OK   ", p.name)

    except Exception as e:

        failed += 1

        print("FAIL ", p.name, e)


# --------------------------------------------------
# FINAL REPORT
# --------------------------------------------------

print("\n--------------------------------")
print("MALAYALAM BACKGROUND REMOVAL DONE")
print("--------------------------------")

print("Pictures cleaned:", done)
print("Pictures failed:", failed)

print("\nOriginals are safely stored in:")
print(BACKUP)

print("\nAll cleaned images are saved as transparent PNGs.")
