"""추가 카테고리 가격 페이지 크롤링"""
import urllib.request
import os
import re

BASE = "https://morineclinic.com"

PAGES = {
    "male_lower": "/_idx/c694e11ad8a90e/c694e11e88a927&mvb4=promotion01:lst&category=lower",
    "male_upper": "/_idx/c694e11ad8a90e/c694e11e88a927&mvb4=promotion01:lst&category=upper",
    "female_lower": "/_idx/c694e11ad8a90e/c694e11e98a929&mvb4=promotion02:lst&category=lower",
    "female_face": "/_idx/c694e11ad8a90e/c694e11e98a929&mvb4=promotion02:lst&category=face",
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
}

os.makedirs("crawled", exist_ok=True)

for name, path in PAGES.items():
    url = BASE + path
    print(f"Fetching {name}: {url}")
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            html = resp.read().decode("utf-8", errors="replace")
        with open(f"crawled/{name}.html", "w", encoding="utf-8") as f:
            f.write(html)
        # extract just price subjects + raw data
        subjects = re.findall(r'<a[^>]*>([^<]+)</a>\s*</div>\s*<div class="promo-desc">([^<]*)</div>\s*\n?\s*<div class="price-table"[^>]*data-raw="([^"]+)"', html)
        for s, d, r in subjects:
            print(f"  - {s.strip()} | {d.strip()[:60]}")
            for line in r.split("\n"):
                if line.strip():
                    print(f"      {line.strip()}")
        print(f"  -> {len(html)} bytes")
    except Exception as e:
        print(f"  ERROR: {e}")
