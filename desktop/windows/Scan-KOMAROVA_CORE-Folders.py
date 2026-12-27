#!/usr/bin/env python3
"""Read-only folder discovery; passport writes require --write-passports."""
from __future__ import annotations
import argparse, datetime as dt, json, os
from pathlib import Path
PROJECT_UID="KCORE-7F3A6B2E-2026-0001"
REGISTRY_REL=Path("CORE/registries/folder_identity_registry.json")
SKIP_DIRS={".git","__pycache__","node_modules",".venv","venv","RUNTIME","backups","BACKUPS"}
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--root",required=True)
    ap.add_argument("--report")
    ap.add_argument("--write-passports",action="store_true")
    a=ap.parse_args(); root=Path(a.root).expanduser().resolve()
    if not root.is_dir(): raise SystemExit("Project root not found")
    reg=json.loads((root/REGISTRY_REL).read_text(encoding="utf-8"))
    by_name={}
    for cur,dirs,_ in os.walk(root,topdown=True,followlinks=False):
        dirs[:]=[d for d in dirs if d not in SKIP_DIRS and not (Path(cur)/d).is_symlink()]
        by_name.setdefault(Path(cur).name.casefold(),[]).append(Path(cur))
    out=[]
    for item in reg.get("folders",[]):
        rel=Path(item["path"]); exact=root/rel
        matches=[exact] if exact.is_dir() else by_name.get(rel.name.casefold(),[])
        kind="EXACT_PATH" if exact.is_dir() else ("NAME_MATCH_REQUIRES_REVIEW" if matches else "NOT_FOUND")
        if not matches:
            out.append({"folder_id":item["folder_id"],"registered_path":item["path"],"match":kind})
        for folder in matches:
            passport=folder/"folder.identity.json"; status="EXISTS" if passport.exists() else "MISSING"; created=False
            if a.write_passports and not passport.exists() and kind=="EXACT_PATH":
                payload={"schema_version":"1.0.0","project_uid":PROJECT_UID,"folder_id":item["folder_id"],
                  "parent_folder_id":item.get("parent_folder_id",PROJECT_UID),"folder_name":folder.name,
                  "relative_path_at_creation":folder.relative_to(root).as_posix(),"purpose":item.get("purpose"),
                  "created_at_utc":dt.datetime.now(dt.timezone.utc).isoformat(),
                  "identity_policy":"folder_id_is_stable; path_is_locator; hash_is_not_identity"}
                try:
                    with passport.open("x",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,indent=2); f.write("\n")
                    status="CREATED"; created=True
                except FileExistsError: status="EXISTS"
            out.append({"folder_id":item["folder_id"],"registered_path":item["path"],
              "actual_path":folder.relative_to(root).as_posix(),"match":kind,"passport":status,"created":created})
    report={"project_uid":PROJECT_UID,"root":str(root),"generated_at_utc":dt.datetime.now(dt.timezone.utc).isoformat(),
      "write_passports_requested":a.write_passports,"results":out,
      "warnings":["Name-only matches are suggestions and receive no passport.",
       "No folders or files were moved, renamed, deleted or overwritten.",
       "Private data and runtime folders are excluded from scanning."]}
    rendered=json.dumps(report,ensure_ascii=False,indent=2); print(rendered)
    if a.report:
        target=Path(a.report).expanduser().resolve(); target.parent.mkdir(parents=True,exist_ok=True)
        target.write_text(rendered+"\n",encoding="utf-8")
    return 0
if __name__=="__main__": raise SystemExit(main())
