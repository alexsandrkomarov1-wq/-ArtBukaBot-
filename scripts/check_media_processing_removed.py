from pathlib import Path

root = Path(__file__).resolve().parents[1]
home = (root / "index.md").read_text(encoding="utf-8")
media = (root / "media.md").read_text(encoding="utf-8")
api = (root / "backend/app/cloud_archive_api.py").read_text(encoding="utf-8")
workflow = (root / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")
processor = (root / "backend/app/media_processing.py").read_text(encoding="utf-8")
worker = (root / "backend/app/media_worker.py").read_text(encoding="utf-8")
backend_workflow = (root / ".github/workflows/backend-tests.yml").read_text(encoding="utf-8")

assert "/ai-media-lab/" not in home
assert "AI-фотолаборатория" not in home
assert "data-ai-media-lab" not in media
assert '"/items/{archive_item_id}/enhance"' not in api
assert "ai_media_worker" not in api
assert "restore_photo" not in api and "restore_video" not in api
assert "media-file-input" in media and "media-google-drive.js" in media and "Google Диск" in media
assert "media-file-input" in media and "media-google-drive.js" in media
player = (root / "media-player.md").read_text(encoding="utf-8")
player_js = (root / "assets/js/kc-native-media-player.js").read_text(encoding="utf-8")
for selector in (
    'id="kc-native-media-files"',
    'id="kc-native-playlist"',
    'id="kc-native-status"',
    'id="kc-native-title"',
    'id="kc-native-launch"',
):
    assert selector in player, f"Current media player shell is missing {selector}"
assert "kc-native-media-player.js" in player and "kc-native-media-player.css" in player
assert 'byId("kc-native-media-files")' in player_js and 'byId("kc-native-media-folder")' in player_js
assert 'byId("kc-native-playlist")' in player_js
assert 'requestFullscreen()' in player_js and 'window.location.assign(' not in player_js
assert 'window.open(' not in player_js
assert 'id="kc-native-video"' in player and 'id="kc-native-audio"' in player
assert 'webkitdirectory' in player and 'id="kc-native-slideshow"' in player
assert "ai-media-enhancer.js" not in workflow
assert "ai_media_worker.py" not in workflow
assert "normalize_photo" in processor and "normalize_video" in processor
assert "MediaProcessingJob" in worker and "clamdscan" in worker
assert "Real-ESRGAN" not in processor and "OpenCV" not in processor
assert "check_media_processing_removed.py" in workflow
assert "ai-media-enhancer.js" not in backend_workflow
for path in (
    "ai-media-lab.md",
    "assets/js/ai-media-enhancer.js",
    "backend/app/ai_media_worker.py",
):
    assert not (root / path).exists(), f"Retired processing component remains: {path}"

print("AI enhancement remains retired; private Pillow/FFmpeg normalization is queued after malware scanning.")

assert not (root / "assets/js/supabase-archive.js").exists()
assert not (root / "assets/js/cloud-archive.js").exists()
