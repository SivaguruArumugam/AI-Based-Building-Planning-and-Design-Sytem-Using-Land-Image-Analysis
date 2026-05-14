import random
import time
from otp_store import otp_storage

def generate_otp(email):
    otp = str(random.randint(100000, 999999))  # 6 digit

    otp_storage[email] = {
        "otp": otp,
        "expiry": time.time() + 300  # 5 min
    }

    print(f"OTP for {email}: {otp}")  # 👈 CHECK TERMINAL

    return otp

def verify_otp(email, otp):
    if email not in otp_storage:
        return False

    data = otp_storage[email]

    if time.time() > data["expiry"]:
        del otp_storage[email]
        return False

    if data["otp"] != otp:
        return False

    del otp_storage[email]
    return True