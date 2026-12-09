from __future__ import annotations
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
import time
from datetime import timedelta
from pathlib import Path
from sqlalchemy import select, or_
from backend.app.database import build_engine, build_session_factory
from backend.app.models import ArchiveItem, AuditEvent, Material, MediaProcessingJob, StoredBlob, new_id, utc_now
from backend.app.storage import PrivateMediaStorage
from backend.app.google_drive_outbox import enqueue_google_drive_replica
from backend.app.media_processing import normalize_photo, normalize_video
POLL_SECONDS = max(2, int(os.getenv("CORE_MEDIA_WORKER_POLL_SECONDS", "10")))
MAX_ATTEMPTS = max(1, int(os.getenv("CORE_MEDIA_WORKER_MAX_ATTEMPTS", "5")))
def _hash_file(path: Path) -> tuple[str, int]:
    digest = hashlib.sha256()
    size = 0
    with path.open("rb") as stream:
        while True:
            chunk = stream.read(1024 * 1024)
            if not chunk:
                break
            digest.update(chunk)
            size += len(chunk)
    return digest.hexdigest(), size
def _materialize(storage: PrivateMediaStorage, blob: StoredBlob, destination: Path) -> None:
    chunks, expected_size, _ = storage.open_stream(blob.storage_object_key)
    digest = hashlib.sha256()
    size = 0
    with destination.open("wb") as output:
        for chunk in chunks:
            digest.update(chunk)
            size += len(chunk)
            output.write(chunk)
        output.flush()
        os.fsync(output.fileno())
    if size != expected_size or size != blob.size_bytes or digest.hexdigest() != blob.sha256:
        raise RuntimeError("source_integrity_check_failed")
def _store_verified(storage: PrivateMediaStorage, key: str, source: Path, content_type: str, expected_sha: str, expected_size: int) -> None:
    try:
        chunks, stored_size, _ = storage.open_stream(key)
    except Exception:
        storage.put_file_verified(key, source, content_type, expected_sha256=expected_sha, expected_size=expected_size)
        return
    digest = hashlib.sha256()
    actual_size = 0
    for chunk in chunks:
        digest.update(chunk)
        actual_size += len(chunk)
    if stored_size != expected_size or actual_size != expected_size or digest.hexdigest() != expected_sha:
        raise RuntimeError("existing_derivative_object_integrity_mismatch")
def _scan(path: Path) -> str:
    scanner = shutil.which(os.getenv("CORE_CLAMDSCAN_BINARY", "clamdscan"))
    if not scanner:
        raise RuntimeError("clamav_unavailable")
    result = subprocess.run([scanner, "--no-summary", str(path)], check=False, capture_output=True, text=True, timeout=300, shell=False)
    if result.returncode == 0:
        return "clean"
    if result.returncode == 1:
        return "infected"
    raise RuntimeError("clamav_scan_failed")
def _claim(factory):
    now = utc_now()
    with factory() as db:
        job = db.scalar(select(MediaProcessingJob).where(
            or_(
                (MediaProcessingJob.state == "queued") & (MediaProcessingJob.next_attempt_at <= now),
                (MediaProcessingJob.state == "running") & (MediaProcessingJob.lease_until < now),
            )
        ).order_by(MediaProcessingJob.created_at).with_for_update(skip_locked=True).limit(1))
        if job is None:
            return None
        job.state = "running"
        job.attempt_count += 1
        job.lease_until = now + timedelta(hours=2)
        job.updated_at = now
        db.commit()
        return job.job_id
def _process(factory, storage: PrivateMediaStorage, media_root: Path, job_id: str) -> None:
    with factory() as db:
        job = db.get(MediaProcessingJob, job_id)
        if job is None or job.state != "running":
            return
        item = db.get(ArchiveItem, job.archive_item_id)
        source_blob = db.get(StoredBlob, job.source_blob_id)
        if item is None or source_blob is None:
            job.state = "failed"
            job.last_error_code = "source_record_missing"
            job.lease_until = None
            db.commit()
            return
        source_material = db.scalar(select(Material).where(Material.archive_item_id == item.archive_item_id))
        if source_material is None:
            job.state = "failed"
            job.last_error_code = "source_material_missing"
            job.lease_until = None
            db.commit()
            return
        original_filename = source_blob.original_filename
        item_type = item.item_type
        actor_id = item.created_by_user_id
        source_key = source_blob.storage_object_key
        source_sha = source_blob.sha256
        source_size = source_blob.size_bytes
        source_mime = source_blob.detected_mime_type
        source_material_id = source_material.material_id
    media_root.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(prefix="media-job-", dir=media_root) as work_dir:
            work = Path(work_dir)
            suffix = Path(original_filename).suffix.lower()
            source_path = work / ("source" + suffix)
            _materialize(storage, source_blob, source_path)
            scan_state = _scan(source_path)
            if scan_state == "infected":
                with factory() as db:
                    job = db.get(MediaProcessingJob, job_id)
                    item = db.get(ArchiveItem, job.archive_item_id)
                    blob = db.get(StoredBlob, job.source_blob_id)
                    item.record_status = "infected"
                    blob.storage_state = "infected"
                    job.state = "blocked"
                    job.last_error_code = "malware_detected"
                    job.lease_until = None
                    db.add(AuditEvent(event_type="archive.media_scan_infected", entity_type="archive_item", entity_id=item.archive_item_id, actor_id=actor_id, details=json.dumps({"blob_id": blob.blob_id, "sha256": blob.sha256}, ensure_ascii=False)))
                    db.commit()
                return
            output_suffix = ".webp" if item_type == "photo" else ".mp4"
            output_path = work / ("derivative" + output_suffix)
            if item_type == "photo":
                metadata = normalize_photo(source_path, output_path, scanner_state="clean", source_tag=source_sha)
                output_mime = "image/webp"
            else:
                metadata = normalize_video(source_path, output_path, scanner_state="clean", source_tag=source_sha)
                output_mime = "video/mp4"
            output_sha, output_size = _hash_file(output_path)
            if output_sha == source_sha:
                raise RuntimeError("derivative_matches_original")
            derivative_key = f"derivatives/{output_sha[:2]}/{output_sha}{output_suffix}"
            _store_verified(storage, derivative_key, output_path, output_mime, output_sha, output_size)
            with factory() as db:
                job = db.get(MediaProcessingJob, job_id)
                item = db.get(ArchiveItem, job.archive_item_id)
                source_blob = db.get(StoredBlob, job.source_blob_id)
                source_material = db.scalar(select(Material).where(Material.archive_item_id == item.archive_item_id))
                derivative_blob = StoredBlob(blob_id=new_id("BL"), sha256=output_sha, size_bytes=output_size, detected_mime_type=output_mime, original_filename=Path(original_filename).stem + output_suffix, storage_provider=storage.provider, storage_object_key=derivative_key, storage_state="verified")
                db.add(derivative_blob)
                db.flush()
                derivative_item = ArchiveItem(archive_item_id=new_id("AR"), item_type=item_type, title=item.title, record_status="derived", original_blob_id=derivative_blob.blob_id, created_by_user_id=actor_id)
                db.add(derivative_item)
                db.flush()
                derivative_material = Material(material_id=new_id("M"), archive_item_id=derivative_item.archive_item_id, original_material_id=source_material.material_id, material_role="derivative", processing_engine=metadata["engine"], source_sha256=source_sha, output_sha256=output_sha)
                db.add(derivative_material)
                source_blob.storage_state = "verified"
                item.record_status = "available"
                enqueue_google_drive_replica(db, source_blob)
                job.state = "completed"
                job.last_error_code = None
                job.lease_until = None
                db.add(AuditEvent(event_type="archive.media_derivative_created", entity_type="archive_item", entity_id=item.archive_item_id, actor_id=actor_id, details=json.dumps({"source_blob_id": source_blob.blob_id, "source_sha256": source_sha, "derivative_blob_id": derivative_blob.blob_id, "derivative_sha256": output_sha, "derivative_material_id": derivative_material.material_id, "output_size_bytes": output_size, "metadata": metadata}, ensure_ascii=False)))
                db.commit()
    except Exception as exc:
        with factory() as db:
            job = db.get(MediaProcessingJob, job_id)
            if job is not None:
                job.lease_until = None
                job.last_error_code = type(exc).__name__[:100]
                if job.attempt_count >= MAX_ATTEMPTS:
                    job.state = "failed"
                else:
                    job.state = "queued"
                    job.next_attempt_at = utc_now() + timedelta(seconds=min(3600, 30 * (2 ** max(0, job.attempt_count - 1))))
                db.commit()
def main() -> None:
    engine = build_engine()
    factory = build_session_factory(engine)
    media_root = Path(os.getenv("CORE_MEDIA_ROOT", "./private_media")).expanduser().resolve()
    storage = PrivateMediaStorage(media_root)
    try:
        while True:
            job_id = _claim(factory)
            if job_id is None:
                time.sleep(POLL_SECONDS)
                continue
            _process(factory, storage, media_root, job_id)
    finally:
        engine.dispose()
if __name__ == "__main__":
    main()
