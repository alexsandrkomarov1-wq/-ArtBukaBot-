from pathlib import Path
import hashlib
import pytest
from PIL import Image
from backend.app.media_processing import normalize_photo, normalize_video
def test_photo_derivative_rotates_resizes_and_preserves_original(tmp_path):
    source = tmp_path / "source.jpg"
    output = tmp_path / "optimized.webp"
    image = Image.new("RGB", (2400, 1200), "navy")
    exif = Image.Exif()
    exif[274] = 6
    image.save(source, exif=exif)
    original_hash = hashlib.sha256(source.read_bytes()).hexdigest()
    result = normalize_photo(source, output, scanner_state="clean")
    assert result["source_dimensions"] == [2400, 1200]
    assert result["output_dimensions"] == [960, 1920]
    assert result["format"] == "webp"
    assert output.exists()
    assert hashlib.sha256(source.read_bytes()).hexdigest() == original_hash
    with Image.open(output) as optimized:
        assert optimized.format == "WEBP"
        assert optimized.size == (960, 1920)
def test_photo_processing_refuses_unclean_source(tmp_path):
    with pytest.raises(ValueError):
        normalize_photo(tmp_path / "source.jpg", tmp_path / "optimized.webp", scanner_state="quarantined")
def test_video_processing_refuses_unclean_source(tmp_path):
    with pytest.raises(ValueError):
        normalize_video(tmp_path / "source.mov", tmp_path / "optimized.mp4", scanner_state="quarantined")
def test_video_processing_fails_closed_when_ffmpeg_is_missing(tmp_path, monkeypatch):
    import backend.app.media_processing as processing
    monkeypatch.setattr(processing.shutil, "which", lambda _: None)
    with pytest.raises(RuntimeError):
        normalize_video(tmp_path / "source.mov", tmp_path / "optimized.mp4", scanner_state="clean")
