#!/usr/bin/env python3
"""Validate the six-theme family album source registry."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
REGISTRY=ROOT/"CORE"/"registries"/"family_album_source_registry.json"
EXPECTED={"family-portrait","architecture-cities","generations-memory","travel","books-stories","festive-moments"}
def main():
    data=json.loads(REGISTRY.read_text(encoding="utf-8"))
    themes=data.get("themes",[])
    ids=[item.get("id") for item in themes]
    errors=[]
    if set(ids)!=EXPECTED or len(ids)!=6: errors.append("The registry must contain exactly the six required theme IDs.")
    if len(ids)!=len(set(ids)): errors.append("Theme IDs must be unique.")
    for item in themes:
        for key in ("local_sources","cloud_sources"):
            if not isinstance(item.get(key),list): errors.append(f"{item.get('id')}: {key} must be a list.")
        if not item.get("folder","").startswith("assets/media/"): errors.append(f"{item.get('id')}: invalid media folder.")
    if data.get("policy",{}).get("credentials_allowed") is not False: errors.append("Credentials must never be stored in this public registry.")
    if errors:
        print("FAMILY ALBUM REGISTRY: FAILED")
        for error in errors: print("- "+error)
        return 1
    print("FAMILY ALBUM REGISTRY: PASSED (6 themes, separate local/cloud lists)")
    return 0
if __name__=="__main__": raise SystemExit(main())
