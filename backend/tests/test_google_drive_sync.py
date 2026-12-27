from __future__ import annotations

import pytest

from backend.app.google_drive_sync import health_check


class FakeRequest:
    def __init__(self, value=None, error=None):
        self.value = value
        self.error = error

    def execute(self):
        if self.error:
            raise self.error
        return self.value


class FakeFiles:
    def __init__(self, value=None, error=None):
        self.value = value
        self.error = error
        self.request_args = None

    def get(self, **kwargs):
        self.request_args = kwargs
        return FakeRequest(self.value, self.error)


class FakeService:
    def __init__(self, files):
        self._files = files

    def files(self):
        return self._files


def test_health_check_verifies_existing_app_managed_folder():
    files = FakeFiles({
        "id": "drive-folder-1",
        "name": "KOMAROVA_CORE",
        "mimeType": "application/vnd.google-apps.folder",
        "trashed": False,
    })

    result = health_check(FakeService(files), "drive-folder-1")

    assert result == {
        "status": "ok",
        "backend": "google-drive",
        "folder_id": "drive-folder-1",
    }
    assert files.request_args == {
        "fileId": "drive-folder-1",
        "fields": "id,name,mimeType,trashed",
    }


def test_health_check_fails_closed_when_folder_is_not_accessible():
    files = FakeFiles(error=PermissionError("forbidden"))

    with pytest.raises(RuntimeError, match="google_drive_folder_unavailable"):
        health_check(FakeService(files), "private-folder")


@pytest.mark.parametrize("folder", [
    None,
    {},
    {"id": "other", "mimeType": "application/vnd.google-apps.folder"},
    {"id": "private-folder", "mimeType": "application/pdf"},
    {
        "id": "private-folder",
        "mimeType": "application/vnd.google-apps.folder",
        "trashed": True,
    },
])
def test_health_check_rejects_invalid_or_trashed_targets(folder):
    files = FakeFiles(folder)

    with pytest.raises(RuntimeError, match="google_drive_target_not_available_folder"):
        health_check(FakeService(files), "private-folder")


def test_health_check_requires_configured_folder():
    with pytest.raises(RuntimeError, match="google_drive_folder_id_missing"):
        health_check(FakeService(FakeFiles()), "")
