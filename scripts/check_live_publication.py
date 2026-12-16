from __future__ import annotations

import os
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

BASE = "https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-"
PAGES = {
    "Главная": BASE + "/",
    "Путешествия": BASE + "/travel/",
    "Прогулки": BASE + "/walk/",
    "3D-мир": BASE + "/world-3d/",
}


def probe(url: str, attempts: int = 3) -> tuple[str, str]:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "KOMAROVA_CORE-Publication-Probe/1.0", "Cache-Control": "no-cache"},
    )
    last = ("UNCONFIRMED", "no response")
    for attempt in range(1, attempts + 1):
        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                status = response.status
                if 200 <= status < 400:
                    return ("CONFIRMED", f"HTTP {status}")
                last = ("UNCONFIRMED", f"HTTP {status}")
        except urllib.error.HTTPError as error:
            last = ("UNCONFIRMED", f"HTTP {error.code}")
        except urllib.error.URLError as error:
            reason = getattr(error, "reason", error)
            last = ("UNCONFIRMED", f"network error: {reason}")
        except TimeoutError:
            last = ("UNCONFIRMED", "timeout")
        if attempt < attempts:
            time.sleep(attempt * 3)
    return last


def main() -> int:
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    results = [(name, url, *probe(url)) for name, url in PAGES.items()]
    confirmed = sum(state == "CONFIRMED" for _, _, state, _ in results)
    lines = [
        "# KOMAROVA_CORE external publication probe",
        "",
        f"- Checked: {stamp}",
        f"- Probe origin: GitHub Actions hosted runner (independent of the assistant execution environment)",
        f"- Result: {confirmed}/{len(results)} pages returned HTTP 2xx/3xx",
        "",
        "| Page | Result | Detail |",
        "|---|---|---|",
    ]
    for name, url, state, detail in results:
        lines.append(f"| {name} | {state} | {detail} |")
    lines.extend([
        "",
        "A successful deployment job proves publication was requested and completed; only this HTTP probe confirms that the public URL answered from this runner.",
        "A failed probe does not by itself prove a global outage: DNS, routing, TLS, and origin errors are recorded separately in the detail field.",
    ])
    report = "\n".join(lines) + "\n"
    print(report)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as output:
            output.write(report)
    return 0 if confirmed == len(results) else 2


if __name__ == "__main__":
    raise SystemExit(main())
