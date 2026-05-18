"""크롤링한 HTML에서 이미지 URL 모두 추출"""
import re
import os
import json
from urllib.parse import urljoin

BASE = "https://morineclinic.com"

results = {}

for fname in os.listdir("crawled"):
    if not fname.endswith(".html"):
        continue
    with open(f"crawled/{fname}", encoding="utf-8") as f:
        html = f.read()
    
    page = fname.replace(".html", "")
    
    # img 태그의 src
    srcs = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', html)
    # data-src (lazy loading)
    data_srcs = re.findall(r'data-src=["\']([^"\']+)["\']', html)
    # background-image
    bgs = re.findall(r'background-image\s*:\s*url\(["\']?([^"\')]+)', html)
    # style 안의 url
    styles = re.findall(r'url\(["\']?(/[^"\')]+\.(?:jpg|jpeg|png|webp|gif))', html, re.IGNORECASE)
    
    all_imgs = set()
    for src in srcs + data_srcs + bgs + styles:
        if not src or src.startswith('data:'):
            continue
        # 외부 도메인 제외
        if src.startswith('http') and 'morineclinic' not in src and 'imweb' not in src:
            continue
        full = urljoin(BASE, src)
        all_imgs.add(full)
    
    results[page] = sorted(all_imgs)

with open("crawled/images.json", "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

# 카테고리별 키워드 추출하여 출력
print("\n=== 페이지별 이미지 ===")
for page, imgs in results.items():
    print(f"\n[{page}] {len(imgs)}개")
    for img in imgs[:30]:
        print(f"  {img}")
