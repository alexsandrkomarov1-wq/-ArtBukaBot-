from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

OUT = Path("assets/icons")
OUT.mkdir(parents=True, exist_ok=True)
FONT_CANDIDATES = (
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    Path("/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"),
    Path("C:/Windows/Fonts/arialbd.ttf"),
    Path("C:/Windows/Fonts/segoeuib.ttf"),
)

def load_brand_font(size: int):
    for candidate in FONT_CANDIDATES:
        if candidate.is_file():
            try:
                return ImageFont.truetype(str(candidate), size)
            except OSError:
                continue
    return ImageFont.load_default()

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

    font = load_brand_font(int(size*.235))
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

# Dedicated KOMAROVA_CORE MEDIA launcher identity.
def render_media(size: int) -> Image.Image:
    image = Image.new("RGB", (size, size), (16, 40, 58))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((size*.08, size*.08, size*.92, size*.92),
                           radius=size*.22, fill=(20, 52, 70),
                           outline=(198, 155, 88), width=max(2, size//70))
    draw.ellipse((size*.20, size*.20, size*.80, size*.80),
                 outline=(71, 121, 138), width=max(2, size//55))
    draw.rounded_rectangle((size*.25, size*.34, size*.75, size*.68),
                           radius=size*.055, fill=(233, 227, 213),
                           outline=(198, 155, 88), width=max(2, size//65))
    draw.rectangle((size*.39, size*.29, size*.61, size*.37), fill=(233, 227, 213))
    draw.ellipse((size*.385, size*.365, size*.615, size*.595),
                 fill=(198, 155, 88), outline=(16, 40, 58), width=max(2, size//45))
    draw.ellipse((size*.445, size*.425, size*.555, size*.535), fill=(23, 56, 75))
    star_x, star_y, radius = size*.76, size*.22, size*.045
    draw.polygon([(star_x, star_y-radius), (star_x+radius*.25, star_y-radius*.25),
                  (star_x+radius, star_y), (star_x+radius*.25, star_y+radius*.25),
                  (star_x, star_y+radius), (star_x-radius*.25, star_y+radius*.25),
                  (star_x-radius, star_y), (star_x-radius*.25, star_y-radius*.25)],
                 fill=(244, 217, 158))
    return image

for size in (180, 192, 512):
    target = OUT / f"komarova-core-media-{size}.png"
    render_media(size).save(target, format="PNG", optimize=True)
    print(f"Generated {target}: {size}x{size}")
