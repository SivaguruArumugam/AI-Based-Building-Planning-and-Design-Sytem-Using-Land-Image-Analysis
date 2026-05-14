from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from db import get_db
import bcrypt
import jwt
import datetime

from otp_logic import generate_otp, verify_otp
from otp_store import otp_storage
from pydantic import BaseModel

# ROUTERS
from ai_logic import router as ai_router
from step3_routes import router as step3_router
from models_routes import router as models_router
from interior_routes import router as interior_router

# ===== MODELS =====
class User(BaseModel):
    email: str
    password: str

class EmailOnly(BaseModel):
    email: str

class OTPVerify(BaseModel):
    email: str
    otp: str

class ResetPassword(BaseModel):
    email: str
    password: str

# ===== APP =====
app = FastAPI()

# ✅ STATIC MAIN DATASET (for exterior model images)
app.mount("/dataset", StaticFiles(directory="dataset"), name="dataset")

# ✅ For floor plan images if needed (optional)
app.mount("/rooms", StaticFiles(directory="dataset/datasets/Images"), name="rooms")

# ❌ REMOVED the static mount at "/interior" – it conflicts with API router
# Interior images are now served via /interior/image endpoint from interior_routes.py

# ✅ CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

SECRET = "my_super_secret_key_12345"

# ===== ROUTES =====
app.include_router(ai_router)
app.include_router(step3_router)
app.include_router(models_router)
app.include_router(interior_router)   # This now handles /interior/rooms and /interior/image

# ===== REGISTER =====
@app.post("/register")
def register(data: User):
    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM users WHERE email=%s", (data.email,))
    if cursor.fetchone():
        return {"status": "fail", "message": "Email already exists"}

    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt())

    cursor.execute(
        "INSERT INTO users (email, password) VALUES (%s, %s)",
        (data.email, hashed)
    )

    db.commit()
    cursor.close()
    db.close()

    return {"status": "success"}

# ===== LOGIN =====
@app.post("/login")
def login(data: User):
    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM users WHERE email=%s", (data.email,))
    user = cursor.fetchone()

    cursor.close()
    db.close()

    if not user:
        return {"status": "fail", "message": "User not found"}

    if not bcrypt.checkpw(data.password.encode(), user["password"].encode()):
        return {"status": "fail", "message": "Wrong password"}

    token = jwt.encode({
        "user_id": user["id"],
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    }, SECRET, algorithm="HS256")

    return {"status": "success", "token": token}

# ===== OTP =====
@app.post("/send-otp")
def send_otp(data: EmailOnly):
    otp = generate_otp(data.email)
    print(f"OTP: {otp}")
    return {"status": "success"}

@app.post("/verify-otp")
def verify(data: OTPVerify):
    if verify_otp(data.email, data.otp):
        return {"status": "success"}
    return {"status": "fail"}

# ===== RESET PASSWORD =====
@app.post("/reset-password")
def reset(data: ResetPassword):
    if data.email in otp_storage:
        return {"status": "fail", "message": "Verify OTP first"}

    db = get_db()
    cursor = db.cursor()

    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt())

    cursor.execute(
        "UPDATE users SET password=%s WHERE email=%s",
        (hashed, data.email)
    )

    db.commit()
    cursor.close()
    db.close()

    return {"status": "success"}

# ===== RUN SERVER (ADD THIS AT THE BOTTOM) =====
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)