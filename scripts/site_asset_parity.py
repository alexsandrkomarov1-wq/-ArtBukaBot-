#!/usr/bin/env python3
"""Create and verify a SHA-256 manifest for the complete published static site."""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import quote

MANIFEST = "site-assets.sha256.json"
EXCLUDED = {MANIFEST, "release.json"}
INCLUDED_SUFFIXES = {".html", ".css", ".js", ".mjs", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg", ".ico"}

def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def build(root: Path) -> dict[str, str]:
    if not (root / "index.html").is_file():
        raise SystemExit(f"Site root has no index.html: {root}")
    files = {}
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        rel = path.relative_to(root).as_posix()
        if rel in EXCLUDED or path.suffix.lower() not in INCLUDED_SUFFIXES:
            continue
        files[rel] = digest(path)
    if not files:
        raise SystemExit("Refusing to create an empty site asset manifest")
    return files

def write_manifest(root: Path) -> dict[str, str]:
    manifest = build(root)
    target = root / MANIFEST
    target.write_text(json.dumps({
        "schema": 1,
        "algorithm": "sha256",
        "file_count": len(manifest),
        "files": manifest,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {target}: {len(manifest)} files")
    return manifest

def fetch_json(url: str) -> dict:
    request = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
    })
    with urllib.request.urlopen(request, timeout=40) as response:
        if response.status != 200:
            raise SystemExit(f"HTTP {response.status}: {url}")
        return json.load(response)

def verify_remote(root: Path, base_url: str, base_path: str) -> None:
    local = build(root)
    manifest_url = base_url.rstrip("/") + base_path.rstrip("/") + "/" + MANIFEST
    remote_doc = fetch_json(manifest_url + "?verify=sha256")
    remote = remote_doc.get("files") if isinstance(remote_doc, dict) else None
    if not isinstance(remote, dict):
        raise SystemExit(f"Remote manifest is missing or malformed: {manifest_url}")
    if remote != local:
        local_only = sorted(set(local) - set(remote))
        remote_only = sorted(set(remote) - set(local))
        changed = sorted(k for k in set(local) & set(remote) if local[k] != remote[k])
        raise SystemExit(
            "Published site differs from the canonical Pages artifact. "
            f"Missing remotely={local_only[:12]}; extra remotely={remote_only[:12]}; "
            f"different hashes={changed[:20]}"
        )
    for rel, expected in local.items():
        url = base_url.rstrip("/") + base_path.rstrip("/") + "/" + quote(rel, safe="/")
        request = urllib.request.Request(url + "?verify=sha256", headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Accept": "*/*",
            "Cache-Control": "no-cache",
        })
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                actual = hashlib.sha256(response.read()).hexdigest()
        except urllib.error.HTTPError as error:
            raise SystemExit(f"Published file returned HTTP {error.code}: {url}") from error
        if actual != expected:
            raise SystemExit(f"Published file SHA-256 mismatch: {rel} expected={expected} actual={actual}")
    print(f"Verified {len(local)} published files byte-for-byte at {base_url}{base_path}")

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--site-root", type=Path, default=Path("_site"))
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--verify-remote", action="store_true")
    parser.add_argument("--base-url", default="")
    parser.add_argument("--base-path", default="/-ArtBukaBot-")
    args = parser.parse_args()
    if args.write:
        write_manifest(args.site_root)
    if args.verify_remote:
        if not args.base_url:
            parser.error("--base-url is required with --verify-remote")
        verify_remote(args.site_root, args.base_url, args.base_path)
    if not args.write and not args.verify_remote:
        parser.error("Choose --write and/or --verify-remote")

if __name__ == "__main__":
    main()
