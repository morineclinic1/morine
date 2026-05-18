"""모린의원 사이트 전체 페이지 크롤링"""
import urllib.request
import json
import re
import os

BASE = "https://morineclinic.com"

PAGES = {
    "home": "/",
    "about_intro": "/_idx/c694e11ad8a90a/c694e11ce8a913",      # 병원소개
    "about_doctor": "/_idx/c694e11ad8a90a/c694e11ce8a915",     # 의료진 소개
    "about_space": "/_idx/c694e11ad8a90a/c694e11cf8a917",      # 모린 공간
    "about_location": "/_idx/c694e11ad8a90a/c694e11cf8a919",   # 오시는길
    "process_gentlemax": "/_idx/c694e11ad8a90c/c694e11dc8a91e",  # 젠틀맥스 프로 플러스
    "process_male": "/_idx/c694e11ad8a90c/c694e11dc8a920",       # 모린 남성제모
    "process_female": "/_idx/c694e11ad8a90c/c694e11dc8a922",     # 모린 여성제모
    "price_male": "/_idx/c694e11ad8a90e/c694e11e88a927&mvb4=promotion01:lst&category=face",
    "price_female": "/_idx/c694e11ad8a90e/c694e11e98a929&mvb4=promotion02:lst&category=upper",
    "price_wedding": "/_idx/c694e11ad8a90e/c694e11e98a92b",      # 웨딩라인 제모
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
}

os.makedirs("crawled", exist_ok=True)

results = {}

for name, path in PAGES.items():
    url = BASE + path
    print(f"Fetching {name}: {url}")
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as resp:
            html = resp.read().decode("utf-8", errors="replace")
        
        with open(f"crawled/{name}.html", "w", encoding="utf-8") as f:
            f.write(html)
        
        text = re.sub(r"<script[\s\S]*?</script>", "", html)
        text = re.sub(r"<style[\s\S]*?</style>", "", text)
        text = re.sub(r"<[^>]+>", " ", text)
        text = re.sub(r"\s+", " ", text).strip()
        
        results[name] = {
            "url": url,
            "html_length": len(html),
            "text_preview": text[:3000],
        }
        print(f"  -> {len(html)} bytes, text {len(text)} chars")
    except Exception as e:
        print(f"  ERROR: {e}")
        results[name] = {"url": url, "error": str(e)}

with open("crawled/summary.json", "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print("\n--- DONE ---")
