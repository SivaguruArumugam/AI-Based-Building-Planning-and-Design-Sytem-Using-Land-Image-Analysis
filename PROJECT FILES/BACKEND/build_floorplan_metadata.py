import os
import json
import random

BASE_DIR = "datasets/imagess/floorplans"

def find_all_images(root_dir):
    """Recursively find all image files (png, jpg, jpeg)"""
    images = []
    for dirpath, _, filenames in os.walk(root_dir):
        for f in filenames:
            if f.lower().endswith(('.png', '.jpg', '.jpeg')):
                # store relative path from current working directory
                full_path = os.path.join(dirpath, f)
                rel_path = os.path.relpath(full_path, start=".").replace("\\", "/")
                images.append(rel_path)
    return images

def assign_bhk_sqft(idx):
    r = idx % 100
    if r < 40:
        bhk = "1BHK"
        sqft = random.choice([400, 450, 500, 550, 600, 650, 700])
    elif r < 80:
        bhk = "2BHK"
        sqft = random.choice([750, 800, 850, 900, 950, 1000, 1050, 1100])
    else:
        bhk = "3BHK"
        sqft = random.choice([1100, 1200, 1300, 1400, 1500, 1600])
    return bhk, sqft

def main():
    if not os.path.exists(BASE_DIR):
        print(f"❌ Folder not found: {BASE_DIR}")
        print(f"   Full path: {os.path.abspath(BASE_DIR)}")
        return

    image_paths = find_all_images(BASE_DIR)
    print(f"🔍 Found {len(image_paths)} images in {BASE_DIR}")

    if not image_paths:
        print("No images found. Check inside those folders:")
        for item in os.listdir(BASE_DIR):
            print(f"  - {item}")
        return

    metadata = []
    for idx, img_path in enumerate(image_paths):
        bhk, sqft = assign_bhk_sqft(idx)
        metadata.append({
            "id": os.path.basename(img_path).split('.')[0],
            "image_path": img_path,
            "bhk": bhk,
            "sqft": sqft,
            "floors": 1,
            "vastu_score": random.randint(65, 95)
        })

    with open("floorplans_metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"✅ Metadata saved: {len(metadata)} floor plans")
    print("Sample entry:")
    print(metadata[0] if metadata else "None")

if __name__ == "__main__":
    main()