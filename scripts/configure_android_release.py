#!/usr/bin/env python3
"""Configure a release-only Android signing setup from CI secrets."""
from __future__ import annotations
import base64
import os
from pathlib import Path

root = Path(__file__).resolve().parents[1]
gradle = root / "mobile" / "android" / "app" / "build.gradle"
output = os.environ.get("GITHUB_OUTPUT")
required = ("ANDROID_KEYSTORE_BASE64", "ANDROID_KEYSTORE_PASSWORD", "ANDROID_KEY_ALIAS", "ANDROID_KEY_PASSWORD")
values = {name: os.environ.get(name, "") for name in required}
ready = all(values.values())

if not ready:
    if output:
        with open(output, "a", encoding="utf-8") as stream:
            stream.write("release_ready=false\n")
    print("Release signing secrets are not configured; debug APK only.")
    raise SystemExit(0)

if not gradle.is_file():
    raise SystemExit(f"Generated Android Gradle file not found: {gradle}")

try:
    raw = base64.b64decode("".join(values["ANDROID_KEYSTORE_BASE64"].split()), validate=True)
except Exception as exc:
    raise SystemExit("ANDROID_KEYSTORE_BASE64 is not valid base64.") from exc
if len(raw) < 1024:
    raise SystemExit("Decoded Android keystore is unexpectedly small.")

keystore = root / "mobile" / "android" / "app" / "kcore-release.jks"
keystore.write_bytes(raw)
os.chmod(keystore, 0o600)

source = gradle.read_text(encoding="utf-8")
if "signingConfigs" in source and "kcore-release.jks" in source:
    raise SystemExit("Release signing config already exists; refusing to append a duplicate.")
version_code = int(os.environ.get("ANDROID_VERSION_CODE", "1"))
version_name = os.environ.get("ANDROID_VERSION_NAME", "1.0.0")
if version_code < 1 or version_code > 2100000000:
    raise SystemExit("ANDROID_VERSION_CODE is outside the supported range.")
block = f'''
// KOMAROVA_CORE release signing: values are supplied only by CI environment secrets.
android {{
    defaultConfig {{
        versionCode {version_code}
        versionName "{version_name}"
    }}
    signingConfigs {{
        release {{
            storeFile file("kcore-release.jks")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }}
    }}
    buildTypes {{
        release {{
            signingConfig signingConfigs.release
        }}
    }}
}}
'''
gradle.write_text(source + "\n" + block, encoding="utf-8")
if output:
    with open(output, "a", encoding="utf-8") as stream:
        stream.write("release_ready=true\n")
print(f"Release signing configured for versionCode={version_code}, versionName={version_name}.")
