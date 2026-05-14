"""
remove_duplicates.py
════════════════════
Removes duplicate images using perceptual hashing (pHash).
Run AFTER crawl_dataset.py, BEFORE starting backend.

HOW TO RUN:
  pip install pillow imagehash
  python remove_duplicates.py

What it does:
  - Opens every image in dataset/images/1BHK, 2BHK, 3BHK
  - Computes pHash (perceptual hash) for each image
  - If two images look the same → deletes the duplicate
  - Also removes corrupt / unreadable files
"""

import os
from PIL import Image
import imagehash

FOLDERS = [
    "dataset/images/1BHK",
    "dataset/images/2BHK",
    "dataset/images/3BHK",
]

EXTS = (".jpg", ".jpeg", ".png", ".webp")

def remove_duplicates(folder: str):
    if not os.path.exists(folder):
        print(f"  ⚠️  Folder not found: {folder}")
        return 0, 0

    files = [f for f in os.listdir(folder) if f.lower().endswith(EXTS)]
    seen  = {}
    removed = 0
    corrupt = 0

    for fname in files:
        path = os.path.join(folder, fname)
        try:
            img = Image.open(path).convert("RGB")
            h   = str(imagehash.phash(img))
            if h in seen:
                os.remove(path)
                removed += 1
            else:
                seen[h] = path
        except Exception:
            # Corrupt or unreadable file
            try:
                os.remove(path)
                corrupt += 1
            except: pass

    return removed, corrupt

total_removed = 0
total_corrupt = 0

for folder in FOLDERS:
    print(f"\n🔍 Scanning {folder}...")
    before = len([f for f in os.listdir(folder) if f.lower().endswith(EXTS)]) if os.path.exists(folder) else 0
    rm, co = remove_duplicates(folder)
    after  = len([f for f in os.listdir(folder) if f.lower().endswith(EXTS)]) if os.path.exists(folder) else 0
    total_removed += rm
    total_corrupt += co
    print(f"  Before: {before} → After: {after} | Duplicates removed: {rm} | Corrupt removed: {co}")

print(f"\n✅ Done! Total removed: {total_removed} duplicates + {total_corrupt} corrupt files")
print("Next step: uvicorn main:app --reload")