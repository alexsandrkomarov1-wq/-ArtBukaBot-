from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import posixpath
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
files = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
html_files = sorted(p for p in files if p.endswith((".html", ".htm")))
# Some generated status pages do not carry data-baseurl on their html element.
# Fall back to the repository's Jekyll configuration so absolute project URLs
# are normalized consistently during the pre-release navigation audit.
configured_baseurl = ""
config_path = Path("_config.yml")
if config_path.is_file():
    for line in config_path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.strip().startswith("baseurl:"):
            configured_baseurl = line.split(":", 1)[1].strip().strip("\\\"'").rstrip("/")
            break
class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.baseurl = ""
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.baseurl = a.get("data-baseurl", "")
        for key in ("href", "src", "poster"):
            if key in a:
                self.links.append((tag, key, a[key], a.get("target", "")))

missing = []
internal = external = blank = 0
for page in html_files:
    source = (root / page).read_text(encoding="utf-8", errors="replace")
    parser = LinkParser()
    parser.feed(source)
    baseurl = parser.baseurl.rstrip("/") or configured_baseurl
    has_router = "kc-link-routing.js" in source
    for tag, key, raw, target in parser.links:
        raw = raw.strip()
        if not raw or raw.startswith(("#", "mailto:", "tel:", "sms:", "tg:", "vk:", "javascript:", "data:")):
            continue
        if target.lower() == "_blank":
            blank += 1
            if not has_router:
                missing.append((page, "target=_blank without in-app router", raw))
        u = urlsplit(raw)
        if u.scheme in ("http", "https") and u.netloc not in ("alexsandrkomarov1-wq.github.io", "localhost", "appassets.androidplatform.net"):
            external += 1
            continue
        if u.netloc and u.netloc not in ("alexsandrkomarov1-wq.github.io", "localhost", "appassets.androidplatform.net"):
            external += 1
            continue
        path = unquote(u.path)
        if not path:
            continue
        # release.json is generated later by the Pages workflow, after this navigation audit.
        # Compare after removing the configured baseurl so both relative and absolute site URLs work.
        release_candidate = path.lstrip("/")
        if baseurl and (release_candidate == baseurl.lstrip("/") or release_candidate.startswith(baseurl.lstrip("/") + "/")):
            release_candidate = release_candidate[len(baseurl.lstrip("/")):].lstrip("/")
        # Defer only this known generated artifact; every other local path is still checked.
        if release_candidate == "release.json" and "release.json" not in files:
            continue
        if path.startswith("/") and baseurl and (path == baseurl or path.startswith(baseurl + "/")):
            path = path[len(baseurl):].lstrip("/")
        elif path.startswith("/"):
            path = path.lstrip("/")
        else:
            path = posixpath.normpath(posixpath.join(posixpath.dirname(page), path))
        if path in ("", "."):
            path = "index.html"
        candidates = [path]
        if path.endswith("/"):
            candidates.insert(0, path + "index.html")
        elif "." not in posixpath.basename(path):
            candidates.extend((path + "/index.html", path + ".html"))
        if any(candidate in files for candidate in candidates):
            internal += 1
        else:
            missing.append((page, f"unresolved {tag}.{key}", raw))
js_files = [p for p in files if p.endswith(".js") and p.startswith("assets/js/")]
for path in js_files:
    source = (root / path).read_text(encoding="utf-8", errors="replace")
    if "window.open(" in source:
        missing.append((path, "new-window API is forbidden in app navigation", "window.open("))
if missing:
    for item in missing[:60]:
        print("FAIL:", *item)
    raise SystemExit(f"In-app navigation audit failed: {len(missing)} issue(s)")
print(f"In-app navigation audit: OK · {len(html_files)} pages · {internal} internal links · {external} external links · {blank} target=_blank links routed inside the app")
