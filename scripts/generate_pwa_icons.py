from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

OUT = Path("assets/icons")
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def render(size: int) -> Image.Image:
    image = Image.new("RGB", (size, size), (250, 246, 251))
    draw = ImageDraw.Draw(image)
    center = size / 2

    # Soft lilac-to-rose vertical gradient, rendered once at icon build time.
    top = (250, 244, 251)
    bottom = (235, 230, 249)
    pixels = image.load()
    for y in range(size):
        t = y / max(1, size - 1)
        color = tuple(round(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        draw.line((0, y, size, y), fill=color)

    # A quiet celestial halo with generous negative space.
    draw.ellipse((size*.105, size*.105, size*.895, size*.895),
                 outline=(221, 197, 220), width=max(2, size//85))
    draw.ellipse((size*.17, size*.17, size*.83, size*.83),
                 outline=(196, 184, 225), width=max(2, size//110))
    draw.arc((size*.10, size*.10, size*.90, size*.90), 205, 330,
             fill=(190, 151, 190), width=max(2, size//38))
    draw.arc((size*.15, size*.15, size*.85, size*.85), 25, 150,
             fill=(205, 174, 133), width=max(2, size//48))

    draw.ellipse((size*.255, size*.255, size*.745, size*.745),
                 fill=(255, 251, 253), outline=(214, 194, 224),
                 width=max(2, size//90))

    font = ImageFont.truetype(FONT, int(size*.235))
    label = "ИК"
    box = draw.textbbox((0, 0), label, font=font)
    draw.text((center-(box[2]-box[0])/2,
               center-(box[3]-box[1])/2-box[1]-size*.012),
              label, font=font, fill=(112, 91, 132))

    # Small four-point stars, deliberately static and low contrast.
    def star(x, y, radius, color):
        draw.polygon([(x, y-radius), (x+radius*.24, y-radius*.24),
                      (x+radius, y), (x+radius*.24, y+radius*.24),
                      (x, y+radius), (x-radius*.24, y+radius*.24),
                      (x-radius, y), (x-radius*.24, y-radius*.24)], fill=color)

    star(size*.76, size*.25, size*.045, (205, 174, 133))
    star(size*.23, size*.69, size*.035, (183, 157, 203))
    star(size*.72, size*.75, size*.022, (190, 151, 190))
    return image

for size in (180, 192, 512):
    target = OUT / f"ira-komarova-{size}.png"
    render(size).save(target, format="PNG", optimize=True)
    print(f"Generated {target}: {size}x{size}")
