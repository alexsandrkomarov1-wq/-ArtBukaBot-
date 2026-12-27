from __future__ import annotations

import json
import os
import subprocess
from datetime import datetime, timezone
from urllib.parse import urlencode

HOST = "alexsandrkomarov1-wq.github.io"
BASE = f"https://{HOST}/-ArtBukaBot-"
VERIFICATION_FILE = "google906c0d53a84665ad.html"
VERIFICATION_URL = BASE + "/" + VERIFICATION_FILE
VERIFICATION_BODY = "google-site-verification: " + VERIFICATION_FILE
PAGES = {
    "Главная": BASE + "/",
    "Документация": BASE + "/documentation/",
    "Загрузки": BASE + "/downloads/",
    "Карта сайта": BASE + "/sitemap.xml",
    "Путешествия": BASE + "/travel/",
    "Прогулки": BASE + "/walk/",
    "3D-мир": BASE + "/world-3d/",
}
RESOLVERS = (
    ("Cloudflare DoH", "cloudflare-dns.com", "1.1.1.1", "https://cloudflare-dns.com/dns-query"),
    ("Google DoH", "dns.google", "8.8.8.8", "https://dns.google/resolve"),
)


def run(command: list[str], timeout: int = 20) -> tuple[int, str, str]:
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=timeout, check=False)
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except (OSError, subprocess.TimeoutExpired) as error:
        return 127, "", str(error)


def resolve_with_doh(label: str, doh_host: str, bootstrap_ip: str, endpoint: str) -> tuple[list[str], str]:
    query = urlencode({"name": HOST, "type": "A"})
    url = endpoint + ("&" if "?" in endpoint else "?") + query
    command = [
        "curl", "--silent", "--show-error", "--fail", "--connect-timeout", "10",
        "--max-time", "15", "--retry", "3", "--retry-delay", "2", "--retry-all-errors",
        "--resolve", f"{doh_host}:443:{bootstrap_ip}",
        "-H", "accept: application/dns-json", url,
    ]
    code, stdout, stderr = run(command, timeout=70)
    if code != 0:
        return [], f"{label}: resolver request failed after bounded retries ({stderr or code})"
    try:
        payload = json.loads(stdout)
        addresses = sorted({
            item["data"] for item in payload.get("Answer", [])
            if item.get("type") == 1 and item.get("data")
        })
        if not addresses:
            return [], f"{label}: no A records (DNS status {payload.get('Status', 'unknown')})"
        return addresses, f"{label}: {', '.join(addresses)}"
    except (json.JSONDecodeError, TypeError, KeyError) as error:
        return [], f"{label}: invalid DNS response ({error})"


def probe_page(url: str, ip: str) -> tuple[bool, str]:
    command = [
        "curl", "--silent", "--show-error", "--location", "--output", "/dev/null",
        "--write-out", "%{http_code}", "--connect-timeout", "10", "--max-time", "30",
        "--retry", "3", "--retry-delay", "2", "--retry-all-errors",
        "--resolve", f"{HOST}:443:{ip}", url,
    ]
    code, stdout, stderr = run(command, timeout=130)
    if code != 0:
        return False, f"curl exit {code} after bounded retries: {stderr or 'connection failed'}"
    try:
        status = int(stdout)
    except ValueError:
        return False, f"invalid HTTP status: {stdout!r}"
    return 200 <= status < 400, f"HTTP {status}"


def probe_verification_file(url: str, ip: str) -> tuple[bool, str]:
    command = [
        "curl", "--silent", "--show-error", "--location", "--fail",
        "--connect-timeout", "10", "--max-time", "30",
        "--retry", "3", "--retry-delay", "2", "--retry-all-errors",
        "--resolve", f"{HOST}:443:{ip}", url,
    ]
    code, stdout, stderr = run(command, timeout=130)
    if code != 0:
        return False, f"curl exit {code} after bounded retries: {stderr or 'connection failed'}"
    body = stdout.strip()
    if body != VERIFICATION_BODY:
        return False, f"HTTP body mismatch: expected {VERIFICATION_BODY!r}, received {body[:160]!r}"
    return True, "HTTP body exactly matches the Google verification token"


def main() -> int:
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    resolver_results = [
        (label, *resolve_with_doh(label, doh_host, bootstrap_ip, endpoint))
        for label, doh_host, bootstrap_ip, endpoint in RESOLVERS
    ]
    addresses = sorted({ip for _, ips, _ in resolver_results for ip in ips})
    lines = [
        "# KOMAROVA_CORE external publication probe",
        "",
        f"- Checked: {stamp}",
        "- Probe origin: GitHub Actions hosted runner",
        "- DNS method: independent Cloudflare and Google DNS-over-HTTPS endpoints",
        "- HTTP method: curl HTTPS probes pinned to resolved IPs; system DNS is bypassed for the page request",
        "",
        "## DNS results",
        "",
    ]
    lines.extend(f"- {detail}" for _, _, detail in resolver_results)
    lines.extend(["", "## Page results", "", "| Page | Result | Probe details |", "|---|---|---|"])
    confirmed = 0
    for name, url in PAGES.items():
        attempts = [probe_page(url, ip) for ip in addresses]
        successful = [detail for ok, detail in attempts if ok]
        if successful:
            state = "CONFIRMED"
            detail = "; ".join(successful)
            confirmed += 1
        else:
            state = "UNCONFIRMED"
            detail = "; ".join(detail for _, detail in attempts) if attempts else "No address returned by independent DNS resolvers"
        lines.append(f"| {name} | {state} | {detail} |")
    token_attempts = [probe_verification_file(VERIFICATION_URL, ip) for ip in addresses]
    token_success = [detail for ok, detail in token_attempts if ok]
    if token_success:
        token_state = "CONFIRMED"
        token_detail = "; ".join(token_success)
        confirmed += 1
    else:
        token_state = "UNCONFIRMED"
        token_detail = "; ".join(detail for _, detail in token_attempts) if token_attempts else "No address returned by independent DNS resolvers"
    lines.extend([
        "",
        "## Google Search Console verification file",
        "",
        f"- URL: {VERIFICATION_URL}",
        f"- Expected exact body: {VERIFICATION_BODY}",
        f"- Result: {token_state} ({token_detail})",
        "",
        f"- Result: {confirmed}/{len(PAGES) + 1} pages and verification file confirmed.",
        "",
        "This check uses two independent DNS-over-HTTPS providers and direct HTTPS requests pinned to their returned IP addresses.",
        "A successful deployment job alone does not confirm public availability. A failed probe identifies a failure from this runner and does not by itself prove a global outage.",
    ])
    report = "\n".join(lines) + "\n"
    print(report)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as output:
            output.write(report)
    return 0 if confirmed == len(PAGES) + 1 else 1


if __name__ == "__main__":
    raise SystemExit(main())
