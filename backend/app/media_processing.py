from __future__ import annotations
import json
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any
MAX_EDGE = 1920
def _require_clean(scanner_state: str) -> None:
    if scanner_state != "clean":
        raise ValueError("Media processing is allowed only after a clean malware scan")
def normalize_photo(source: str | Path, destination: str | Path, scanner_state: str = "clean", quality: int = 82, source_tag: str = "") -> dict[str, Any]:
    _require_clean(scanner_state)
    from PIL import Image, ImageOps, __version__ as pillow_version
    try:
        from pillow_heif import register_heif_opener
        register_heif_opener()
    except ImportError:
        pass
    source_path = Path(source).resolve()
    output_path = Path(destination).resolve()
    if source_path == output_path or not source_path.is_file():
        raise ValueError("Source and derivative paths must be different existing files")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source_path) as probe:
        if getattr(probe, "n_frames", 1) > 1:
            probe.seek(0)
        if probe.width * probe.height > 100_000_000:
            raise ValueError("Image exceeds the 100-megapixel processing limit")
        probe.verify()
    with Image.open(source_path) as opened:
        if getattr(opened, "n_frames", 1) > 1:
            opened.seek(0)
        oriented = ImageOps.exif_transpose(opened)
        source_size = [int(opened.width), int(opened.height)]
        oriented.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
        if oriented.mode not in ("RGB", "RGBA"):
            oriented = oriented.convert("RGBA" if "A" in oriented.getbands() else "RGB")
        xmp = None
        if source_tag:
            if len(source_tag) != 64 or any(ch not in "0123456789abcdef" for ch in source_tag.lower()):
                raise ValueError("Source tag must be a SHA-256 hex digest")
            xmp = ('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" dc:source="' + source_tag + '"/></rdf:RDF></x:xmpmeta>').encode("utf-8")
        save_options = {"format": "WEBP", "quality": quality, "method": 5}
        if xmp is not None:
            save_options["xmp"] = xmp
        oriented.save(output_path, **save_options)
        output_size = [int(oriented.width), int(oriented.height)]
    return {"source_dimensions": source_size, "output_dimensions": output_size, "format": "webp", "engine": f"Pillow/{pillow_version}", "quality": quality, "max_edge": MAX_EDGE}
def _run(command: list[str], timeout: int) -> subprocess.CompletedProcess:
    return subprocess.run(command, check=False, capture_output=True, text=True, timeout=timeout, shell=False)
def normalize_video(source: str | Path, destination: str | Path, scanner_state: str = "clean", ffmpeg_binary: str | None = None, ffprobe_binary: str | None = None, timeout: int = 3600, source_tag: str = "") -> dict[str, Any]:
    _require_clean(scanner_state)
    ffmpeg = ffmpeg_binary or shutil.which(os.getenv("CORE_FFMPEG_BINARY", "ffmpeg"))
    ffprobe = ffprobe_binary or shutil.which(os.getenv("CORE_FFPROBE_BINARY", "ffprobe"))
    if not ffmpeg or not ffprobe:
        raise RuntimeError("FFmpeg and FFprobe are required on the private media worker")
    source_path = Path(source).resolve()
    output_path = Path(destination).resolve()
    if source_path == output_path or not source_path.is_file():
        raise ValueError("Source and derivative paths must be different existing files")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    probe = _run([ffprobe, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", str(source_path)], timeout=60)
    if probe.returncode != 0:
        raise ValueError("FFprobe could not read the source video")
    try:
        source_streams = json.loads(probe.stdout).get("streams", [])
        if not source_streams:
            raise ValueError("Video has no readable video stream")
        source_width, source_height = int(source_streams[0]["width"]), int(source_streams[0]["height"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        raise ValueError("Video metadata is invalid") from exc
    scale = "scale='if(gte(iw,ih),min(1920,iw),-2)':'if(gte(iw,ih),-2,min(1920,ih))'"
    if source_tag and (len(source_tag) != 64 or any(ch not in "0123456789abcdef" for ch in source_tag.lower())):
        raise ValueError("Source tag must be a SHA-256 hex digest")
    command = [ffmpeg, "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-i", str(source_path), "-map", "0:v:0", "-map", "0:a?", "-vf", scale, "-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-threads", "2", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-map_metadata", "-1", "-max_muxing_queue_size", "1024"]
    if source_tag:
        command.extend(["-metadata", "comment=KOMAROVA_CORE_SOURCE_" + source_tag])
    command.append(str(output_path))
    result = _run(command, timeout=timeout)
    if result.returncode != 0 or not output_path.is_file() or output_path.stat().st_size == 0:
        output_path.unlink(missing_ok=True)
        raise RuntimeError("FFmpeg failed to create a valid MP4 derivative")
    verified = _run([ffprobe, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_tags=rotate:stream_side_data=rotation", "-of", "json", str(output_path)], timeout=60)
    if verified.returncode != 0:
        output_path.unlink(missing_ok=True)
        raise RuntimeError("FFprobe could not verify the MP4 derivative")
    try:
        streams = json.loads(verified.stdout).get("streams", [])
        if not streams:
            raise ValueError("Output has no video stream")
        stream = streams[0]
        width, height = int(stream["width"]), int(stream["height"])
        rotation = int(stream.get("tags", {}).get("rotate", "0"))
        rotations = [int(item.get("rotation", 0)) for item in stream.get("side_data_list", []) if "rotation" in item]
        if max(width, height) > MAX_EDGE or rotation != 0 or any(value != 0 for value in rotations):
            raise ValueError("Output dimensions or rotation metadata are invalid")
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        output_path.unlink(missing_ok=True)
        raise RuntimeError("MP4 derivative verification failed") from exc
    return {"source_dimensions": [source_width, source_height], "output_dimensions": [width, height], "format": "mp4", "engine": "FFmpeg/H.264/AAC", "max_edge": MAX_EDGE, "rotation": "autorotated"}
