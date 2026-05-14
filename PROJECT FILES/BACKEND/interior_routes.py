"""
interior_routes.py  —  Smart Color-Matched Interior System
Dataset path: dataset/datasets/Images/  →  hall/ bedroom/ kitchen/ bathroom/
"""
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import FileResponse
import os, random, colorsys
from PIL import Image as PILImage
import numpy as np

router = APIRouter(prefix="/interior")

# Path to your images folder – adjust if needed
BASE = os.path.join(os.path.dirname(__file__), "dataset", "datasets", "Images")
# If above doesn't work, try absolute path:
# BASE = "dataset/datasets/Images"

BHK_ROOMS = {
    "1BHK": [
        {"name": "Living Room",  "folder": "hall"},
        {"name": "Bedroom",      "folder": "bedroom"},
        {"name": "Kitchen",      "folder": "kitchen"},
        {"name": "Bathroom",     "folder": "bathroom"},
    ],
    "2BHK": [
        {"name": "Living Room",    "folder": "hall"},
        {"name": "Master Bedroom", "folder": "bedroom"},
        {"name": "Bedroom 2",      "folder": "bedroom"},
        {"name": "Kitchen",        "folder": "kitchen"},
        {"name": "Bathroom",       "folder": "bathroom"},
    ],
    "3BHK": [
        {"name": "Living Room",    "folder": "hall"},
        {"name": "Master Bedroom", "folder": "bedroom"},
        {"name": "Bedroom 2",      "folder": "bedroom"},
        {"name": "Bedroom 3",      "folder": "bedroom"},
        {"name": "Kitchen",        "folder": "kitchen"},
        {"name": "Bathroom",       "folder": "bathroom"},
    ],
}

BUDGET_COUNT = {
    "economy": 6, "low": 6,
    "standard": 9, "mid": 9,
    "luxury": 12, "high": 12,
}

COLOR_PALETTES = {
    "beige":  {"label":"Beige / Cream",    "hex":"#F5F0E8","hint":"Warm neutral interiors — wood tones & earth colours complement beige walls best",
               "hsv":[(25,15,90),(35,20,85),(20,10,92)]},
    "white":  {"label":"White / Off-White","hex":"#F8F8F5","hint":"White walls pair with nearly any interior — minimalist & Scandinavian styles shine",
               "hsv":[(0,0,95),(200,5,97),(0,0,90)]},
    "grey":   {"label":"Grey / Charcoal",  "hex":"#7A7A7A","hint":"Cool grey pairs with chrome fixtures, cool blues & modern furniture",
               "hsv":[(0,0,50),(210,10,65),(220,12,70)]},
    "brown":  {"label":"Brown / Terracotta","hex":"#8B5E3C","hint":"Brown / earthy walls suit rustic & traditional interiors with wooden furniture",
               "hsv":[(20,45,55),(25,50,60),(15,40,50)]},
    "green":  {"label":"Sage / Olive",     "hex":"#7A9E7E","hint":"Green walls feel fresh — natural wood, linen & plants complete the look",
               "hsv":[(90,25,60),(100,30,55),(110,20,65)]},
    "blue":   {"label":"Blue / Navy",      "hex":"#3A5F8A","hint":"Blue walls work beautifully with gold/brass accents & light wood tones",
               "hsv":[(210,40,55),(220,45,60),(200,35,65)]},
    "yellow": {"label":"Yellow / Mustard", "hex":"#D4A017","hint":"Yellow walls pair with crisp whites, grey & navy accents perfectly",
               "hsv":[(42,60,80),(47,55,85),(50,50,90)]},
}

def detect_color(name: str, features: str = "") -> str:
    text = (name + " " + features).lower()
    kw = {
        "beige":  ["beige","cream","ivory","sand","warm","compact","starter","basic","value","entry"],
        "white":  ["white","pearl","minimal","snow","alabaster","prime","smart"],
        "grey":   ["grey","gray","silver","slate","charcoal","urban"],
        "brown":  ["brown","wood","timber","oak","teak","rustic","earthy","terracotta","heritage","classic"],
        "green":  ["green","sage","olive","forest","garden","nature","sunrise"],
        "blue":   ["blue","navy","ocean","coastal","azure","teal"],
        "yellow": ["yellow","mustard","gold","sunny","amber"],
    }
    for color, words in kw.items():
        if any(w in text for w in words):
            return color
    if any(x in text for x in ["luxury","royal","grand","elite","premium","opulent","imperial","diamond","prestige","sovereign"]):
        return "white"
    return "beige"

def score_image(img_path: str, palette_key: str) -> tuple[int, str]:
    try:
        img = PILImage.open(img_path).convert("RGB").resize((32, 32))
        arr = np.array(img).reshape(-1, 3).astype(float)
        r, g, b = arr[:,0].mean(), arr[:,1].mean(), arr[:,2].mean()
        h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
        hd, sp, vp = h*360, s*100, v*100

        ranges = COLOR_PALETTES.get(palette_key, COLOR_PALETTES["beige"])["hsv"]
        best = 0
        for th, ts, tv in ranges:
            hdiff = min(abs(hd-th), 360-abs(hd-th))
            dist  = hdiff*0.5 + abs(sp-ts)*0.3 + abs(vp-tv)*0.2
            best  = max(best, max(0, 100-int(dist*1.3)))

        pal   = COLOR_PALETTES[palette_key]["label"]
        if best >= 80: reason = f"✅ Excellent — tones complement {pal} walls"
        elif best >= 60: reason = f"👍 Good match — harmonises with {pal} walls"
        elif best >= 40: reason = f"😐 Neutral — works but not ideal for {pal} walls"
        else:            reason = f"⚠️ Low match — contrasts with {pal} walls"
        return best, reason
    except:
        return 65, "Color analysis unavailable"

def get_scored_images(folder: str, count: int, palette_key: str, seed: int, idx: int) -> list:
    path = os.path.join(BASE, folder)
    if not os.path.isdir(path):
        return []
    exts = {".jpg",".jpeg",".png",".webp"}
    files = [f for f in os.listdir(path) if os.path.splitext(f)[1].lower() in exts]
    if not files:
        return []

    rng = random.Random(abs(seed + idx*31))
    rng.shuffle(files)
    pool = files[:min(len(files), count*3)]

    results = []
    for fname in pool:
        sc, reason = score_image(os.path.join(path, fname), palette_key)
        results.append({
            "url":    f"/interior/image?folder={folder}&filename={fname}",
            "score":  sc,
            "reason": reason,
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:count]

# ── Endpoints ─────────────────────────────────────────────────

@router.get("/rooms")
def get_rooms(
    bhk:            str = Query(...),
    budget:         str = Query(...),
    model_name:     str = Query(""),
    model_features: str = Query(""),
    model_color:    str = Query(""),
):
    bhk_key    = bhk.upper().strip()
    budget_key = budget.lower().strip()
    rooms_cfg  = BHK_ROOMS.get(bhk_key)
    if not rooms_cfg:
        raise HTTPException(400, f"Invalid BHK: {bhk}")

    count       = BUDGET_COUNT.get(budget_key, 8)
    palette_key = model_color.lower() if model_color.lower() in COLOR_PALETTES else detect_color(model_name, model_features)
    palette     = COLOR_PALETTES[palette_key]
    seed        = abs(hash(bhk_key + budget_key + palette_key)) % 100000

    rooms_out = []
    for i, room in enumerate(rooms_cfg):
        images = get_scored_images(room["folder"], count, palette_key, seed, i)
        rooms_out.append({
            "name":   room["name"],
            "folder": room["folder"],
            "images": images,
        })

    return {
        "bhk":         bhk_key,
        "budget":      budget_key,
        "color_key":   palette_key,
        "color_label": palette["label"],
        "color_hex":   palette["hex"],
        "match_hint":  palette["hint"],
        "rooms":       rooms_out,
    }

@router.get("/image")
def serve_image(folder: str = Query(...), filename: str = Query(...)):
    filename = os.path.basename(filename)
    folder   = os.path.basename(folder)
    fp       = os.path.join(BASE, folder, filename)
    if not os.path.isfile(fp):
        raise HTTPException(404, f"Not found: {folder}/{filename}")
    return FileResponse(fp)

@router.get("/colors")
def list_colors():
    return {k: {"label":v["label"],"hex":v["hex"],"hint":v["hint"]} for k,v in COLOR_PALETTES.items()}

@router.get("/categories")
def list_categories():
    cats = {}
    for f in ["bathroom","bedroom","hall","kitchen"]:
        p = os.path.join(BASE, f)
        exts = {".jpg",".jpeg",".png",".webp"}
        cats[f] = sum(1 for x in os.listdir(p) if os.path.splitext(x)[1].lower() in exts) if os.path.isdir(p) else 0
    return {"base": BASE, "categories": cats}