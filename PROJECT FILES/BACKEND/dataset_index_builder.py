import os
import json

BASE_PATH = "dataset/datasets/Images"
OUTPUT_FILE = "dataset/dataset_index.json"

def build_index():
    dataset = {}

    if not os.path.exists(BASE_PATH):
        print("❌ Images folder not found")
        return {}

    for category in os.listdir(BASE_PATH):
        category_path = os.path.join(BASE_PATH, category)

        if not os.path.isdir(category_path):
            continue

        images = []
        for file in os.listdir(category_path):
            if file.lower().endswith((".jpg", ".jpeg", ".png")):
                images.append(f"/dataset/datasets/Images/{category}/{file}")

        dataset[category.lower()] = {
            "count": len(images),
            "images": images
        }

    return dataset


if __name__ == "__main__":
    data = build_index()

    os.makedirs("dataset", exist_ok=True)

    with open(OUTPUT_FILE, "w") as f:
        json.dump(data, f, indent=4)

    print("✅ dataset_index.json created successfully")