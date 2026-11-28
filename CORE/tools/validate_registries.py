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


def main() -> int:
    sources = load_json(REGISTRY_DIR / "plugin_support_registry.json")
    models = load_json(REGISTRY_DIR / "ai_model_registry.json")
    errors = validate_sources(sources) + validate_models(models)

    source_count = len(sources.get("sources", []))
    model_count = len(models.get("models", []))
    print(f"Source registry: {source_count} entries")
    print(f"AI model registry: {model_count} entries")

    if errors:
        print("VALIDATION: FAILED")
        for error in errors:
            print(f"- {error}")
        return 1

    print("VALIDATION: PASSED")
    print("Note: structural validation only; no provider, OAuth, API, model or storage connection was tested.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
