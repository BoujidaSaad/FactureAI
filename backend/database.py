# backend/database.py — VERSION FINALE AVEC SIGNATURE
import sqlite3
from datetime import datetime

DB_PATH = "data/factures.db"


def init_db():
    """Crée ou met à jour la base de données"""
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS factures (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            fournisseur   TEXT,
            numero        TEXT,
            date          TEXT,
            montant       TEXT,
            tva           TEXT,
            ice           TEXT,
            statut        TEXT,
            score_ml      REAL,
            confiance     INTEGER,
            image_file    TEXT,
            has_signature INTEGER DEFAULT 0,
            created_at    TEXT
        )
    """)

    # ── Migrations ──
    try:
        conn.execute(
            "ALTER TABLE factures ADD COLUMN image_file TEXT"
        )
        print("DB migrée : colonne image_file ajoutée")
    except:
        pass

    # ── NOUVELLE migration : has_signature ──
    try:
        conn.execute(
            "ALTER TABLE factures ADD COLUMN has_signature INTEGER DEFAULT 0"
        )
        print("DB migrée : colonne has_signature ajoutée ✅")
    except:
        pass  # Colonne déjà présente

    conn.commit()
    conn.close()


def save_facture(fields: dict, statut: str,
                 score: float, confiance: int,
                 image_file: str = "") -> int:
    """Sauvegarde une facture — retourne l'ID"""
    conn   = sqlite3.connect(DB_PATH)
    cursor = conn.execute("""
        INSERT INTO factures
        (fournisseur, numero, date, montant,
         tva, ice, statut, score_ml,
         confiance, image_file, has_signature, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    """, [
        fields.get("fournisseur"),
        fields.get("numero"),
        fields.get("date"),
        fields.get("montant"),
        fields.get("tva"),
        fields.get("ice"),
        statut,
        score,
        confiance,
        image_file,
        int(fields.get("has_signature", 0)),  # ← NOUVEAU
        datetime.now().isoformat()
    ])
    facture_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return facture_id


def get_all_factures():
    """Retourne toutes les factures triées par date"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        "SELECT * FROM factures ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_stats():
    """Retourne les statistiques globales"""
    conn  = sqlite3.connect(DB_PATH)
    total = conn.execute(
        "SELECT COUNT(*) FROM factures"
    ).fetchone()[0]
    norm  = conn.execute(
        "SELECT COUNT(*) FROM factures WHERE statut='Normale'"
    ).fetchone()[0]
    susp  = conn.execute(
        "SELECT COUNT(*) FROM factures WHERE statut='Suspecte'"
    ).fetchone()[0]
    rej   = conn.execute(
        "SELECT COUNT(*) FROM factures WHERE statut='Rejetee'"
    ).fetchone()[0]

    # ── NOUVEAU : Stats signature ──
    avec_sig = conn.execute(
        "SELECT COUNT(*) FROM factures WHERE has_signature=1"
    ).fetchone()[0]
    sans_sig = total - avec_sig

    conn.close()
    return {
        "total":           total,
        "normales":        norm,
        "suspectes":       susp,
        "rejetees":        rej if rej > 0 else max(0, total - norm - susp),
        "avec_signature":  avec_sig,
        "sans_signature":  sans_sig,
    }


def delete_facture(facture_id: int) -> bool:
    """Supprime une facture par ID"""
    conn    = sqlite3.connect(DB_PATH)
    cursor  = conn.execute(
        "DELETE FROM factures WHERE id=?", [facture_id]
    )
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted


def delete_all_factures() -> int:
    """Supprime toutes les factures"""
    conn   = sqlite3.connect(DB_PATH)
    cursor = conn.execute("DELETE FROM factures")
    conn.commit()
    count  = cursor.rowcount
    conn.close()
    return count