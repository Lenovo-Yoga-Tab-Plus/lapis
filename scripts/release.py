"""Edit release.json and run python3 scripts/release.py to refresh software.html."""
from datetime import date
from html import escape
import json
from pathlib import Path
import re
import sys
from uuid import UUID

root = Path(__file__).resolve().parents[1]
release = json.loads((root / 'release.json').read_text())
day = date.fromisoformat(release['date'])
stamp = f'<time datetime="{day}">{day.day} {day:%B %Y}</time>'
page = root / 'software.html'
original = page.read_text()
html = original


def update(pattern, value):
    global html
    html, count = re.subn(pattern, lambda _: value, html)
    if count != 1:
        raise ValueError(f'Expected one release field matching {pattern}, found {count}')


update(r'(?<=Prebuilt images from ).*?(?=, in GNOME)', stamp)
update(r'(?<=<p id="release-summary">).*?(?=</p>)',
       f'Images released on {stamp}. ' + escape(release['summary']))
for distro, directory in [('fedora', 'output'), ('endeavouros', 'images')]:
    for desktop in ('gnome', 'plasma'):
        job = UUID(release['jobs'][f'{distro}-{desktop}'])
        prefix = f'{distro}-lapis-{desktop}-'
        url = f'https://output.circle-artifacts.com/output/job/{job}/artifacts/0'
        update(r'https://output\.circle-artifacts\.com/[^"]+/' + prefix + r'\d{8}\.zip',
               f'{url}/{directory}/{prefix}{day:%Y%m%d}.zip')

if '--check' in sys.argv:
    if html != original:
        sys.exit('Run python3 scripts/release.py to sync software.html with release.json')
else:
    page.write_text(html)
