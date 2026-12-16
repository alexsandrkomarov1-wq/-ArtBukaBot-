#!/usr/bin/env python3
"""Offline structural validation for KOMAROVA_CORE public registries."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REGISTRY_DIR = ROOT / "CORE" / "registries"

REQUIRED_SOURCE_FIELDS = {
    "id", "category", "provider", "services", "connection_methods",
    "operations", "permissions", "api_limitations", "export_support",
    "status", "last_tested", "notes",
}
ALLOWED_SOURCE_STATUSES = {
    "PLANNED", "RESEARCH", "DESIGNED", "NOT_CONNECTED",
    "TESTING", "LIVE_VERIFIED", "BLOCKED",
}
ALLOWED_MODEL_STATUSES = {
    "PLANNED", "RESEARCH", "DESIGNED", "TESTING", "LIVE_VERIFIED", "BLOCKED",
}


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_sources(data: dict) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for index, item in enumerate(data.get("sources", [])):
        label = f"sources[{index}]"
        missing = REQUIRED_SOURCE_FIELDS - item.keys()
        if missing:
            errors.append(f"{label}: missing fields {sorted(missing)}")
        source_id = item.get("id")
        if not source_id:
            errors.append(f"{label}: empty id")
        elif source_id in ids:
            errors.append(f"{label}: duplicate id {source_id}")
        else:
            ids.add(source_id)
        if item.get("status") not in ALLOWED_SOURCE_STATUSES:
            errors.append(f"{label}: invalid status {item.get('status')!r}")
        for field in ("services", "connection_methods", "operations", "permissions", "api_limitations"):
            if not isinstance(item.get(field), list) or not item[field]:
                errors.append(f"{label}: {field} must be a non-empty list")
    return errors


def validate_models(data: dict) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for index, model in enumerate(data.get("models", [])):
        label = f"models[{index}]"
        model_id = model.get("id")
        if not model_id or model_id in ids:
            errors.append(f"{label}: missing or duplicate id {model_id!r}")
        ids.add(model_id)
        if model.get("status") not in ALLOWED_MODEL_STATUSES:
            errors.append(f"{label}: invalid status {model.get('status')!r}")
        if not model.get("required_tests"):
            errors.append(f"{label}: required_tests must not be empty")
        if not model.get("constraints"):
            errors.append(f"{label}: constraints must not be empty")
    return errors


def validate_folder_registry(data: dict) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for index, item in enumerate(data.get("folders", [])):
        label = f"folders[{index}]"
        folder_id = item.get("folder_id")
        if not folder_id or folder_id in ids:
            errors.append(f"{label}: missing or duplicate folder_id {folder_id!r}")
        ids.add(folder_id)
        if not item.get("path") or not item.get("purpose"):
            errors.append(f"{label}: path and purpose are required")
        if item.get("parent_folder_id") != data.get("project_uid"):
            errors.append(f"{label}: unexpected parent_folder_id")
    return errors


def validate_mail_registry(data: dict) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for index, item in enumerate(data.get("account_slots", [])):
        label = f"account_slots[{index}]"
        account_id = item.get("id")
        if not account_id or account_id in ids:
            errors.append(f"{label}: missing or duplicate id {account_id!r}")
        ids.add(account_id)
        if item.get("address") is not None:
            errors.append(f"{label}: public registry must not contain mailbox addresses")
        if item.get("credential_location") != "LOCAL_SECRET_STORE_ONLY":
            errors.append(f"{label}: credentials must remain in local secret storage")
    return errors


def validate_storage_registry(data: dict) -> list[str]:
    errors: list[str] = []
    ids: set[str] = set()
    for index, item in enumerate(data.get("targets", [])):
        label = f"targets[{index}]"
        target_id = item.get("storage_target_id")
        if not target_id or target_id in ids:
            errors.append(f"{label}: missing or duplicate storage_target_id {target_id!r}")
        ids.add(target_id)
        if item.get("remote_folder_name") != "KOMAROVA_CORE":
            errors.append(f"{label}: unexpected remote folder name")
        if item.get("remote_folder_id") is not None and item.get("auth_status") != "LIVE_VERIFIED":
            errors.append(f"{label}: remote folder ID cannot be set before verified authorization")
    return errors


def validate_site_modules(data: dict, manifest: dict) -> list[str]:
    errors: list[str] = []
    modules = data.get("modules", [])
    ids: set[str] = set()
    paths: set[str] = set()
    for index, item in enumerate(modules):
        label = f"modules[{index}]"
        module_id = item.get("module_id")
        if not module_id or module_id in ids:
            errors.append(f"{label}: missing or duplicate module_id {module_id!r}")
        ids.add(module_id)
        path = item.get("path")
        if path is not None:
            if not isinstance(path, str) or not path.startswith("/") or not path.endswith("/"):
                errors.append(f"{label}: path must be null or a canonical absolute path ending in '/'")
            elif path in paths:
                errors.append(f"{label}: duplicate route path {path!r}")
            else:
                paths.add(path)
        if not item.get("layer") or not item.get("runtime_state"):
            errors.append(f"{label}: layer and runtime_state are required")
        if not isinstance(item.get("shared_contracts"), list):
            errors.append(f"{label}: shared_contracts must be a list")
    for item in modules:
        parent = item.get("parent_id")
        if parent is not None and parent not in ids:
            errors.append(f"module {item.get('module_id')!r}: unknown parent_id {parent!r}")
    if data.get("project_uid") != manifest.get("project_uid"):
        errors.append("site module registry project_uid does not match project manifest")
    contract = data.get("runtime_contract", {})
    if contract.get("event_scope") != "current_browser_document_only":
        errors.append("site runtime event scope must remain explicitly local to the current browser document")
    if contract.get("persistent_central_audit") is not False:
        errors.append("site runtime must not claim a persistent central audit log")
    return errors


def main() -> int:
    sources = load_json(REGISTRY_DIR / "plugin_support_registry.json")
    models = load_json(REGISTRY_DIR / "ai_model_registry.json")
    folders = load_json(REGISTRY_DIR / "folder_identity_registry.json")
    mail = load_json(REGISTRY_DIR / "mail_account_registry.json")
    storage = load_json(REGISTRY_DIR / "storage_target_registry.json")
    manifest = load_json(ROOT / "CORE" / "PROJECT_MANIFEST.json")
    site_modules = load_json(REGISTRY_DIR / "site_module_registry.json")
    errors = (
        validate_sources(sources)
        + validate_models(models)
        + validate_folder_registry(folders)
        + validate_mail_registry(mail)
        + validate_storage_registry(storage)
        + validate_site_modules(site_modules, manifest)
    )
    if folders.get("project_uid") != manifest.get("project_uid"):
        errors.append("folder registry project_uid does not match project manifest")
    if mail.get("project_uid") != manifest.get("project_uid"):
        errors.append("mail registry project_uid does not match project manifest")
    if storage.get("project_uid") != manifest.get("project_uid"):
        errors.append("storage registry project_uid does not match project manifest")

    source_count = len(sources.get("sources", []))
    model_count = len(models.get("models", []))
    print(f"Source registry: {source_count} entries")
    print(f"AI model registry: {model_count} entries")
    print(f"Folder registry: {len(folders.get('folders', []))} entries")
    print(f"Mail account slots: {len(mail.get('account_slots', []))}")
    print(f"Storage targets: {len(storage.get('targets', []))}")
    print(f"Site modules: {len(site_modules.get('modules', []))}")

    if errors:
        print("VALIDATION: FAILED")
        for error in errors:
            print(f"- {error}")
        return 1

    print("VALIDATION: PASSED")
    print("Note: structural validation only; no provider, OAuth, API, model, mailbox or storage connection was tested.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
