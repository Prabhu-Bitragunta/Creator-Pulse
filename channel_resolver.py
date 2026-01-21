from googleapiclient.discovery import build
import os
import mysql.connector

# ---------------- ENV CONFIG ----------------

YOUTUBE_API_KEY = os.environ.get("YOUTUBE_API_KEY")

DB_CONFIG = {
    "user": os.environ.get("DB_USER"),
    "password": os.environ.get("DB_PASSWORD"),
    "host": os.environ.get("DB_HOST"),
    "database": os.environ.get("DB_NAME"),
    "port": int(os.environ.get("DB_PORT", 3306)),
}


# ---------------- HELPERS ----------------

def get_youtube_client():
    """
    Create YouTube API client lazily.
    This prevents crashes when the app starts and env vars are not loaded yet.
    """
    if not YOUTUBE_API_KEY:
        raise RuntimeError("YOUTUBE_API_KEY is not set in environment variables")
    return build(
        "youtube",
        "v3",
        developerKey=YOUTUBE_API_KEY,
        cache_discovery=False
    )


def get_db():
    return mysql.connector.connect(**DB_CONFIG)


# ---------------- MAIN LOGIC ----------------

def resolve_channel_id(query: str):
    if not query:
        return None

    q = query.strip()
    q_lower = q.lower()

    # 1️⃣ Check DB first (cache hit)
    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute(
            "SELECT channel_id FROM channels WHERE LOWER(channel_name)=%s OR channel_id=%s",
            (q_lower, q)
        )
        row = cur.fetchone()

        cur.close()
        conn.close()

        if row:
            print("DB CACHE HIT:", row[0])
            return row[0]
    except Exception as e:
        print("DB ERROR:", e)

    # 2️⃣ Block URLs
    if "youtube.com" in q_lower or "youtu.be" in q_lower:
        return None

    # Create YouTube client only when required
    yt = get_youtube_client()

    # 3️⃣ Direct Channel ID
    if q_lower.startswith("uc") and len(q) >= 20:
        return q

    # 4️⃣ Handle (@channelname)
    if q.startswith("@"):
        try:
            res = yt.channels().list(
                part="id",
                forHandle=q_lower
            ).execute()

            items = res.get("items", [])
            if items:
                return items[0]["id"]
        except Exception as e:
            print("HANDLE RESOLVE ERROR:", e)

    # 5️⃣ Search by channel name
    try:
        res = yt.search().list(
            part="snippet",
            q=q,
            type="channel",
            maxResults=1
        ).execute()

        items = res.get("items", [])
        if items:
            return items[0]["snippet"]["channelId"]

    except Exception as e:
        print("SEARCH RESOLVE ERROR:", e)

    return None
