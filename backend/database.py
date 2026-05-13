# backend/database.py
import sqlite3
from datetime import datetime

DB_PATH = "data/factures.db"

def init_db():
    """Cree la base de donnees si elle n'existe pas"""
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS factures (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            fournisseur TEXT,
            numero      TEXT,
            date        TEXT,
            montant     TEXT,
            tva         TEXT,
            ice         TEXT,
            statut      TEXT,
            score_ml    REAL,
            confiance   INTEGER,
            created_at  TEXT
        )
    """)
    conn.commit()
    conn.close()

def save_facture(fields: dict, statut: str,
                 score: float, confiance: int):
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        INSERT INTO factures
        (fournisseur, numero, date, montant,
         tva, ice, statut, score_ml,
         confiance, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?)
    """, [
        fields.get("fournisseur"),
        fields.get("numero"),
        fields.get("date"),
        fields.get("montant"),
        fields.get("tva"),
        fields.get("ice"),
        statut, score, confiance,
        datetime.now().isoformat()
    ])
    conn.commit()
    conn.close()

def get_all_factures():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        "SELECT * FROM factures ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_stats():
    conn = sqlite3.connect(DB_PATH)
    stats = {
        "total":    conn.execute(
            "SELECT COUNT(*) FROM factures"
        ).fetchone()[0],
        "normales": conn.execute(
            "SELECT COUNT(*) FROM factures "
            "WHERE statut='Normale'"
        ).fetchone()[0],
        "suspectes": conn.execute(
            "SELECT COUNT(*) FROM factures "
            "WHERE statut='Suspecte'"
        ).fetchone()[0],
    }
    conn.close()
    return stats

def delete_facture(facture_id: int) -> bool:
    """Supprimer une facture par son ID"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.execute(
        "DELETE FROM factures WHERE id = ?",
        [facture_id]
    )
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted

def delete_all_factures() -> int:
    """Supprimer toutes les factures"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.execute("DELETE FROM factures")
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count