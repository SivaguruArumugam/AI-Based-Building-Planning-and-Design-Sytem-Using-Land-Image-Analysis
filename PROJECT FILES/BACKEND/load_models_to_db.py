"""
load_models_to_db.py
Reads downloaded images from dataset/images/ and inserts into MySQL building.models table.

    python load_models_to_db.py
"""
import os
import mysql.connector

DB = mysql.connector.connect(
    host="localhost", user="root", password="", database="building", port=3306
)
cur = DB.cursor()

# Create table if not exists
cur.execute("""
    CREATE TABLE IF NOT EXISTS models (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        name          VARCHAR(255),
        building_type VARCHAR(50),
        sub_option    VARCHAR(50),
        sqft          INT,
        floors        INT,
        vastu_score   INT DEFAULT 80,
        image_path    TEXT,
        features      TEXT,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
""")
DB.commit()

# Clear old entries (fresh load)
cur.execute("DELETE FROM models")
DB.commit()

SQFT_RANGE = {"1BHK": (400, 700), "2BHK": (700, 1100), "3BHK": (1100, 1800)}

total = 0
for sub in ["1BHK", "2BHK", "3BHK"]:
    folder = f"dataset/images/{sub}"
    if not os.path.exists(folder):
        print(f"⚠️  Folder not found: {folder} — run crawl_dataset.py first")
        continue

    files = [f for f in os.listdir(folder) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))]
    lo, hi = SQFT_RANGE[sub]

    for i, fname in enumerate(files):
        path       = os.path.join(folder, fname).replace("\\", "/")
        sqft       = lo + int((hi - lo) * (i % 20) / 20)
        floors     = 1 if sub == "1BHK" else (1 + i % 2)
        vastu_score= 70 + (i % 30)
        features   = f"Vastu-compliant,{sub} layout,RCC structure"
        name       = f"{sub} House — Layout {i + 1:03d}"

        cur.execute("""
            INSERT INTO models (name, building_type, sub_option, sqft, floors, vastu_score, image_path, features)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (name, "house", sub, sqft, floors, vastu_score, path, features))
        total += 1

    print(f"✅ Loaded {len(files)} images for {sub}")

DB.commit()
cur.close()
DB.close()
print(f"\n✅ Total {total} models inserted into building.models")