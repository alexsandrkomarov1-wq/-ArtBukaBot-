#!/usr/bin/env python3
"""Reject paid billing, advertising, and subscription SDKs in the canonical Android app."""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GRADLE_FILES = (
    ROOT / "mobile/native-android/app/build.gradle.kts",
    ROOT / "mobile/native-android/shared-core/build.gradle.kts",
)
REQUIRED = (
    "androidx.media3:media3-exoplayer",
    "org.maplibre.gl:android-sdk",
)
FORBIDDEN = (
    r"com\.android\.billingclient",
    r"com\.revenuecat",
    r"com\.stripe",
    r"com\.braintree",
    r"com\.adyen",
    r"com\.paypal",
    r"com\.google\.android\.gms:play-services-ads",
    r"com\.google\.firebase:firebase-ads",
    r"com\.facebook\.android:audience-network-sdk",
    r"com\.applovin",
    r"com\.unity3d\.ads",
    r"com\.ironsource",
    r"com\.mopub",
    r"com\.appodeal",
    r"com\.startapp",
)
parser = argparse.ArgumentParser()
parser.add_argument("--resolved-report", type=Path)
parser.add_argument("--output", type=Path)
args = parser.parse_args()

sources = []
for path in GRADLE_FILES:
    if not path.is_file():
        raise SystemExit(f"Missing Android build file: {path.relative_to(ROOT)}")
    sources.append((str(path.relative_to(ROOT)), path.read_text(encoding="utf-8")))

if args.resolved_report:
    if not args.resolved_report.is_file():
        raise SystemExit(f"Missing resolved dependency report: {args.resolved_report}")
    sources.append(("resolved releaseRuntimeClasspath", args.resolved_report.read_text(encoding="utf-8")))

combined = "\n".join(content for _, content in sources)
missing = [coordinate for coordinate in REQUIRED if coordinate not in combined]
violations = []
for label, content in sources:
    for pattern in FORBIDDEN:
        if re.search(pattern, content, re.IGNORECASE):
            violations.append(f"{label}: forbidden paid SDK pattern {pattern}")

if missing or violations:
    for item in missing:
        print(f"ERROR: required free/local capability missing: {item}", file=sys.stderr)
    for item in violations:
        print(f"ERROR: {item}", file=sys.stderr)
    raise SystemExit(1)

lines = [
    "KOMAROVA_CORE Android dependency policy: PASS",
    "Scope: canonical native Android app and resolved releaseRuntimeClasspath.",
    "Policy: no detected billing, subscription, payment-processing or advertising SDKs.",
    "Required local capabilities: AndroidX Media3 ExoPlayer and MapLibre Native.",
    "Direct app dependencies:",
]
for label, content in sources:
    if label.startswith("mobile/"):
        for line in content.splitlines():
            if "implementation(" in line or "debugImplementation(" in line:
                lines.append(f"  {line.strip()}")
if args.resolved_report:
    lines.extend(["", "Resolved dependency graph: included in this report's source artifact."])
report = "\n".join(lines) + "\n"
print(report, end="")
if args.output:
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(report, encoding="utf-8")
