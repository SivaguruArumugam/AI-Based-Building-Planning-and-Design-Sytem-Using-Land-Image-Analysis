# step3_routes.py

from fastapi import APIRouter

router = APIRouter()

@router.post("/step3/save-rules")
def save_rules(data: dict):
    # You can later store in DB
    return {
        "status": "success",
        "message": "Rules saved",
        "data": data
    }