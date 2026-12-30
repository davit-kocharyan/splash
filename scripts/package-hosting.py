"""Package the Vite build as a root- or subfolder-safe static website."""
from pathlib import Path
import re
import argparse
import shutil
import zipfile

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', help='Static site output directory')
parser.add_argument('--no-zip', action='store_true', help='Only create the static site folder')
args = parser.parse_args()
target = Path(args.output).resolve() if args.output else root.parent / 'Splash hosting'
if target.exists():
    shutil.rmtree(target)
(target / 'assets').mkdir(parents=True)
for folder in ['images', 'audio', 'fonts']:
    (target / 'assets' / folder).mkdir()

replacements = {}
for source in dist.iterdir():
    if not source.is_file() or source.name == 'index.html' or source.suffix in ['.png', '.wav']:
        continue
    folder = 'fonts' if source.suffix in ['.woff2', '.ttf'] else 'audio' if source.suffix in ['.wav', '.mp3', '.ogg', '.m4a'] else 'images'
    relative = 'assets/' + folder + '/' + source.name
    shutil.copy2(source, target / relative)
    replacements[source.name] = relative

for source in (dist / 'assets').iterdir():
    text = source.read_text()
    for name, relative in replacements.items():
        if source.suffix == '.css':
            text = re.sub(r'url\([\'\"]?(?:\.\./|\./|/)?' + re.escape(name) + r'[\'\"]?\)', 'url(' + relative.removeprefix('assets/') + ')', text)
        elif source.suffix == '.js':
            text = text.replace('/' + name, './' + relative)
    (target / 'assets' / source.name).write_text(text)

html = (dist / 'index.html').read_text()
for name, relative in replacements.items():
    html = html.replace('./' + name, './' + relative).replace('"/' + name, '"./' + relative)
(target / 'index.html').write_text(html)
(target / 'licenses').mkdir()
for name in ['DM-Sans-OFL.txt', 'Outfit-OFL.txt', 'Lilita-One-OFL.txt', 'Fredoka-OFL.txt']:
    shutil.copy2(root / name, target / 'licenses' / name)
(target / 'DEPLOYMENT.txt').write_text('''Splash! — Ocean Adventure | Hosting edition

Upload the CONTENTS of this folder to your hosting directory.
Keep index.html and assets/ together. No build step, database, Node.js,
WordPress plugin, or server-side code is needed on the hosting server.

BLUEHOST
1. Open your domain's document root in File Manager (usually public_html).
2. For yourdomain.com/splash/, create and open a splash folder there.
3. Upload the hosting ZIP into that folder and extract it.
4. Confirm index.html and assets/ are directly inside splash/.
5. Open https://yourdomain.com/splash/ (with the trailing slash).

For the main domain, extract into its document root instead. Check existing
site files before replacing anything. For a subdomain, use its document root.

The same build works at the domain root or within a subfolder. Use HTTPS.
Progress is saved per browser and origin; it does not sync between devices.
A loading screen waits for decoded artwork before the home page appears.
The soundtrack downloads during loading and starts after a player interaction,
subject to browser sound settings.
For updates, upload all new files together, replacing the previous version.

PERMISSIONS
All files must be readable by the web server: use 644 for files and 755 for
folders. This archive explicitly includes those permissions. If an older
upload has silent music and /assets/audio/music.m4a returns 403 Forbidden,
use File Manager > Permissions to set assets/audio/music.m4a to 644. Also
check assets/ and assets/audio/ are 755. Reload the game afterward.

SOURCE BUILD
From the source project: npm ci && npm run build:hosting
The source project is a separate download; this folder contains only the
ready-to-upload game, its assets, and font licenses.
''')
# copy2 preserves source permissions, which may be private (600) for generated
# audio. Apache must be able to read every public asset after ZIP extraction.
target.chmod(0o755)
for path in target.rglob('*'):
    path.chmod(0o755 if path.is_dir() else 0o644)

print(f'Static site: {target}')
if not args.no_zip:
    archive = root.parent / 'Splash hosting.zip'
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as out:
        for path in sorted(target.rglob('*')):
            out.write(path, path.relative_to(target))
    print(f'Hosting ZIP: {archive.stat().st_size:,} bytes')
