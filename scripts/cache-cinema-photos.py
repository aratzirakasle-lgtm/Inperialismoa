"""Download licensed geographic reference photos to the game's local asset directory."""
import hashlib, json, pathlib, re, time, urllib.parse, urllib.request
from PIL import Image, ImageOps
from io import BytesIO

root = pathlib.Path(__file__).resolve().parents[1]
source = (root / 'js/m3-cinema-photos.mjs').read_text()
manifest = json.loads(source.split('export const PHOTO_SOURCES = ', 1)[1].split(';\nexport const photoSource', 1)[0])
dest = root / 'assets/m3-cinema/photos'
dest.mkdir(parents=True, exist_ok=True)
for name, meta in manifest.items():
    output = dest / (name + '.webp')
    if output.exists():
        continue
    file = meta['file']
    digest = hashlib.md5(file.encode('utf-8')).hexdigest()
    url = 'https://upload.wikimedia.org/wikipedia/commons/' + digest[0] + '/' + digest[:2] + '/' + urllib.parse.quote(file)
    req = urllib.request.Request(url, headers={'User-Agent': 'InperialismoaEducationalPhotoCache/1.0 (https://github.com/aratzirakasle-lgtm/Inperialismoa)'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=50) as response:
                data = response.read(35 * 1024 * 1024)
            with Image.open(BytesIO(data)) as raw:
                image = ImageOps.exif_transpose(raw).convert('RGB')
                if image.width < 1000:
                    raise ValueError('Photo is not high-resolution: ' + name)
                image.thumbnail((1920, 1440), Image.Resampling.LANCZOS)
                image.save(output, 'WEBP', quality=88)
            print(name, image.size, output.stat().st_size)
            break
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))
