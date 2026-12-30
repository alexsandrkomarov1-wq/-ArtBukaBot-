#!/usr/bin/env python3
"""Structural validation for the KOMAROVA_CORE My World data contract."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "CORE" / "registries" / "my_world_data_registry.json"

REQUIRED_MODULES = {
    "family-album", "family-history", "events", "documents",
    "notes-calendar-tasks", "health", "movement", "horoscope-dreams",
    "ira-art-space", "gallery", "books", "music", "media-player",
    "workspace", "travel", "walks", "assistant",
}


def unique(values: list[str], label: str, errors: list[str]) -> None:
    if len(values) != len(set(values)):
        errors.append(f"{label} must be unique")


def main() -> int:
    errors: list[str] = []
    try:
        data = json.loads(REGISTRY.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"VALIDATION: FAILED - cannot load registry: {exc}")
        return 1

    if data.get("schema_version") != 1:
        errors.append("schema_version must equal 1")
    if data.get("project_uid") != "KCORE-7F3A6B2E-2026-0001":
        errors.append("project_uid does not match KOMAROVA_CORE")

    authorship = data.get("authorship", {})
    human = authorship.get("primary_human_author", {})
    assistant = authorship.get("assistant", {})
    if human.get("display_name") != "Ира Комарова" or human.get("role") != "author":
        errors.append("Ира Комарова must remain the primary human author")
    if human.get("identity_ref") != "existing_PERSON_ID_registry":
        errors.append("Ira must resolve through the existing PERSON-ID registry")
    if assistant.get("agent_id") != "ira-assistant" or assistant.get("display_name") != "Ирочка":
        errors.append("Ira assistant attribution is missing")
    if not assistant.get("allowed_contribution_roles"):
        errors.append("assistant contribution roles must be explicit")
    if "Do not silently replace the human author" not in assistant.get("rule", ""):
        errors.append("assistant must not silently replace human authorship")

    envelope = data.get("common_envelope", {})
    required_fields = set(envelope.get("required_fields", []))
    for field in ("entity_id", "entity_type", "authors", "contributions", "source_refs", "revision"):
        if field not in required_fields:
            errors.append(f"common envelope missing required field: {field}")

    modules = data.get("modules", [])
    module_ids = [item.get("module_id", "") for item in modules]
    routes = [item.get("route", "") for item in modules]
    unique(module_ids, "module_id", errors)
    unique(routes, "route", errors)
    missing = REQUIRED_MODULES - set(module_ids)
    if missing:
        errors.append("missing modules: " + ", ".join(sorted(missing)))
    for module in modules:
        if not module.get("label") or not module.get("route", "").startswith("/"):
            errors.append(f"invalid label/route for module {module.get('module_id')}")
        kinds = module.get("entity_types", [])
        if not kinds:
            errors.append(f"module has no entity_types: {module.get('module_id')}")
        unique(kinds, f"entity_types in {module.get('module_id')}", errors)

    if data.get("implementation_gates", {}).get("database_schema") != "NOT_IMPLEMENTED_BY_THIS_REGISTRY":
        errors.append("registry must not claim that it implements the database schema")

    if errors:
        print("VALIDATION: FAILED")
        for error in errors:
            print(f"- {error}")
        return 1

    print(f"VALIDATION: PASSED - {len(modules)} modules, unique routes and entity types")
    print("AUTHORS: Ira Komarova (human author) + Ira assistant (separate contribution provenance)")
    print("SCOPE: structural validation only; no database, API, sync or storage connection was tested")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
