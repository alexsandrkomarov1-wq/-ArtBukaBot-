#!/usr/bin/env python3
"""Validate the intentionally small public SEO surface in a built Jekyll site."""
from pathlib import Path
from urllib.parse import urlparse
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
BASE = "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-"
PUBLIC = [
    "/",
    "/about/",
    "/downloads/",
    "/support/",
    "/privacy/",
    "/code-signing-policy/",
]
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}

def fail(message):
    raise SystemExit("SEO VALIDATION FAILED: " + message)

robots_path = ROOT / "robots.txt"
sitemap_path = ROOT / "sitemap.xml"
if not robots_path.is_file():
    fail("robots.txt missing from generated site")
if not sitemap_path.is_file():
    fail("sitemap.xml missing from generated site")

robots = robots_path.read_text(encoding="utf-8")
expected_sitemap_line = "Sitemap: " + BASE + "/sitemap.xml"
if expected_sitemap_line not in robots:
    fail("robots.txt does not advertise the canonical sitemap URL")

try:
    tree = ET.parse(sitemap_path)
except ET.ParseError as exc:
    fail("sitemap.xml is invalid XML: " + str(exc))

locs = [node.text.strip() for node in tree.findall(".//sm:loc", NS)]
expected = [BASE + path for path in PUBLIC]
if locs != expected:
    fail("sitemap URL list/order differs from the explicit public allowlist: " + repr(locs))

for path, canonical in zip(PUBLIC, expected):
    output = ROOT / ("index.html" if path == "/" else path.lstrip("/") + "index.html")
    if not output.is_file():
        fail("public sitemap page was not generated: " + str(output))
    html = output.read_text(encoding="utf-8", errors="replace")
    canonicals = re.findall(
        r'<link\\b(?=[^>]*\\brel=["\\']canonical["\\'])(?=[^>]*\\bhref=["\\']([^"\\']+)["\\'])[^>]*>',
        html,
        flags=re.I,
    )
    if canonicals != [canonical]:
        fail(f"{path} canonical mismatch: {canonicals!r}, expected {canonical!r}")
    if re.search(r'<meta\\b(?=[^>]*\\bname=["\\']robots["\\'])(?=[^>]*\\bcontent=["\\'][^"\\']*noindex)', html, re.I):
        fail(f"{path} is marked noindex")

print(f"SEO validation passed: robots.txt, valid sitemap ({len(locs)} public URLs), canonicals and indexability.")
