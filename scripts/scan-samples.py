"""Turns two clean samples into realistic paper copies. Run by `pnpm samples`.

Needs Python with Pillow, and pdftoppm (Poppler). The handwriting font ships with macOS.
"""
import random
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

SAMPLES = Path(__file__).parent.parent / "public" / "samples"
HANDWRITING = "/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf"
PRINT = "/System/Library/Fonts/Supplemental/Courier New Bold.ttf"
BLUE_INK = (32, 58, 150)
RED_INK = (178, 42, 48)


def main():
    random.seed(7)  # Same dirt on every run.
    save(stamped_scan(render("low-limits", dpi=170)), "low-limits", dpi=170)
    save(fax(render("expired", dpi=130)), "expired", dpi=130)
    for sample in SAMPLES.glob("*.pdf"):
        run_pdftoppm(sample, sample.with_suffix(""), dpi=60)


def stamped_scan(page):
    """An office scan: tilted, grey, stamped on arrival and annotated by hand."""
    width, height = page.size
    page = multiply(page, stamp("RECEIVED\nSEP 17 2026", RED_INK), (int(width * 0.42), int(height * 0.735)))
    write(page, "waiver ??  call agent", (int(width * 0.50), int(height * 0.565)), 40, BLUE_INK)
    write(page, "J. Marlow", (int(width * 0.74), int(height * 0.675)), 46, BLUE_INK)
    page = tilt(page, 1.4)
    page = ImageChops.multiply(page, uneven_light(page.size))
    return speckle(page.filter(ImageFilter.GaussianBlur(0.7)), amount=1500)


def fax(page):
    """A fax: pure black and white, coarse, with a transmission line on top."""
    page = tilt(page, -0.9).convert("L").filter(ImageFilter.GaussianBlur(0.6))
    page = speckle(page.convert("RGB"), amount=900).convert("L")
    page = page.point(lambda level: 255 if level > 165 else 0).convert("RGB")
    ImageDraw.Draw(page).text(
        (60, 8), "NOV 20 2025 10:42AM   JUNIPER ST INS   510 555 0142   P. 01/01", fill="black", font=ImageFont.truetype(PRINT, 17)
    )
    return page


def stamp(text, ink):
    image = Image.new("RGB", (430, 170), "white")
    draw = ImageDraw.Draw(image)
    draw.rectangle((8, 8, 421, 161), outline=ink, width=6)
    draw.multiline_text((215, 85), text, fill=ink, font=ImageFont.truetype(PRINT, 46), anchor="mm", align="center")
    return image.rotate(9, expand=True, fillcolor="white", resample=Image.BICUBIC)


def multiply(page, ink, position):
    """Lays ink over the page, so that the print below stays visible."""
    layer = Image.new("RGB", page.size, "white")
    layer.paste(ink, position)
    return ImageChops.multiply(page, layer)


def write(page, text, position, size, ink):
    ImageDraw.Draw(page).text(position, text, fill=ink, font=ImageFont.truetype(HANDWRITING, size))


def tilt(page, degrees):
    return page.rotate(degrees, fillcolor="white", resample=Image.BICUBIC)


def uneven_light(size):
    """Darker toward the right edge, as when the lid of the scanner is not closed."""
    shade = Image.new("L", (100, 1))
    shade.putdata([int(246 - 34 * (x / 99) ** 5) for x in range(100)])
    return shade.resize(size).convert("RGB")


def speckle(page, amount):
    draw = ImageDraw.Draw(page)
    for _ in range(amount):
        x, y = random.randrange(page.width), random.randrange(page.height)
        level = random.randrange(60, 200)
        draw.point((x, y), fill=(level, level, level))
    return page


def render(name, dpi):
    target = SAMPLES / name
    run_pdftoppm(target.with_suffix(".pdf"), target, dpi)
    return Image.open(target.with_suffix(".png")).convert("RGB")


def run_pdftoppm(source, target, dpi):
    subprocess.run(["pdftoppm", "-r", str(dpi), "-png", "-singlefile", source, target], check=True)


def save(page, name, dpi):
    page.save(SAMPLES / f"{name}.pdf", resolution=dpi, quality=70)


main()
