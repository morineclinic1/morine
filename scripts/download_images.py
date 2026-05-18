"""모든 이미지 다운로드 + 페이지별 고유 이미지 분류"""
import json
import os
import urllib.request
from urllib.parse import urlparse

with open("crawled/images.json", encoding="utf-8") as f:
    pages = json.load(f)

os.makedirs("public/morine", exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0", "Referer": "https://morineclinic.com/"}

# 모든 이미지 합치기
all_imgs = set()
for imgs in pages.values():
    all_imgs.update(imgs)

print(f"총 {len(all_imgs)}개 고유 이미지")

# 다운로드
for url in sorted(all_imgs):
    fname = os.path.basename(urlparse(url).path)
    if not fname or '.' not in fname:
        continue
    out = f"public/morine/{fname}"
    if os.path.exists(out):
        continue
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
        with open(out, "wb") as f:
            f.write(data)
        print(f"  OK {fname} ({len(data)} bytes)")
    except Exception as e:
        print(f"  FAIL {fname}: {e}")

# 페이지별 고유 이미지 (다른 페이지 모두에 공통으로 나타나는 건 footer/header이므로 제외)
common = None
for page, imgs in pages.items():
    s = set(imgs)
    common = s if common is None else common & s

print(f"\n공통 이미지(헤더/푸터): {len(common)}개")

unique = {}
for page, imgs in pages.items():
    unique[page] = [i for i in imgs if i not in common]

with open("crawled/unique.json", "w", encoding="utf-8") as f:
    json.dump(unique, f, ensure_ascii=False, indent=2)

print("\n=== 페이지별 고유 이미지 ===")
for page, imgs in unique.items():
    print(f"\n[{page}] {len(imgs)}개")
    for img in imgs:
        fname = os.path.basename(urlparse(img).path)
        out = f"public/morine/{fname}"
        size = os.path.getsize(out) if os.path.exists(out) else 0
        print(f"  {fname}  ({size//1024}KB)")
