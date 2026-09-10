"""Optional geometric asset renderer. Requires Pillow; not needed for normal builds."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BG, GOLD = '#0b1114', '#e0be75'

def render(canvas_size, mark_size, destination):
    scale = 2
    im = Image.new('RGB', (canvas_size * scale, canvas_size * scale), BG)
    draw = ImageDraw.Draw(im)
    factor = mark_size * scale / 512
    offset = (canvas_size - mark_size) * scale / 2
    coords = lambda values: tuple(offset + v * factor for v in values)
    draw.ellipse(coords((86, 86, 426, 426)), outline=GOLD, width=max(1, round(5 * factor)))
    for y in (196, 256, 316):
        draw.line(coords((166, y, 346, y)), fill=GOLD, width=max(1, round(24 * factor)))
    destination.parent.mkdir(parents=True, exist_ok=True)
    im.resize((canvas_size, canvas_size), Image.Resampling.LANCZOS).save(destination, optimize=True)

for size, name in [(192, 'icon-192.png'), (512, 'icon-512.png'), (180, 'apple-touch-icon.png')]:
    render(size, size, ROOT / 'dist/icons' / name)
native = ROOT / 'ios/App/App/Assets.xcassets'
if native.exists():
    render(1024, 1024, native / 'AppIcon.appiconset/AppIcon-512@2x.png')
    for name in ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']:
        render(2732, 420, native / 'Splash.imageset' / name)
