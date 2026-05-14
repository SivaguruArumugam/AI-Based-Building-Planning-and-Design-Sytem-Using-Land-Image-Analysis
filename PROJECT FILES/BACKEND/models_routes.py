import os
import json
import random
import pickle
from collections import defaultdict
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import FileResponse, Response
import matplotlib.pyplot as plt
import numpy as np
from io import BytesIO
import base64

router = APIRouter()

# ──────────────────────────────────────────────────────────────────────────────
# 1. Exterior images (your original crawler dataset)
# ──────────────────────────────────────────────────────────────────────────────
BASE_DIR = "dataset/images"

BUDGET_LABEL = {
    "low": "Economy", "economy": "Economy",
    "mid": "Standard", "standard": "Standard",
    "high": "Luxury", "luxury": "Luxury",
}

SQFT_RANGE = {"1BHK": (400, 750), "2BHK": (750, 1200), "3BHK": (1200, 1900)}
FLOORS_MAP = {"1BHK": [1], "2BHK": [1, 2], "3BHK": [2, 3]}
FEATURES_MAP = {
    "1BHK": "Compact layout,Single bedroom,Vastu-compliant,Budget-friendly",
    "2BHK": "2 Bedrooms,Modular kitchen,Living+Dining,Vastu-compliant",
    "3BHK": "3 Bedrooms,Master suite,Balcony,Premium layout",
}


def _load_images(sub_option: str) -> list:
    folder = os.path.join(BASE_DIR, sub_option)
    if not os.path.exists(folder):
        return []
    files = [f for f in os.listdir(folder) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))]
    return sorted(set(files))


def _get_budget_slice(all_files: list, budget: str) -> list:
    total = len(all_files)
    if total == 0:
        return []
    third = max(1, total // 3)
    slices = {
        "low": all_files[0: third],
        "economy": all_files[0: third],
        "mid": all_files[third: min(third * 2, total)],
        "standard": all_files[third: min(third * 2, total)],
        "high": all_files[third * 2:],
        "luxury": all_files[third * 2:],
    }
    return slices.get(budget.lower(), all_files[third: min(third * 2, total)])


def _make_model(idx: int, fname: str, sub_option: str, budget: str) -> dict:
    lo, hi = SQFT_RANGE.get(sub_option, (600, 1200))
    sqft = lo + int((hi - lo) * (idx % 30) / 30)
    fl_opts = FLOORS_MAP.get(sub_option, [1, 2])
    floors = fl_opts[hash(fname) % len(fl_opts)]
    vastu = 70 + (idx % 28)
    label = BUDGET_LABEL.get(budget.lower(), "Standard")
    return {
        "id": f"{sub_option}_{budget}_{idx}_{fname}",
        "name": f"{sub_option} {label} — Layout {idx + 1:04d}",
        "building_type": "house",
        "sub_option": sub_option,
        "budget": budget,
        "sqft": sqft,
        "floors": floors,
        "vastu_score": vastu,
        "image_path": f"dataset/images/{sub_option}/{fname}",
        "features": FEATURES_MAP.get(sub_option, "Vastu-compliant,Modern layout"),
    }


@router.get("/models")
def get_models(
        sub_option: str = Query("1BHK"),
        budget: str = Query("mid"),
        limit: int = Query(60),
        offset: int = Query(0),
):
    bk = budget.lower()
    all_files = _load_images(sub_option)
    budget_files = _get_budget_slice(all_files, bk)
    total = len(budget_files)
    page_files = budget_files[offset:offset + limit]
    models = [_make_model(offset + i, f, sub_option, bk) for i, f in enumerate(page_files)]
    return {"models": models, "total": total}


@router.get("/dataset-image")
def serve_image(path: str = Query(...)):
    # Security: prevent directory traversal
    if not path.startswith("dataset/images/"):
        return Response(
            content="Invalid path",
            status_code=400,
            headers={"Access-Control-Allow-Origin": "*"}
        )
    full_path = os.path.join(os.getcwd(), path)
    if not os.path.exists(full_path):
        return Response(
            content="File not found",
            status_code=404,
            headers={"Access-Control-Allow-Origin": "*"}
        )
    # Return file with explicit CORS header
    return FileResponse(
        full_path,
        headers={"Access-Control-Allow-Origin": "*"}
    )


# ──────────────────────────────────────────────────────────────────────────────
# 2. ResPlan floor plan dataset (2D preview) – Vector to PNG
# ──────────────────────────────────────────────────────────────────────────────
RESPLAN_PATH = "datasets/images/floorplans/ResPlan/ResPlan.pkl"

RESPLAN_DATA = {}
if os.path.exists(RESPLAN_PATH):
    try:
        with open(RESPLAN_PATH, 'rb') as f:
            RESPLAN_DATA = pickle.load(f)
        print(f"✅ Loaded {len(RESPLAN_DATA)} floor plans from ResPlan")
    except Exception as e:
        print(f"⚠️ Error loading ResPlan: {e}")
else:
    print(f"⚠️ ResPlan.pkl not found at {RESPLAN_PATH}")


def render_resplan_floorplan(plan_data):
    fig, ax = plt.subplots(figsize=(8, 6))
    rooms = plan_data.get('rooms', [])
    if not rooms:
        rooms = plan_data.get('room', [])
    for room in rooms:
        poly = room.get('polygon')
        if poly is None:
            poly = room.get('points')
        if poly is None:
            continue
        poly = np.array(poly)
        ax.fill(poly[:, 0], poly[:, 1], alpha=0.5, edgecolor='black', linewidth=1.5)
        cx, cy = np.mean(poly, axis=0)
        room_type = room.get('type', room.get('label', 'room'))
        ax.text(cx, cy, room_type, fontsize=8, ha='center')
    walls = plan_data.get('walls', [])
    for wall in walls:
        if len(wall) >= 2:
            ax.plot([wall[0][0], wall[1][0]], [wall[0][1], wall[1][1]], 'k-', linewidth=2)
    ax.set_aspect('equal')
    ax.axis('off')
    buf = BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', pad_inches=0, dpi=100)
    plt.close(fig)
    buf.seek(0)
    return base64.b64encode(buf.read()).decode('utf-8')


def get_resplan_floorplan(bhk, sqft, model_id):
    if not RESPLAN_DATA:
        return None
    candidates = []
    for pid, plan in RESPLAN_DATA.items():
        plan_bhk = None
        if 'bedrooms' in plan:
            plan_bhk = f"{plan['bedrooms']}BHK"
        elif 'num_bedrooms' in plan:
            plan_bhk = f"{plan['num_bedrooms']}BHK"
        elif 'rooms' in plan:
            bedroom_count = sum(1 for r in plan.get('rooms', []) if r.get('type', '').lower() == 'bedroom')
            if bedroom_count > 0:
                plan_bhk = f"{bedroom_count}BHK"
        if plan_bhk != bhk:
            continue
        plan_sqft = plan.get('area', plan.get('square_feet', 0))
        if plan_sqft == 0:
            total_area = 0
            for room in plan.get('rooms', []):
                poly = room.get('polygon')
                if poly is not None:
                    total_area += abs(np.polygon(np.array(poly)))
            plan_sqft = total_area
        if abs(plan_sqft - sqft) < 150:
            candidates.append((pid, plan))
    if not candidates:
        for pid, plan in RESPLAN_DATA.items():
            plan_bhk = None
            if 'bedrooms' in plan:
                plan_bhk = f"{plan['bedrooms']}BHK"
            if plan_bhk == bhk:
                candidates.append((pid, plan))
    if not candidates:
        return None
    seed = hash(model_id) & 0xFFFFFFFF
    rng = random.Random(seed)
    selected_pid, selected_plan = rng.choice(candidates)
    try:
        img_base64 = render_resplan_floorplan(selected_plan)
        return {"image_base64": img_base64, "plan_id": selected_pid}
    except Exception as e:
        print(f"Error rendering floor plan: {e}")
        return None


@router.get("/resplan-floorplan")
def resplan_floorplan(
        model_id: str = Query(...),
        bhk: str = Query(...),
        sqft: int = Query(...)
):
    result = get_resplan_floorplan(bhk, sqft, model_id)
    if result:
        return {"status": "success", "image_base64": result["image_base64"]}
    else:
        return {"status": "error", "message": "No matching floor plan"}


@router.get("/floorplan-image")
def serve_floorplan_image(path: str = Query(...)):
    allowed_prefix = "datasets/images/floorplans"
    if not path.startswith(allowed_prefix):
        return {"error": f"Invalid path"}
    if not os.path.exists(path):
        return {"error": f"File not found: {path}"}
    return FileResponse(path, media_type="image/png")