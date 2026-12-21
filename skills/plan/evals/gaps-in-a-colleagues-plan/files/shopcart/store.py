import pathlib
import sqlite3

from shopcart import pricing

MIGRATIONS_DIR = pathlib.Path(__file__).resolve().parent.parent / "migrations"


def connect(path=":memory:"):
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    migrate(conn)
    return conn


def migrate(conn):
    conn.execute("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)")
    applied = {row[0] for row in conn.execute("SELECT name FROM schema_migrations")}
    for path in sorted(MIGRATIONS_DIR.glob("*.sql")):
        if path.name in applied:
            continue
        conn.executescript(path.read_text())
        conn.execute("INSERT INTO schema_migrations (name) VALUES (?)", (path.name,))
    conn.commit()


def save_order(conn, cart):
    cur = conn.execute(
        "INSERT INTO orders (subtotal_cents, coupon_code, total_cents) VALUES (?, ?, ?)",
        (cart.subtotal_cents(), cart.coupon_code, pricing.total_cents(cart)),
    )
    conn.commit()
    return cur.lastrowid
