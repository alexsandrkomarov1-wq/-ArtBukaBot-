#!/usr/bin/env python3
"""Reject malformed project-owner URLs that point to a nonexistent hostname.

The valid project web host is alexsandrkomarov1-wq.github.io.
GitHub repository links must use github.com/alexsandrkomarov1-wq/...
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

BAD_OWNER_URL = re.compile(r"https?://alexsandrkomarov1-wq(?=[:/])", re.IGNORECASE)
SKIP_PARTS = {".git", "node_modules", "vendor", ".venv", "__pycache__"}
TEXT_SUFFIXES = {
    ".md", ".markdown", ".html", ".htm", ".js", ".mjs", ".cjs", ".ts",
    ".tsx", ".jsx", ".css", ".scss", ".json", ".jsonc", ".yml", ".yaml",
    ".toml", ".xml", ".txt", ".py", ".ps1", ".psm1", ".psd1", ".sh",
    ".bat", ".cmd", ".ini", ".conf", ".properties", ".ipynb", ".svg",
}


def self_test() -> None:
    bad = [
        "https://" + "alexsandrkomarov1-wq" + "/-ArtBukaBot-/ai/",
        "http://" + "alexsandrkomarov1-wq" + ":8080/path",
    ]
    good = [
        "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-/ai/",
        "https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/tree/main/ai",
        "https://artbukabot.alexsandr-komarov1.workers.dev/ai/",
    ]
    assert all(BAD_OWNER_URL.search(value) for value in bad)
    assert not any(BAD_OWNER_URL.search(value) for value in good)


def tracked_files() -> list[Path]:
    result = subprocess.run(
        ["git", "ls-files", "-z"], check=True, stdout=subprocess.PIPE
    )
    return [Path(value.decode("utf-8")) for value in result.stdout.split(b"\0") if value]


def scan(paths: list[Path]) -> list[str]:
    errors: list[str] = []
    for path in paths:
        if any(part in SKIP_PARTS for part in path.parts):
            continue
        if not path.is_file() or (path.suffix.lower() not in TEXT_SUFFIXES and path.name not in {"Dockerfile", "Makefile"}):
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeError, OSError):
            continue
        for line_number, line in enumerate(content.splitlines(), 1):
            if BAD_OWNER_URL.search(line):
                errors.append(f"{path}:{line_number}: malformed owner URL: {line.strip()}")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--site-root", type=Path)
    args = parser.parse_args()
    if args.self_test:
        self_test()
        print("Malformed project URL checker fixtures: PASS")
        return 0
    paths = tracked_files()
    if args.site_root and args.site_root.exists():
        paths.extend(path for path in args.site_root.rglob("*") if path.is_file())
    errors = scan(paths)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print(f"Found {len(errors)} malformed project-owner URL(s).", file=sys.stderr)
        return 1
    print(f"Project URL integrity: PASS ({len(paths)} tracked/generated paths inspected)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
