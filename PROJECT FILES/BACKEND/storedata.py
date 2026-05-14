"""
store_data.py  —  MySQL version
Connects to the same 'building' database used by main.py / db.py
"""

import json
import time
import uuid
import mysql.connector


# ── Same connection config as db.py ──────────────────────────────────────────
def get_conn():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="building",
        port=3306
    )


# ── Create tables if they don't exist ────────────────────────────────────────
def init_db():
    conn = get_conn()
    cur  = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id           VARCHAR(36)  PRIMARY KEY,
            created_at   DOUBLE       NOT NULL,
            input_type   VARCHAR(50),
            sqft         INT,
            area_m2      DOUBLE,
            soil         VARCHAR(100),
            risk         VARCHAR(50),
            foundation   VARCHAR(100),
            ndvi         DOUBLE,
            elevation    DOUBLE,
            rainfall     VARCHAR(100),
            raw_step1    LONGTEXT,
            raw_step2    LONGTEXT
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS step2_decisions (
            id               VARCHAR(36)  PRIMARY KEY,
            session_id       VARCHAR(36)  NOT NULL,
            created_at       DOUBLE       NOT NULL,
            building_type    VARCHAR(50),
            sub_option       VARCHAR(50),
            budget           VARCHAR(20),
            floors_allowed   INT,
            basement_ok      TINYINT(1),
            foundation_rec   VARCHAR(200),
            foundation_depth VARCHAR(100),
            soil_score       INT,
            soil_grade       VARCHAR(10),
            raw_output       LONGTEXT,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        )
    """)

    conn.commit()
    cur.close()
    conn.close()


# ── Save Step1 result → returns session_id ────────────────────────────────────
def save_step1(step1_data: dict) -> str:
    init_db()
    session_id = str(uuid.uuid4())
    conn = get_conn()
    cur  = conn.cursor()

    cur.execute("""
        INSERT INTO sessions
            (id, created_at, input_type, sqft, area_m2, soil, risk,
             foundation, ndvi, elevation, rainfall, raw_step1)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        session_id,
        time.time(),
        step1_data.get("type"),
        step1_data.get("sqft"),
        step1_data.get("area_m2"),
        step1_data.get("soil"),
        step1_data.get("risk"),
        step1_data.get("foundation"),
        step1_data.get("ndvi"),
        step1_data.get("elevation"),
        step1_data.get("rainfall"),
        json.dumps(step1_data),
    ))

    conn.commit()
    cur.close()
    conn.close()
    return session_id


# ── Save Step2 result ─────────────────────────────────────────────────────────
def save_step2(session_id: str, step2_data: dict) -> str:
    init_db()
    decision_id = str(uuid.uuid4())
    conn = get_conn()
    cur  = conn.cursor()

    # Update raw_step2 in sessions row
    cur.execute(
        "UPDATE sessions SET raw_step2 = %s WHERE id = %s",
        (json.dumps(step2_data), session_id)
    )

    # Insert detailed step2 decision row
    cur.execute("""
        INSERT INTO step2_decisions
            (id, session_id, created_at, building_type, sub_option, budget,
             floors_allowed, basement_ok, foundation_rec, foundation_depth,
             soil_score, soil_grade, raw_output)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        decision_id,
        session_id,
        time.time(),
        step2_data.get("buildingType"),
        step2_data.get("subOption"),          # ← sub-option stored here
        step2_data.get("budget"),
        step2_data.get("floorsAllowed") or 0,
        1 if step2_data.get("basementOk") else 0,
        step2_data.get("foundationRecommendation"),
        step2_data.get("foundationDepth"),
        step2_data.get("soilScore"),
        step2_data.get("soilGrade"),
        json.dumps(step2_data),
    ))

    conn.commit()
    cur.close()
    conn.close()
    return decision_id


# ── Get session by ID ─────────────────────────────────────────────────────────
def get_session(session_id: str) -> dict | None:
    init_db()
    conn = get_conn()
    cur  = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM sessions WHERE id = %s", (session_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        return None
    row["raw_step1"] = json.loads(row["raw_step1"]) if row["raw_step1"] else {}
    row["raw_step2"] = json.loads(row["raw_step2"]) if row["raw_step2"] else {}
    return row


# ── Get recent sessions (dashboard) ──────────────────────────────────────────
def get_recent_sessions(limit: int = 10) -> list:
    init_db()
    conn = get_conn()
    cur  = conn.cursor(dictionary=True)
    cur.execute(
        "SELECT id, created_at, input_type, sqft, soil, risk FROM sessions ORDER BY created_at DESC LIMIT %s",
        (limit,)
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows