# Miniatury portretów: portrety/*.jpg (480x640) -> portrety/m2/ (144x192) i portrety/m3/ (216x288).
# Zmniejszanie Lanczosem z lekkim wyostrzeniem. Uruchom z katalogu repo: python3 narzedzia/miniatury.py
import glob, os
from PIL import Image, ImageFilter
for d, w in (('m2', 144), ('m3', 216)):
    os.makedirs('portrety/' + d, exist_ok=True)
    for f in sorted(glob.glob('portrety/*.jpg')):
        im = Image.open(f).convert('RGB')
        h = round(w * im.height / im.width)
        t = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=0.6, percent=60, threshold=2))
        t.save('portrety/' + d + '/' + os.path.basename(f), quality=90, optimize=True)
