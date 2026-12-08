#!/usr/bin/env python3
"""Draw red boxes on the raw iPhone screenshots and write small WebP files for the page.

Usage (from the repo root):
    python3 tools/mark.py            # raw/<step>.png|jpg -> img/step-<step>.webp
    python3 tools/mark.py --selftest

raw/ is gitignored: originals may show the status bar, other tabs or personal data.
HEIC photos: convert first with `sips -s format png raw/x.heic --out raw/1.png`.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
MAX_W = 900
RED = (229, 50, 45)

# Boxes as fractions of the image (left, top, right, bottom), so any screenshot size works.
# Screenshots from an iPhone on iOS 26 Safari, 2026-12-08.
BOXES: dict[int, list[tuple[float, float, float, float]]] = {
    1: [(0.235, 0.905, 0.345, 0.958)],  # page menu button left of the address
    2: [(0.255, 0.433, 0.805, 0.488)],  # "Chia sẻ"
    3: [(0.065, 0.698, 0.945, 0.757)],  # "Thêm vào Màn hình chính"
    4: [(0.790, 0.338, 0.968, 0.385), (0.752, 0.083, 0.968, 0.145)],  # web app toggle, "Thêm"
}
# Keep only the useful band (top, bottom) so the page does not scroll through empty screen.
CROPS: dict[int, tuple[float, float]] = {1: (0.50, 0.975), 2: (0.33, 0.97), 3: (0.06, 0.80), 4: (0.05, 0.47)}


def mark(src: Image.Image, boxes: list[tuple[float, float, float, float]], crop: tuple[float, float] = (0.0, 1.0)) -> Image.Image:
    img = src.convert("RGB")
    if img.width > MAX_W:
        img = img.resize((MAX_W, round(img.height * MAX_W / img.width)), Image.LANCZOS)
    draw = ImageDraw.Draw(img)
    stroke = max(4, round(img.width * 0.012))
    for left, top, right, bottom in boxes:
        rect = (left * img.width, top * img.height, right * img.width, bottom * img.height)
        draw.rounded_rectangle(rect, radius=stroke * 3, outline=RED, width=stroke)
    return img.crop((0, round(crop[0] * img.height), img.width, round(crop[1] * img.height)))


def run() -> int:
    done = 0
    for step, boxes in BOXES.items():
        raw = next((p for ext in ("png", "jpg", "jpeg", "webp", "PNG", "JPG") if (p := ROOT / "raw" / f"{step}.{ext}").exists()), None)
        if raw is None:
            continue
        out = ROOT / "img" / f"step-{step}.webp"
        # A fresh RGB image carries no EXIF, so location and device data stay out of the repo.
        mark(Image.open(raw), boxes, CROPS.get(step, (0.0, 1.0))).save(out, "WEBP", quality=80, method=6)
        print(f"{raw.name} -> {out.relative_to(ROOT)} ({len(boxes)} box)")
        done += 1
    if done == 0:
        print("no screenshots in raw/ (expected raw/1.png ... raw/5.png)")
    return 0


def selftest() -> int:
    big = Image.new("RGB", (1179, 2556), "white")
    out = mark(big, [(0.1, 0.1, 0.5, 0.2)])
    assert out.size == (900, 1951), out.size
    edge = out.getpixel((round(0.3 * 900), round(0.1 * 1951) + 2))
    assert edge == RED, edge
    assert out.getpixel((450, 1500)) == (255, 255, 255)
    assert mark(Image.new("RGB", (600, 400)), []).size == (600, 400)
    assert mark(Image.new("RGB", (600, 400)), [], (0.5, 1.0)).size == (600, 200)
    print("mark.py selftest: ok")
    return 0


if __name__ == "__main__":
    sys.exit(selftest() if "--selftest" in sys.argv else run())
