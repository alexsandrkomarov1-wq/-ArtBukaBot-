from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "cloud-network.md").read_text(encoding="utf-8")
SCRIPT = (ROOT / "assets/js/region-resilience.js").read_text(encoding="utf-8")
DOC = (ROOT / "docs/REGIONAL_RESILIENCE.md").read_text(encoding="utf-8")

assert 'data-region-resilience' in PAGE
assert 'data-region-refresh' in PAGE
assert 'region-resilience.js' in PAGE
assert 'github.io/-ArtBukaBot-' not in PAGE
assert 'data-region-check="worker"' in PAGE
assert 'data-region-check="drive"' in PAGE
assert '"/health"' in SCRIPT
assert '"/api/drive/config"' in SCRIPT
assert 'credentials: "omit"' in SCRIPT
assert 'navigator.geolocation' not in SCRIPT
assert 'window.location.replace' not in SCRIPT
assert 'Россия, Китай, Европа и США' in DOC
assert 'не является основанием отключать' in DOC
assert 'SHA-256' in DOC
print("Regional resilience contract: OK")
