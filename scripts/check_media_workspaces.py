from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
music_page = (root / "music.md").read_text(encoding="utf-8")
music_js = (root / "assets/js/music-workspace.js").read_text(encoding="utf-8")
media_page = (root / "media.md").read_text(encoding="utf-8")
vault_js = (root / "assets/js/media-vault.js").read_text(encoding="utf-8")
desktop = (root / "index.md").read_text(encoding="utf-8")
cloud_page = (root / "cloud-network.md").read_text(encoding="utf-8")
registry = json.loads((root / "CORE/registries/storage_target_registry.json").read_text(encoding="utf-8"))

assert "permalink: /music/" in music_page
for token in ('id="music-files"', 'id="music-save-files"', 'id="music-track-list"', 'id="music-audio"', 'id="music-playlist-filter"'):
    assert token in music_page, f"Missing music workspace control: {token}"
for token in ("indexedDB.open", "createObjectStore", "audio.play()", "crypto.randomUUID"):
    assert token in music_js, f"Missing local music library behavior: {token}"
assert "не отправляется в облако" in music_page
assert 'href="{{ \'/music/\' | relative_url }}"' in desktop
assert 'id="media-vault-save"' in media_page and 'id="media-vault-list"' in media_page
assert "media-vault.js" in media_page and "media-library.js" in media_page
assert media_page.index("media-vault.js") < media_page.index("media-library.js"), "Vault must capture FileList before the session viewer clears the input"
assert "indexedDB.open" in vault_js and "createObjectStore" in vault_js
assert "Сохранено локальных копий" in vault_js
assert "Cloudflare R2" in cloud_page and "Google Диск" not in cloud_page
assert "ВЫБРАНО В КОДЕ · НЕ ПРОВЕРЕНО" in cloud_page
assert "подключение аккаунта, bucket, секреты авторизации и обратное чтение ещё не проверены" in cloud_page
assert "drive.google.com" not in cloud_page
assert registry["project_cloud_verification"]["uploads_allowed"] is False
assert registry["cloudflare_r2_verification"]["uploads_allowed"] is False
assert registry["cloudflare_r2_verification"]["bucket_verified"] is False
assert any(x["provider"] == "Cloudflare R2" and x["status"] == "IMPLEMENTED_IN_CODE_NOT_DEPLOYED" for x in registry["targets"])
assert next(x for x in registry["targets"] if x["provider"] == "Google Drive")["status"] == "NOT_SELECTED_BY_OWNER"
assert registry["project_cloud_verification"]["bucket_and_table_verified"] is False
print("Media, music and cloud workspace checks passed.")
