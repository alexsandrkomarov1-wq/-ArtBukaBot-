import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/"CORE/registries/workspace_engine_manifest.json").read_text(encoding="utf-8"))
policy=manifest["policy"]
assert policy["independent_runtime"] is True
assert "preserve_originals" in policy["data_safety"]
assert manifest["rollout_order"] == ["book-world","natal-and-symbolic-tools","city-architecture-and-home-planner","travel","family-photo-studio","family-voice-connectivity"]
modules=manifest["modules"]
assert modules["book-world"]["primary_engine"] == "book-engine.js"
assert modules["book-world"]["status"] == "web_local_reader_implemented_ci_pending"
assert "EPUB_external_reader_share_or_download" in modules["book-world"]["fallbacks"]
assert modules["natal-and-symbolic-tools"]["status"] == "daily_personal_transit_horoscope_added_ci_and_cross_platform_validation_pending"
assert "Astronomy Engine 2.1.19" in modules["natal-and-symbolic-tools"]["primary_engine"]
assert "approximate orbital elements" not in modules["natal-and-symbolic-tools"]["engines"]["natal_chart"]
assert modules["city-architecture"]["status"] == "existing_map_foundations_isolation_incomplete"
assert modules["home-and-dacha-planner"]["status"] == "planned_not_implemented"
assert modules["travel"]["status"] == "existing_maps_and_routes_partial"
assert modules["family-photo-studio"]["status"] == "deferred_existing_seven_photos_preserved"
assert "preserve_existing_seven_photos" in modules["family-photo-studio"]["constraints"]
assert modules["family-voice-connectivity"]["status"] == "phase_one_connectivity_control_planned"
print("Independent workspace engine manifest and ordered fallback policy passed.")
