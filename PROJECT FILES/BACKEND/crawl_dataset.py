"""
crawl_dataset.py
════════════════
Downloads house exterior images using BingImageCrawler.
Target: ~1800 images per BHK folder (600 per budget tier).

HOW TO RUN:
  pip install icrawler
  python crawl_dataset.py

After crawl finishes run:
  python remove_duplicates.py

Then start backend:
  uvicorn main:app --reload

Images save to:
  dataset/images/1BHK/   ← Economy: [0:600]  Standard: [600:1200]  Luxury: [1200:1800]
  dataset/images/2BHK/   ← same split
  dataset/images/3BHK/   ← same split

Total target: 1800 × 3 = 5400 images
"""

from icrawler.builtin import BingImageCrawler
import os, time

BASE_DIR = "dataset/images"

# 9 keywords × 200 images = 1800 per BHK
JOBS = {
    "1BHK": [
        "small house front elevation India",         # Economy tier feel
        "budget 1BHK house exterior India",
        "single floor small house design India",
        "low cost small house elevation design",
        "simple village house front elevation",
        "compact modern house India exterior",       # Standard tier feel
        "1BHK independent house exterior India",
        "contemporary small house elevation India",
        "minimalist single bedroom house exterior",  # Luxury tier feel
    ],
    "2BHK": [
        "2BHK house front elevation India",
        "double bedroom house exterior design India",
        "budget 2 bedroom house elevation India",
        "simple 2BHK house design exterior",
        "modern 2BHK house elevation India",         # Standard
        "independent 2BHK house India exterior",
        "2 floor house elevation design India",
        "contemporary 2BHK house India",
        "premium 2BHK villa exterior India",         # Luxury
    ],
    "3BHK": [
        "3BHK house front elevation India",
        "three bedroom house exterior India",
        "budget 3BHK house elevation design",
        "simple 3BHK house exterior India",
        "modern 3BHK house elevation India",         # Standard
        "independent 3BHK villa India exterior",
        "duplex 3BHK house elevation India",
        "luxury 3BHK villa exterior India",          # Luxury
        "premium villa front elevation India",
    ],
}

IMAGES_PER_KEYWORD = 200   # 9 × 200 = 1800 per BHK

for bhk, keywords in JOBS.items():
    out = os.path.join(BASE_DIR, bhk)
    os.makedirs(out, exist_ok=True)

    existing = len([f for f in os.listdir(out) if f.lower().endswith((".jpg",".jpeg",".png",".webp"))])
    print(f"\n{'='*50}")
    print(f"📁 {bhk} — {existing} images already downloaded")
    print(f"{'='*50}")

    for keyword in keywords:
        print(f"\n  📥 Crawling: '{keyword}' → {out}")
        crawler = BingImageCrawler(
            storage={"root_dir": out},
            downloader_threads=4,
            parser_threads=2,
        )
        crawler.crawl(
            keyword=keyword,
            max_num=IMAGES_PER_KEYWORD,
            min_size=(300, 300),
        )
        time.sleep(3)  # polite delay

    final = len([f for f in os.listdir(out) if f.lower().endswith((".jpg",".jpeg",".png",".webp"))])
    print(f"\n  ✅ {bhk} done — {final} images total (target: 1800)")

print("\n" + "="*50)
print("✅ Crawl complete!")
print("Next step: python remove_duplicates.py")
print("="*50)