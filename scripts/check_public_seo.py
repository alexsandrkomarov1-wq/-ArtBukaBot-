#!/usr/bin/env python3
"""Validate the intentionally small public SEO surface in a built Jekyll site."""
from html.parser import HTMLParser
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
BASE = "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-"
GOOGLE_VERIFICATION = "google906c0d53a84665ad.html"
GOOGLE_VERIFICATION_BODY = "google-site-verification: google906c0d53a84665ad.html"
PUBLIC = ["/", "/about/", "/downloads/", "/documentation/", "/support/", "/privacy/", "/code-signing-policy/"]
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}

def fail(message):
    raise SystemExit("SEO VALIDATION FAILED: " + message)

class HeadAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.noindex = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag.lower() == "link":
            rel = values.get("rel", "").lower().split()
            if "canonical" in rel:
                self.canonicals.append(values.get("href", ""))
        elif tag.lower() == "meta":
            if values.get("name", "").lower() == "robots":
                if "noindex" in values.get("content", "").lower():
                    self.noindex = True

verification_path = ROOT / GOOGLE_VERIFICATION
if not verification_path.is_file():
    fail("Google Search Console verification HTML was not copied to the Pages root")
if verification_path.read_text(encoding="utf-8").strip() != GOOGLE_VERIFICATION_BODY:
    fail("Google Search Console verification HTML content does not match the owner token")

robots_path = ROOT / "robots.txt"
sitemap_path = ROOT / "sitemap.xml"
if not robots_path.is_file():
    fail("robots.txt missing from generated site")
if not sitemap_path.is_file():
    fail("sitemap.xml missing from generated site")

robots = robots_path.read_text(encoding="utf-8")
if "Sitemap: " + BASE + "/sitemap.xml" not in robots:
    fail("robots.txt does not advertise the canonical sitemap URL")

try:
    tree = ET.parse(sitemap_path)
except ET.ParseError as exc:
    fail("sitemap.xml is invalid XML: " + str(exc))

locs = [node.text.strip() for node in tree.findall(".//sm:loc", NS)]
expected = [BASE + path for path in PUBLIC]
if locs != expected:
    fail("sitemap differs from the explicit public allowlist: " + repr(locs))

for path, canonical in zip(PUBLIC, expected):
    output = ROOT / ("index.html" if path == "/" else path.lstrip("/") + "index.html")
    if not output.is_file():
        fail("public sitemap page was not generated: " + str(output))
    parser = HeadAudit()
    parser.feed(output.read_text(encoding="utf-8", errors="replace"))
    if parser.canonicals != [canonical]:
        fail(f"{path} canonical mismatch: {parser.canonicals!r}, expected {canonical!r}")
    if parser.noindex:
        fail(f"{path} is marked noindex")

print(f"SEO validation passed: Google verification HTML, robots.txt, valid sitemap ({len(locs)} public URLs), canonicals and indexability.")
