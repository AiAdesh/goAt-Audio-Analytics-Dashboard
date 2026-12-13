from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]
RAW_DATA_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DATA_DIR = BASE_DIR / "data" / "processed"

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "https://goat-audio-analytics-dashboard.vercel.app",
]

SEGMENT_METADATA = {
    0: {
        "name": "Mature Value Buyers",
        "tag": "Steady High-AOV",
        "description": "Older cohort with strong per-order ticket size and moderate order frequency.",
        "color": "#f59e0b",
    },
    1: {
        "name": "Light / Occasional Buyers",
        "tag": "Retention Focus",
        "description": "Low order frequency and smaller basket sizes; prime target for reactivation.",
        "color": "#64748b",
    },
    2: {
        "name": "High-Frequency Loyalists",
        "tag": "VIP Repeat",
        "description": "Highest order count and unit volume per customer; core repeat revenue drivers.",
        "color": "#06b6d4",
    },
    3: {
        "name": "Young Audiophiles",
        "tag": "Growth Cohort",
        "description": "Youngest demographic combining high average order value with steady repeat purchases.",
        "color": "#a855f7",
    },
}
