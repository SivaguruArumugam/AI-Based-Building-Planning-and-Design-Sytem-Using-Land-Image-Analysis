# ── ADD THESE IMPORTS at top of main.py ──────────────────────────────────────
from fastapi.responses import FileResponse
from fastapi import Query
from db import get_db
from fastapi import FastAPI

import os, json
app = FastAPI()

# ── ADD THESE ROUTES to main.py (after app.include_router line) ──────────────

@app.get("/models")
def get_models(
    type:       str = Query("house"),
    sub_option: str = Query(""),
    limit:      int = Query(60),
    offset:     int = Query(0),
):
    """
    Returns house model list from MySQL building.models table.
    Frontend Step4AI calls this to get real images.
    """
    db  = get_db()
    cur = db.cursor(dictionary=True)

    where = "WHERE building_type = %s"
    args  = [type]

    if sub_option:
        where += " AND sub_option = %s"
        args.append(sub_option)

    # Total count
    cur.execute(f"SELECT COUNT(*) as cnt FROM models {where}", args)
    total = cur.fetchone()["cnt"]

    # Paged models
    cur.execute(
        f"SELECT * FROM models {where} ORDER BY id LIMIT %s OFFSET %s",
        args + [limit, offset]
    )
    rows = cur.fetchall()
    cur.close()
    db.close()

    for row in rows:
        if row.get("features") and isinstance(row["features"], str):
            row["features"] = row["features"].split(",")

    return {"total": total, "models": rows}


@app.get("/dataset-image")
def serve_dataset_image(path: str = Query(...)):
    """
    Serves a dataset image file by path.
    Frontend Step4AI uses:  /dataset-image?path=dataset/images/1BHK/000001.jpg
    """
    # Security: only allow paths inside dataset/images/
    clean = os.path.normpath(path)
    if not clean.startswith("dataset" + os.sep + "images"):
        return {"error": "Invalid path"}
    if not os.path.isfile(clean):
        return {"error": "File not found"}

    ext      = os.path.splitext(clean)[1].lower()
    mime_map = {".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png", ".webp":"image/webp"}
    media    = mime_map.get(ext, "image/jpeg")

    return FileResponse(clean, media_type=media)