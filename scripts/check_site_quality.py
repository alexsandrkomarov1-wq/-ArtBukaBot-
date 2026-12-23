from __future__ import annotations
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang=False; self.charset=False; self.viewport=False; self.title=False
        self.h1=False; self.images=[]; self.controls=[]; self.refs=[]; self.ids=set()
        self.in_title=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="html": self.lang=bool(a.get("lang"))
        if tag=="meta":
            self.charset=self.charset or "charset" in a
            self.viewport=self.viewport or a.get("name","").lower()=="viewport"
        if tag=="title": self.in_title=True
        if tag=="h1": self.h1=True
        if tag=="img": self.images.append("alt" in a)
        if tag in ("button","a","input","select","textarea"):
            if tag=="a" and a.get("href"): self.refs.append(a["href"])
            if tag in ("script","link") and a.get("src"): self.refs.append(a["src"])
            if tag=="button": self.controls.append(bool(a.get("aria-label") or a.get("title") or a.get("value")))
        if tag=="script" and a.get("src"): self.refs.append(a["src"])
        if tag=="link" and a.get("href") and a.get("rel","").lower() in ("stylesheet","manifest","icon"): self.refs.append(a["href"])
        if a.get("id"): self.ids.add(a["id"])
    def handle_endtag(self, tag):
        if tag=="title": self.in_title=False
    def handle_data(self, data):
        if self.in_title and data.strip(): self.title=True

def main():
    root=Path(sys.argv[1] if len(sys.argv)>1 else "_site").resolve()
    pages=sorted(root.rglob("*.html"))
    if not pages: print("FAIL: no generated HTML pages"); return 1
    failures=[]; total=0
    for page in pages:
        # Search-engine verification files contain provider-issued tokens,
        # not designed pages. Preserve their contents and exclude only these
        # exact root-level verification artifacts from page-quality scoring.
        if page.relative_to(root).as_posix() in {
            "google906c0d53a84665ad.html",
            "yandex_7754dcbc33c2ed05.html",
            "yandex_d8ededa895a15aca.html",
        }:
            continue
        raw=page.read_text(encoding="utf-8",errors="replace")
        p=Audit(); p.feed(raw)
        buttons=re.findall("<button[^>]*>.*?</button>",raw,re.I|re.S)
        button_names=all(bool(re.sub("<[^>]+>","",b).strip()) or bool(re.search("aria-label=|title=|value=",b,re.I)) for b in buttons)
        checks=[
            ("lang",p.lang),("charset",p.charset),("viewport",p.viewport),
            ("title",p.title),("h1",p.h1),
            ("images-alt",all(p.images) if p.images else True),
            ("button-names",button_names),
            ("no-placeholder-links",not re.search(r"""href=[\"'](?:#|javascript:void\\(0\\))[\"']""",raw,re.I)),
            ("no-http-assets",not re.search(r"""(?:src|href)=[\"']http://""",raw,re.I)),
            ("has-page-content",len(re.sub(r"<[^>]+>"," ",raw).strip())>80),
        ]
        score=sum(ok for _,ok in checks)
        total+=1
        if score/len(checks)<0.98:
            failures.append((page.relative_to(root).as_posix(),score,len(checks),[name for name,ok in checks if not ok]))
    print(f"Static page quality: {total-len(failures)}/{total} pages at or above 98%.")
    for path,score,maximum,missing in failures:
        print(f"FAIL {path}: {score}/{maximum}; missing: {', '.join(missing)}")
    if failures: return 1
    print("PASS: every generated page meets the 98% static quality threshold.")
    return 0
if __name__=="__main__": raise SystemExit(main())
