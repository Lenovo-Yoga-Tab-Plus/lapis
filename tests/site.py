"""Check local links and the two public hardware tables in the staged site."""
from html.parser import HTMLParser
from pathlib import Path
from sys import argv
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.status = []
        self.in_status = False
        self.feed(path.read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate id {attrs['id']}"
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if key in attrs:
                self.links.append(urlsplit(attrs[key]))
        if "data-status-table" in attrs:
            self.in_status = True
        if self.in_status and tag == "tr":
            self.status.append([])

    def handle_data(self, data):
        if self.in_status and self.status and data.strip():
            self.status[-1].append(data.strip())

    def handle_endtag(self, tag):
        if tag == "table":
            self.in_status = False


root = Path(argv[1]).resolve()
pages = {path: Page(path) for path in root.glob("*.html")}
for path, page in pages.items():
    for link in page.links:
        if link.scheme or link.netloc:
            continue
        target = (path.parent / unquote(link.path)).resolve() if link.path else path
        assert target.is_relative_to(root) and target.is_file(), (path, link)
        if link.fragment:
            assert unquote(link.fragment) in pages[target].ids, (path, link)

status = pages[root / "hardware.html"].status
assert status and status == pages[root / "index.html"].status, "Hardware tables differ"
print(f"Checked {len(pages)} pages and {len(status) - 1} hardware entries")
