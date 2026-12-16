from __future__ import annotations

import hashlib
import os
import tempfile
from pathlib import Path
from typing import BinaryIO, Iterator
from urllib.parse import urlparse

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError


class PrivateMediaStorage:
    """Private object storage adapter. Never creates public URLs."""

    def __init__(self, local_root: str | Path):
        self.provider = os.getenv("CORE_STORAGE_BACKEND", "local-private").strip().lower()
        self.local_root = Path(local_root).expanduser().resolve()
        self.local_root.mkdir(parents=True, exist_ok=True)
        self.client = None
        self.bucket = ""
        if self.provider in {"s3", "neon", "cloudflare-r2"}:
            endpoint = os.getenv("CORE_S3_ENDPOINT_URL", "").strip()
            region = os.getenv("CORE_S3_REGION", "").strip()
            self.bucket = os.getenv("CORE_S3_BUCKET", "uploads").strip()
            access_key = os.getenv("CORE_S3_ACCESS_KEY_ID", "").strip()
            secret_key = os.getenv("CORE_S3_SECRET_ACCESS_KEY", "").strip()
            missing = [
                name for name, value in (
                    ("CORE_S3_ENDPOINT_URL", endpoint),
                    ("CORE_S3_REGION", region),
                    ("CORE_S3_BUCKET", self.bucket),
                    ("CORE_S3_ACCESS_KEY_ID", access_key),
                    ("CORE_S3_SECRET_ACCESS_KEY", secret_key),
                ) if not value
            ]
            if missing:
                raise RuntimeError("S3 storage is enabled but required settings are missing: " + ", ".join(missing))
            parsed = urlparse(endpoint)
            if parsed.scheme != "https" or not parsed.netloc:
                raise RuntimeError("CORE_S3_ENDPOINT_URL must be a valid HTTPS endpoint")
            if self.provider == "cloudflare-r2":
                if not (parsed.hostname or "").lower().endswith(".r2.cloudflarestorage.com"):
                    raise RuntimeError("Cloudflare R2 endpoint must end with .r2.cloudflarestorage.com")
                if region.lower() != "auto":
                    raise RuntimeError("Cloudflare R2 requires CORE_S3_REGION=auto")
            else:
                self.provider = "s3-compatible"
            self.client = boto3.client(
                "s3",
                endpoint_url=endpoint,
                region_name=region,
                aws_access_key_id=access_key,
                aws_secret_access_key=secret_key,
                config=Config(
                    signature_version="s3v4",
                    s3={"addressing_style": "path"},
                    retries={"max_attempts": 3, "mode": "standard"},
                ),
            )
        elif self.provider not in {"local", "local-private"}:
            raise RuntimeError("CORE_STORAGE_BACKEND must be 's3' or 'local-private'")

    def put_file(self, object_key: str, source: str | Path, content_type: str) -> None:
        if self.client is not None:
            with Path(source).open("rb") as stream:
                self.client.put_object(
                    Bucket=self.bucket, Key=object_key, Body=stream,
                    ContentType=content_type,
                )
            return
        destination = self._local_path(object_key)
        destination.parent.mkdir(parents=True, exist_ok=True)
        # Atomic create-if-absent; never overwrite an object with the same content key.
        os.link(Path(source), destination)

    def put_file_verified(
        self,
        object_key: str,
        source: str | Path,
        content_type: str,
        expected_sha256: str,
        expected_size: int,
    ) -> None:
        """Write an object, read it back, and verify its exact size and SHA-256."""
        self.put_file(object_key, source, content_type)
        try:
            chunks, reported_size, _ = self.open_stream(object_key)
            digest = hashlib.sha256()
            actual_size = 0
            for chunk in chunks:
                actual_size += len(chunk)
                digest.update(chunk)
            if reported_size != expected_size or actual_size != expected_size:
                raise RuntimeError("Storage read-back size verification failed")
            if digest.hexdigest() != expected_sha256:
                raise RuntimeError("Storage read-back SHA-256 verification failed")
        except Exception:
            try:
                self.delete(object_key)
            except Exception:
                pass
            raise

    def open_stream(self, object_key: str) -> tuple[Iterator[bytes], int, str | None]:
        if self.client is not None:
            response = self.client.get_object(Bucket=self.bucket, Key=object_key)
            body = response["Body"]
            def chunks():
                try:
                    while True:
                        chunk = body.read(1024 * 1024)
                        if not chunk:
                            break
                        yield chunk
                finally:
                    body.close()
            return chunks(), int(response.get("ContentLength", 0)), response.get("ContentType")
        path = self._local_path(object_key)
        size = path.stat().st_size
        def chunks():
            with path.open("rb") as stream:
                while True:
                    chunk = stream.read(1024 * 1024)
                    if not chunk:
                        break
                    yield chunk
        return chunks(), size, None

    def delete(self, object_key: str) -> None:
        if self.client is not None:
            self.client.delete_object(Bucket=self.bucket, Key=object_key)
            return
        path = self._local_path(object_key)
        if path.exists():
            path.unlink()

    def health_check(self) -> dict[str, str]:
        """Verify read/write/delete capability without exposing credentials."""
        backend = (
            "cloudflare-r2" if self.client is not None and self.provider == "cloudflare-r2"
            else "s3-compatible" if self.client is not None
            else "local-private"
        )
        payload = b"KOMAROVA_CORE_STORAGE_HEALTH_V1"
        probe_key = f".health-check/{os.urandom(16).hex()}"
        probe_path: Path | None = None
        descriptor: int | None = None
        remote_created = False
        try:
            if self.client is not None:
                self.client.put_object(
                    Bucket=self.bucket,
                    Key=probe_key,
                    Body=payload,
                    ContentType="application/octet-stream",
                )
                remote_created = True
                response = self.client.get_object(Bucket=self.bucket, Key=probe_key)
                body = response["Body"]
                try:
                    actual = body.read()
                finally:
                    body.close()
                if actual != payload:
                    raise RuntimeError("Storage read-back verification failed")
                self.client.delete_object(Bucket=self.bucket, Key=probe_key)
                remote_created = False
            else:
                descriptor, temporary_name = tempfile.mkstemp(
                    prefix=".komarova-storage-health-", dir=self.local_root
                )
                probe_path = Path(temporary_name)
                with os.fdopen(descriptor, "wb") as stream:
                    descriptor = None
                    stream.write(payload)
                    stream.flush()
                    os.fsync(stream.fileno())
                if probe_path.read_bytes() != payload:
                    raise RuntimeError("Local storage read-back verification failed")
                probe_path.unlink()
                probe_path = None
        except Exception:
            return {"status": "unavailable", "backend": backend}
        finally:
            if descriptor is not None:
                os.close(descriptor)
            if probe_path is not None:
                probe_path.unlink(missing_ok=True)
            if remote_created and self.client is not None:
                try:
                    self.client.delete_object(Bucket=self.bucket, Key=probe_key)
                except Exception:
                    pass
        return {"status": "ok", "backend": backend}

    def _local_path(self, object_key: str) -> Path:
        candidate = (self.local_root / object_key).resolve()
        if candidate != self.local_root and self.local_root not in candidate.parents:
            raise ValueError("Invalid storage object key")
        return candidate
