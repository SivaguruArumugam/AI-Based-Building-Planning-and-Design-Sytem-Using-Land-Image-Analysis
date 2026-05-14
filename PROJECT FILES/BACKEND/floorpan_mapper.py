import json
import os
import random
from collections import defaultdict

# Load CubiCasa5k metadata
with open("floorplans_metadata.json", "r") as f:
    ALL_FLOORPLANS = json.load(f)


# Group floor plans by BHK and sqft range
def group_by_bhk_and_sqft():
    groups = defaultdict(lambda: defaultdict(list))
    for fp in ALL_FLOORPLANS:
        bhk = fp["bhk"]
        sqft = fp["sqft"]
        # bucket by 50 sqft increments for better matching
        bucket = (sqft // 50) * 50
        groups[bhk][bucket].append(fp["image_path"])
    return groups


FLOORPLAN_GROUPS = group_by_bhk_and_sqft()


def get_floorplans_for_model(model_id: str, bhk: str, sqft: int, floors: int):
    """
    Returns a list of image paths (one per floor) for the given model.
    Consistency: same model_id always returns same list.
    """
    # Use model_id as seed
    seed = hash(model_id) & 0xFFFFFFFF
    rng = random.Random(seed)

    # Find best matching sqft bucket
    bucket = (sqft // 50) * 50
    candidates = FLOORPLAN_GROUPS.get(bhk, {}).get(bucket, [])
    if not candidates:
        # fallback to any bucket in same BHK
        all_buckets = list(FLOORPLAN_GROUPS.get(bhk, {}).values())
        if all_buckets:
            candidates = all_buckets[0]
    if not candidates:
        return []  # no match

    # Ensure enough images for number of floors
    if len(candidates) < floors:
        # allow reuse with different order
        candidates = candidates * ((floors // len(candidates)) + 1)

    # Shuffle deterministically and pick first 'floors' items
    rng.shuffle(candidates)
    return candidates[:floors]