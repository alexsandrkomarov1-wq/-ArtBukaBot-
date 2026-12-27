from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build"
ASSETS = ROOT / "assets"
OUT.mkdir(parents=True, exist_ok=True)
ASSETS.mkdir(parents=True, exist_ok=True)

def draw(size: int) -> Image.Image:
    image = Image.new("RGB", (size, size), (13, 24, 36))
    d = ImageDraw.Draw(image)
    c = size / 2
    d.rounded_rectangle((size*.045, size*.045, size*.955, size*.955), radius=size*.22,
                        fill=(16, 34, 48), outline=(201, 168, 103), width=max(2, size//90))
    d.ellipse((size*.12, size*.12, size*.88, size*.88), outline=(54, 127, 133), width=max(2, size//70))
    d.ellipse((size*.19, size*.19, size*.81, size*.81), outline=(201, 168, 103), width=max(2, size//100))
    d.arc((size*.08, size*.08, size*.92, size*.92), 205, 330, fill=(90, 196, 184), width=max(2, size//38))
    d.arc((size*.14, size*.14, size*.86, size*.86), 25, 150, fill=(201, 168, 103), width=max(2, size//48))
    d.ellipse((size*.255, size*.255, size*.745, size*.745), fill=(21, 47, 64),
              outline=(90, 196, 184), width=max(2, size//96))
    font_candidates = (
        Path("C:/Windows/Fonts/arialbd.ttf"),
        Path("C:/Windows/Fonts/seguisb.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
        Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"),
    )
    font_path = next((candidate for candidate in font_candidates if candidate.is_file()), None)
    font = ImageFont.truetype(str(font_path), int(size*.25)) if font_path else ImageFont.load_default()
    text = "ИК"
    box = d.textbbox((0, 0), text, font=font)
    d.text((c-(box[2]-box[0])/2, c-(box[3]-box[1])/2-box[1]-size*.01),
           text, font=font, fill=(245, 224, 177))
    for angle, color in ((35, (90, 196, 184)), (215, (201, 168, 103)), (325, (90, 196, 184))):
        rad = math.radians(angle)
        x, y = c + math.cos(rad)*size*.405, c + math.sin(rad)*size*.405
        rr = size*.022
        d.ellipse((x-rr, y-rr, x+rr, y+rr), fill=color)
    return image

draw(256).save(OUT / "icon.ico", format="ICO", sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
draw(256).save(ASSETS / "app-icon.ico", format="ICO", sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
draw(512).save(OUT / "icon.png", format="PNG", optimize=True)
draw(1024).save(OUT / "icon.icns", format="ICNS")
print(f"Generated Windows, Linux and macOS icons in {OUT} and {ASSETS}")
