#!/usr/bin/env python3
"""Static contract checks for the offline local tasks workspace."""
from pathlib import Path
import sys
site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
page = site / "tasks" / "index.html"
script = site / "assets" / "js" / "tasks-workspace.js"
style = site / "assets" / "css" / "tasks-workspace.css"
for path in (page, script, style):
    if not path.is_file():
        raise SystemExit(f"missing local tasks asset: {path}")
html = page.read_text(encoding="utf-8")
js = script.read_text(encoding="utf-8")
for marker in ('data-tasks-app', 'data-task-form', 'data-task-notifications'):
    if marker not in html:
        raise SystemExit(f"tasks page contract missing: {marker}")
for marker in ('KCoreWritingStore', 'Notification.requestPermission', 'showNotification', 'area:"tasks"'):
    if marker not in js:
        raise SystemExit(f"tasks runtime contract missing: {marker}")
if 'fetch(' in js or 'XMLHttpRequest' in js:
    raise SystemExit("local tasks runtime must not require a network request")
print("Local tasks contract: OK (IndexedDB + offline UI + opt-in notifications)")
