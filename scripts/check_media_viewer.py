from pathlib import Path
import json
import re
root = Path(__file__).resolve().parents[1]
archive = (root / "media.md").read_text(encoding="utf-8")
player = (root / "media-player.md").read_text(encoding="utf-8")
layout = (root / "_layouts/default.html").read_text(encoding="utf-8")
support = (root / "support.md").read_text(encoding="utf-8")
config = (root / "_config.yml").read_text(encoding="utf-8")
assert "support.md" in config, "Support page must be reachable from the primary site navigation"
for section in ("Быстрые действия", "Что можно попробовать самостоятельно", "Диагностика Windows", "Официальные пакеты и передача Ире", "Контакты поддержки", "Статус подачи и распространения"):
    assert section in support, f"Missing required support section: {section}"
for target in ("/status/", "/updates/", "/downloads/", "/platform-readiness/", "/install/", "/privacy/"):
    assert target in support, f"Missing support navigation target: {target}"
assert "не буду придумывать контактные данные" in support
assert "не отправляйте пароли" in support or "Не отправляйте пароли" in support

assert 'id="local-media-workspace"' not in archive and 'id="media-local-vault"' not in archive
assert "window.location.replace" in archive and "/media-player/" in archive
archive_gallery_js = (root / "assets/js/media-archive-gallery.js").read_text(encoding="utf-8")
assert "archive-photo-lightbox" in archive_gallery_js and "showModal()" in archive_gallery_js and "lightboxNext" in archive_gallery_js
assert 'class="kc-native-player"' in player
assert 'id="local-media-workspace"' in player and 'id="media-local-vault"' in player
assert 'id="kc-native-launch"' in player and 'Полноэкранный просмотр' in player
assert 'id="kc-native-media-files"' in player and 'id="kc-native-open-url"' in player
assert "kc-native-media-player.js" in player and "kc-native-media-player.css" in player
for token in ("media-library.js", "media-vault.js", "kc-media-compression.js", "camera-studio.js", "media-studio-light.js"):
    assert token not in player, f"Legacy media studio must stay isolated from the browser player: {token}"
assert 'id="media-file-input"' in archive and "media-google-drive.js" in archive and "Google Диск" in archive
assert 'id="archive-storage"' in archive and "Выбрать папку «IRA KOMAROVA»" in archive
assert "kc-drive-connect-start" in archive and "accounts.google.com/gsi/client" not in archive
drive_script = (root / "assets/js/media-google-drive.js").read_text(encoding="utf-8")
assert "loadGoogleIdentity" in drive_script and "connectStart.addEventListener" in drive_script
assert "  initialize();" not in drive_script, "Google Drive must not initialize during family gallery startup"
assert "/media-player/" not in layout
assert 'id="family-r2-archive"' not in archive and "Cloudflare R2" not in archive
assert "data-fc-upload" not in archive and "data-fc-items" not in archive and "family-cloud.js" not in archive
native_media = (root / "mobile/native-android/app/src/main/java/org/komarova/core/NativeMediaWorkspace.kt").read_text(encoding="utf-8")
assert "ExoPlayer" in native_media
assert "LazyVerticalGrid" in native_media and "BUCKET_DISPLAY_NAME" in native_media and "rememberTransformableState" in native_media
assert "DialogProperties(usePlatformDefaultWidth = false)" in native_media and "Закрыть ✕" in native_media

cloud_network = (root / "cloud-network.md").read_text(encoding="utf-8")
assert "/ai-control/" not in cloud_network, "Cloud network page must not link to the removed AI control route"
assert "/status/" in cloud_network, "Cloud network page must link to the live system status"

desktop = json.loads((root / "desktop/package.json").read_text(encoding="utf-8"))
android_gradle = (root / "mobile/native-android/app/build.gradle.kts").read_text(encoding="utf-8")
android_version = re.search(r'versionName\\s*=\\s*"([^"]+)"', android_gradle)
assert android_version, "Android versionName must be declared"
assert desktop["version"] == android_version.group(1) == "1.2.7", "Desktop and Android versions must be aligned for the next release"
assert desktop["build"]["win"]["verifyUpdateCodeSignature"] is False, "Preserve the owner's Windows updater policy"
assert "не продаётся" in support, "Support page must describe direct non-commercial family distribution"
