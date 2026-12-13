import os
import sqlite3
from pathlib import Path
from flask import Flask, jsonify, render_template

app = Flask(__name__)

# Set DB_PATH=/var/data/coffees.db when using a persistent deployment disk.
DEFAULT_DB = Path(__file__).resolve().parent / "coffees.db"
DB_PATH = Path(os.environ.get("DB_PATH", str(DEFAULT_DB)))

SEED_COFFEES = [
    (1, "Cappuccino", 0),
    (2, "Latte", 0),
    (3, "Americano", 0),
    (4, "Mocha", 0),
    (5, "Espresso", 0),
    (6, "Cold Brew", 0),
]

def get_connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS items (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL UNIQUE,
                votes INTEGER NOT NULL DEFAULT 0 CHECK (votes >= 0)
            )
        """)
        conn.executemany(
            "INSERT OR IGNORE INTO items (id, name, votes) VALUES (?, ?, ?)",
            SEED_COFFEES
        )

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/items")
def list_items():
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, name, votes FROM items ORDER BY votes DESC, name ASC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

@app.post("/items/<int:item_id>/vote")
def vote(item_id):
    # A single SQL increment is atomic, so simultaneous/repeated clicks are counted.
    with get_connection() as conn:
        cursor = conn.execute(
            "UPDATE items SET votes = votes + 1 WHERE id = ?",
            (item_id,)
        )
        if cursor.rowcount == 0:
            return jsonify({"error": "Coffee item not found"}), 404

        row = conn.execute(
            "SELECT id, name, votes FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

    return jsonify(dict(row))

@app.get("/health")
def health():
    return jsonify({"status": "ok"})

init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
