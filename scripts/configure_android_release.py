#!/usr/bin/env python3
"""Configure and preflight a release-only Android signing setup from CI secrets."""
from __future__ import annotations
import base64
import os
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
gradle = root / "mobile" / "android" / "app" / "build.gradle"
output = os.environ.get("GITHUB_OUTPUT")
required = ("ANDROID_KEYSTORE_BASE64", "ANDROID_KEYSTORE_PASSWORD", "ANDROID_KEY_ALIAS", "ANDROID_KEY_PASSWORD")
values = {name: os.environ.get(name, "") for name in required}
ready = all(values.values())

def set_output(value: bool) -> None:
    if output:
        with open(output, "a", encoding="utf-8") as stream:
            stream.write(f"release_ready={'true' if value else 'false'}\\n")

if not ready:
    set_output(False)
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

# Validate the existing owner-supplied keystore before placing it in the build tree.
# Never generate a replacement key in CI: doing so would break update compatibility.
with tempfile.TemporaryDirectory(prefix="kcore-keystore-check-") as temp_dir:
    candidate = Path(temp_dir) / "owner-release.jks"
    candidate.write_bytes(raw)
    env = os.environ.copy()
    env["KCORE_STORE_PASSWORD"] = values["ANDROID_KEYSTORE_PASSWORD"]
    check = subprocess.run(
        [
            "keytool", "-list", "-v", "-keystore", str(candidate),
            "-storepass:env", "KCORE_STORE_PASSWORD",
            "-alias", values["ANDROID_KEY_ALIAS"],
        ],
        env=env, capture_output=True, text=True, check=False,
    )
    if check.returncode != 0:
        raise SystemExit("Android keystore validation failed: store password or alias is incorrect.")
    if "Entry type: PrivateKeyEntry" not in check.stdout:
        raise SystemExit("Android keystore alias is not a PrivateKeyEntry; refusing to build a release.")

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
if not version_name or any(char in version_name for char in '\\r\\n"'):
    raise SystemExit("ANDROID_VERSION_NAME contains invalid characters.")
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
gradle.write_text(source + "\\n" + block, encoding="utf-8")
set_output(True)
print(f"Release signing preflight passed for alias={values['ANDROID_KEY_ALIAS']}, versionCode={version_code}, versionName={version_name}.")
