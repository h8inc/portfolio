"""Bring the finished pictures of the buildings from brestnik-houses into the site.

    uv run --with numpy --with pillow python scripts/brestnik/pictures.py

They are rendered there by scripts/photos.py (out/photos, 1920 x 1080). Here they only get a light finish and a smaller file.
"""
import os, pathlib
import numpy as np
from PIL import Image, ImageFilter

REPO = pathlib.Path(__file__).resolve().parents[2]
SRC = pathlib.Path(os.environ.get("BRESTNIK_HOUSES", REPO.parent / "brestnik-houses")) / "out/photos"
IMG = REPO / "public/assets/brestnik"
# name on the site: (render, lift of the shadows, warmth, colour)
PICTURES = {
    "view-street": ("ulitsa", 0.00, 0.00, 1.04), "view-roof": ("pokriv", 0.03, 0.02, 1.05), "view-garden": ("gradina", 0.04, 0.02, 1.04),
    "view-dusk": ("zdrach", 0.14, 0.02, 1.12), "view-air": ("otgore", 0.02, 0.01, 1.03), "view-meadow": ("livada", 0.02, 0.01, 1.04),
    "view-orchard": ("ovoshtna", 0.03, 0.01, 1.04), "view-jacuzzi": ("dzhakuzi", 0.05, 0.01, 1.10),
    "view-jasmine": ("zhasmin", 0.04, 0.02, 1.04),
}


def finish(im, lift, warm, colour):
    a = np.asarray(im.convert("RGB"), np.float32) / 255
    a = a + lift * 4 * a * (1 - a) ** 3                                   # opens the shadows, leaves black and white alone
    grey = (.2126 * a[..., 0] + .7152 * a[..., 1] + .0722 * a[..., 2])[..., None]
    a = grey + (a - grey) * colour
    a *= np.array([1 + warm, 1, 1 - warm], np.float32)
    h, w = a.shape[:2]; y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    a *= (1 - .07 * np.clip(x * x + y * y - .7, 0, None))[..., None]      # a touch darker in the corners
    glow = Image.fromarray((np.clip(a - .82, 0, 1) * 255 * 3).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 160))
    a = a + (1 - a.clip(0, 1)) * np.asarray(glow, np.float32) / 255 * .10  # lamps and sky bloom a little, as in a lens
    return Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 35, 2))


if __name__ == "__main__":
    for name, (src, *look) in PICTURES.items():
        out = IMG / f"{name}.webp"
        picture = finish(Image.open(SRC / f"{src}.png"), *look)
        picture.save(out, quality=80, method=6)
        picture.resize((1200, round(1200 * picture.height / picture.width)), Image.LANCZOS).save(IMG / f"{name}-s.webp", quality=72, method=6)  # for phones
        print(name, f"{out.stat().st_size / 1e3:.0f} kB")
