from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Database path (lives next to app.py)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "tickets.db")
print("DB_PATH =>", DB_PATH)

def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Create the correct schema if missing (fresh file = creates table)."""
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
    """)
    conn.commit()
    conn.close()

init_db()

@app.route("/", methods=["GET"])
def root():
    return {"ok": True, "hint": "use /api/tickets"}, 200

@app.route("/debug/schema", methods=["GET"])
def debug_schema():
    conn = get_conn()
    cols = conn.execute("PRAGMA table_info(tickets)").fetchall()
    conn.close()
    return {
        "db_path": DB_PATH,
        "columns": [{"name": c[1], "type": c[2]} for c in cols]
    }, 200


@app.route("/api/tickets", methods=["GET"])
def get_tickets():
    status = request.args.get("status")       # Open / In Progress / Closed
    priority = request.args.get("priority")   # Low / Medium / High
    q = request.args.get("q")                 # keyword (title/description)
    sort_by = request.args.get("sort_by", "created_at")  # created_at|priority|title
    order = request.args.get("order", "desc")            # asc|desc

    sort_columns = {"created_at": "created_at", "priority": "priority", "title": "title"}
    sort_col = sort_columns.get(sort_by, "created_at")
    sort_dir = "ASC" if order.lower() == "asc" else "DESC"

    sql = """
      SELECT id, title, description, priority, status, created_at
      FROM tickets
      WHERE 1=1
    """
    params = []

    if status:
        sql += " AND status = ?"
        params.append(status)
    if priority:
        sql += " AND priority = ?"
        params.append(priority)
    if q:
        sql += " AND (title LIKE ? OR description LIKE ?)"
        like = f"%{q}%"
        params.extend([like, like])

    sql += f" ORDER BY {sort_col} {sort_dir}"

    conn = get_conn()
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows]), 200


@app.route("/api/tickets/<int:ticket_id>", methods=["GET"])
def get_ticket(ticket_id):
    conn = get_conn()
    row = conn.execute("""
        SELECT id, title, description, priority, status, created_at
        FROM tickets
        WHERE id = ?
    """, (ticket_id,)).fetchone()
    conn.close()
    if not row:
        return {"error": "Ticket not found"}, 404
    return dict(row), 200


@app.route("/api/tickets", methods=["POST"])
def create_ticket():
    data = request.get_json(force=True, silent=True) or {}
    title = data.get("title")
    description = data.get("description")
    priority = data.get("priority", "Low")
    if not title or not description:
        return {"error": "Title and description are required"}, 400

    conn = get_conn()
    cur = conn.cursor()
    created_at = datetime.utcnow().isoformat()
    cur.execute("""
        INSERT INTO tickets (title, description, priority, status, created_at)
        VALUES (?, ?, ?, ?, ?)
    """, (title, description, priority, "Open", created_at))
    conn.commit()
    new_id = cur.lastrowid
    row = cur.execute("""
        SELECT id, title, description, priority, status, created_at
        FROM tickets WHERE id = ?
    """, (new_id,)).fetchone()
    conn.close()
    return dict(row), 201

@app.route("/api/tickets/<int:ticket_id>/status", methods=["PUT"])
def update_status(ticket_id):
    data = request.get_json(force=True, silent=True) or {}
    new_status = data.get("status")
    if not new_status:
        return {"error": "Status is required"}, 400

    conn = get_conn()
    cur = conn.cursor()
    cur.execute("UPDATE tickets SET status = ? WHERE id = ?", (new_status, ticket_id))
    if cur.rowcount == 0:
        conn.close()
        return {"error": "Ticket not found"}, 404
    row = cur.execute("""
        SELECT id, title, description, priority, status, created_at
        FROM tickets WHERE id = ?
    """, (ticket_id,)).fetchone()
    conn.commit()
    conn.close()
    return dict(row), 200

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)