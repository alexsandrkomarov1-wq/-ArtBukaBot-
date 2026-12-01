from pathlib import Path

root = Path(__file__).resolve().parents[1]
home = (root / "index.md").read_text(encoding="utf-8")
media = (root / "media.md").read_text(encoding="utf-8")
api = (root / "backend/app/cloud_archive_api.py").read_text(encoding="utf-8")
viewer = (root / "assets/js/media-library.js").read_text(encoding="utf-8")
workflow = (root / ".github/workflows/pages-build.yml").read_text(encoding="utf-8")
backend_workflow = (root / ".github/workflows/backend-tests.yml").read_text(encoding="utf-8")

assert "/ai-media-lab/" not in home
assert "AI-фотолаборатория" not in home
assert "data-ai-media-lab" not in media
assert '"/items/{archive_item_id}/enhance"' not in api
assert "ai_media_worker" not in api
assert "restore_photo" not in api and "restore_video" not in api
assert "media-file-input" in media and "media-video" in media
assert "URL.createObjectURL" in viewer and "video.load()" in viewer
assert "media-library.js" in media
assert "ai-media-enhancer.js" not in workflow
assert "ai_media_worker.py" not in workflow
assert "check_media_processing_removed.py" in workflow
assert "ai-media-enhancer.js" not in backend_workflow
for path in (
    "ai-media-lab.md",
    "assets/js/ai-media-enhancer.js",
    "backend/app/ai_media_worker.py",
    "backend/app/media_processing.py",
):
    assert not (root / path).exists(), f"Retired processing component remains: {path}"

print("AI photo/video processing is removed; normal photo/video archive viewing remains enabled.")
