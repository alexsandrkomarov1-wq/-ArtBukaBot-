from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

OUT = Path("assets/icons")
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def render(size: int) -> Image.Image:
    image = Image.new("RGB", (size, size), (13, 24, 36))
    draw = ImageDraw.Draw(image)
    center = size / 2
    draw.rounded_rectangle((size*.045, size*.045, size*.955, size*.955),
        radius=size*.22, fill=(16,34,48), outline=(201,168,103), width=max(2,size//90))
    draw.ellipse((size*.12,size*.12,size*.88,size*.88),outline=(54,127,133),width=max(2,size//70))
    draw.ellipse((size*.19,size*.19,size*.81,size*.81),outline=(201,168,103),width=max(2,size//100))
    draw.arc((size*.08,size*.08,size*.92,size*.92),205,330,fill=(90,196,184),width=max(2,size//38))
    draw.arc((size*.14,size*.14,size*.86,size*.86),25,150,fill=(201,168,103),width=max(2,size//48))
    draw.ellipse((size*.255,size*.255,size*.745,size*.745),fill=(21,47,64),
        outline=(90,196,184),width=max(2,size//96))
    font = ImageFont.truetype(FONT, int(size*.25))
    label = "АБ"
    box = draw.textbbox((0,0),label,font=font)
    draw.text((center-(box[2]-box[0])/2,center-(box[3]-box[1])/2-box[1]-size*.01),
        label,font=font,fill=(245,224,177))
    for angle, color in ((35,(90,196,184)),(215,(201,168,103)),(325,(90,196,184))):
        rad=math.radians(angle); x=center+math.cos(rad)*size*.405; y=center+math.sin(rad)*size*.405
        radius=size*.022
        draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=color)
    return image

for size in (192,512):
    target=OUT / f"artem-bulakov-{size}.png"
    render(size).save(target,format="PNG",optimize=True)
    print(f"Generated {target}: {size}x{size}")
