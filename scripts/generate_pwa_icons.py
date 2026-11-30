from pathlib import Path
import cairosvg

source = Path("assets/icons/artem-bulakov.svg")
if not source.is_file():
    raise SystemExit("Branded SVG icon is missing")
for size in (192, 512):
    target = Path(f"assets/icons/artem-bulakov-{size}.png")
    cairosvg.svg2png(url=str(source), write_to=str(target), output_width=size, output_height=size)
    print(f"Generated {target} ({size}x{size})")
