# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Numbered frames on one sheet: uv run sheet.py film.mp4 out.jpg [--from 0] [--to 0] [--every 12] [--cols 6] [--width 320]"""
import argparse, glob, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("film"); p.add_argument("out")
for name, default in (("from", 0), ("to", 0), ("every", 12), ("cols", 6), ("width", 320)):
    p.add_argument(f"--{name}", type=int, default=default, dest=name + "_")
a = p.parse_args()
with tempfile.TemporaryDirectory() as d:
    last = a.to_ or 10**9
    pick = f"select='between(n,{a.from_},{last})*not(mod(n-{a.from_},{a.every_}))',scale={a.width_}:-1"
    subprocess.run(["ffmpeg", "-v", "error", "-i", a.film, "-vf", pick, "-fps_mode", "passthrough", f"{d}/%05d.png"], check=True)
    files = sorted(glob.glob(d + "/*.png"))
    if not files:
        raise SystemExit("no frames in that range")
    w, h = Image.open(files[0]).size
    sheet = Image.new("RGB", (a.cols_ * (w + 3), -(-len(files) // a.cols_) * (h + 3)), (70, 70, 70))
    draw, font = ImageDraw.Draw(sheet), ImageFont.load_default(15)
    for i, f in enumerate(files):
        at = (i % a.cols_ * (w + 3), i // a.cols_ * (h + 3))
        sheet.paste(Image.open(f).convert("RGB"), at)
        draw.text((at[0] + 4, at[1] + 2), str(a.from_ + i * a.every_), fill=(255, 220, 0), font=font)
    sheet.save(a.out, quality=88)
