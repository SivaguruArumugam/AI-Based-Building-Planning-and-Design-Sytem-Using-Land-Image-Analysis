from fastapi import APIRouter

router = APIRouter()

# =========================
# 2D FLOOR PLAN GENERATOR
# =========================
@router.post("/generate-2d")
def generate_2d(data: dict):

    model = data.get("model", {})
    sqft = model.get("sqft", 1200)

    plan = {
        "rooms": [],
        "layout": "grid",
        "zones": []
    }

    if sqft < 1200:
        plan["rooms"] = [
            {"name": "Bedroom", "size": "10x12"},
            {"name": "Hall", "size": "12x14"},
            {"name": "Kitchen", "size": "8x10"},
            {"name": "Bathroom", "size": "6x8"},
        ]

    elif sqft < 2000:
        plan["rooms"] = [
            {"name": "Master Bedroom", "size": "12x14"},
            {"name": "Bedroom 2", "size": "11x12"},
            {"name": "Hall", "size": "14x16"},
            {"name": "Kitchen", "size": "10x12"},
            {"name": "Dining", "size": "10x10"},
            {"name": "Bathrooms", "count": 2},
        ]

    else:
        plan["rooms"] = [
            {"name": "Master Bedroom", "size": "14x16"},
            {"name": "Bedroom 2", "size": "12x14"},
            {"name": "Bedroom 3", "size": "12x12"},
            {"name": "Hall", "size": "18x20"},
            {"name": "Kitchen", "size": "12x14"},
            {"name": "Dining", "size": "12x12"},
            {"name": "Balcony", "size": "8x10"},
            {"name": "Bathrooms", "count": 3},
        ]

    return {
        "status": "success",
        "floor_plan": plan
    }


# =========================
# 3D VIEW GENERATOR
# =========================
@router.post("/generate-3d")
def generate_3d(data: dict):

    model = data.get("model", {})
    style = model.get("name", "modern")

    return {
        "status": "success",
        "3d_model": {
            "type": "procedural_building",
            "style": style,
            "floors": model.get("floors", 2),
            "sqft": model.get("sqft", 1200),
            "materials": ["glass", "cement", "wood"],
            "lighting": "sunlight_realistic"
        }
    }