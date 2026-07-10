# backend/ml_model.py — VERSION FINALE AVEC SIGNATURE
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pandas as pd
import numpy as np
import joblib
import os

MODEL_PATH = "model.pkl"
CSV_PATH   = "data/factures_training.csv"

# ── has_signature ajouté ──
FEATURES = [
    "montant", "nb_mots", "nb_lignes",
    "confiance_ocr", "has_ice", "has_tva",
    "has_date", "has_numero",
    "has_signature"
]


def _default_dataset() -> pd.DataFrame:
    """Dataset avec 3 statuts + has_signature"""
    data = {
        "montant": [
            # Normales (15) — montants normaux
            5000, 7000, 4500, 6000, 8000,
            5500, 7500, 6500, 4000, 9000,
            5200, 6800, 7200, 4800, 6200,
            # Suspectes (10) — montants élevés ou champs manquants
            95000, 52000, 48000, 61000, 55000,
            78000, 49000, 67000, 58000, 72000,
            # Rejetees (5) — cas extrêmes
            250000, 300000, 0, 198000, 275000,
        ],
        "nb_mots": [
            180, 200, 160, 190, 220,
            170, 195, 185, 155, 210,
            175, 188, 192, 162, 178,
            20, 45, 38, 30, 25,
            18, 42, 35, 28, 22,
            5, 3, 0, 4, 6,
        ],
        "nb_lignes": [
            30, 35, 28, 32, 38,
            29, 34, 33, 27, 36,
            31, 33, 35, 29, 31,
            8, 12, 10, 9, 11,
            7, 13, 9, 8, 10,
            2, 1, 0, 2, 3,
        ],
        "confiance_ocr": [
            92, 95, 89, 94, 96,
            91, 93, 90, 88, 97,
            92, 94, 95, 90, 93,
            60, 65, 62, 58, 70,
            55, 68, 63, 57, 66,
            20, 15, 0, 18, 25,
        ],
        "has_ice": [
            1, 1, 1, 1, 1,
            1, 1, 1, 0, 1,
            1, 1, 1, 1, 1,
            0, 1, 0, 1, 0,
            0, 1, 0, 1, 0,
            0, 0, 0, 0, 0,
        ],
        "has_tva": [
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            0, 1, 0, 1, 0,
            0, 1, 1, 0, 0,
            0, 0, 0, 0, 0,
        ],
        "has_date": [
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            1, 0, 1, 0, 1,
            1, 0, 1, 0, 1,
            0, 0, 0, 0, 1,
        ],
        "has_numero": [
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            0, 1, 0, 1, 0,
            0, 0, 1, 0, 0,
            0, 0, 0, 0, 0,
        ],
        # ── has_signature ← NOUVEAU ──
        # Normales : toutes signées
        # Suspectes : certaines sans signature
        # Rejetées : aucune signature
        "has_signature": [
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            0, 1, 0, 1, 0,
            0, 1, 0, 0, 0,
            0, 0, 0, 0, 0,
        ],
        "statut": (
            ["Normale"]  * 15 +
            ["Suspecte"] * 10 +
            ["Rejetee"]  * 5
        )
    }
    return pd.DataFrame(data)


def train_model():
    """Entraine le modele Random Forest — 3 classes"""
    if os.path.exists(CSV_PATH):
        df = pd.read_csv(CSV_PATH)
        # Ajouter has_signature si absent dans le CSV
        if "has_signature" not in df.columns:
            df["has_signature"] = 1
            print("has_signature absent dans CSV — valeur 1 par defaut")
        print(f"Dataset : {len(df)} factures")
    else:
        print("CSV absent — dataset de secours utilise")
        df = _default_dataset()

    X = df[FEATURES]
    y = df["statut"]

    model = RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced",
        max_depth=10,
        min_samples_leaf=2
    )
    model.fit(X, y)

    if len(df) > 20:
        X_tr, X_te, y_tr, y_te = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        m2 = RandomForestClassifier(
            n_estimators=200, random_state=42,
            class_weight="balanced"
        )
        m2.fit(X_tr, y_tr)
        preds = m2.predict(X_te)
        print("\n=== Performance ===")
        print(classification_report(
            y_te, preds,
            labels=["Normale", "Suspecte", "Rejetee"],
            target_names=["Normale", "Suspecte", "Rejetee"],
            zero_division=0
        ))

    joblib.dump(model, MODEL_PATH)
    print(f"Modele sauvegarde : {MODEL_PATH} ✅")
    return model


def load_model():
    if os.path.exists(MODEL_PATH):
        if os.path.getsize(MODEL_PATH) > 500:
            try:
                m = joblib.load(MODEL_PATH)
                # Vérifie 3 classes ET has_signature dans features
                if hasattr(m, "classes_") and len(m.classes_) < 3:
                    print("Modele ancien — reentrainement...")
                    os.remove(MODEL_PATH)
                    return train_model()
                if hasattr(m, "n_features_in_") and \
                   m.n_features_in_ != len(FEATURES):
                    print("Features mises a jour — reentrainement...")
                    os.remove(MODEL_PATH)
                    return train_model()
                return m
            except Exception as e:
                print(f"Modele corrompu : {e}")
                os.remove(MODEL_PATH)
    print("Entrainement automatique...")
    return train_model()


def _regles_metier(montant, confiance_ocr, has_ice,
                   has_tva, has_date, has_numero,
                   has_signature) -> dict:
    """
    Regles metier — 3 niveaux : Normale / Suspecte / Rejetee
    """
    raisons = []
    score   = 0

    # ════════════════════════
    # CRITÈRES REJET
    # ════════════════════════
    if montant > 200000:
        raisons.append(
            f"Montant extremement eleve ({montant:,.0f} MAD)"
        )
        score += 70

    if confiance_ocr < 20:
        raisons.append("OCR illisible — document invalide")
        score += 60

    champs_manquants = sum([
        has_ice == 0, has_tva == 0,
        has_date == 0, has_numero == 0
    ])
    if champs_manquants >= 3:
        raisons.append(
            f"{champs_manquants} champs manquants — facture incomplete"
        )
        score += 60

    if score >= 60:
        return {
            "force":  "Rejetee",
            "raison": " | ".join(raisons),
            "score":  min(score / 100, 0.99)
        }

    # ════════════════════════
    # CRITÈRES SUSPECT
    # ════════════════════════
    if montant > 80000:
        raisons.append(f"Montant eleve ({montant:,.0f} MAD)")
        score += 35

    if has_ice == 0:
        raisons.append("ICE manquant")
        score += 25

    # ── SIGNATURE ← NOUVEAU ──
    if has_signature == 0:
        raisons.append("Signature ou cachet manquant")
        score += 20

    if has_tva == 0:
        raisons.append("TVA non detaillee")
        score += 15

    if has_date == 0:
        raisons.append("Date manquante")
        score += 10

    if has_numero == 0:
        raisons.append("Numero manquant")
        score += 10

    if confiance_ocr < 60:
        raisons.append(f"OCR faible ({confiance_ocr}%)")
        score += 10

    if len(raisons) >= 2 or score >= 45:
        return {
            "force":  "Suspecte",
            "raison": " | ".join(raisons),
            "score":  min(score / 100, 0.99)
        }

    return {
        "force":  None,
        "raison": " | ".join(raisons) if raisons else "",
        "score":  score / 100
    }


def predict_anomaly(
    montant:       float,
    nb_mots:       int,
    nb_lignes:     int = 25,
    confiance_ocr: int = 90,
    has_ice:       int = 1,
    has_tva:       int = 1,
    has_date:      int = 1,
    has_numero:    int = 1,
    has_signature: int = 1   # ← NOUVEAU
) -> dict:

    # 1. Règles métier
    rules = _regles_metier(
        montant, confiance_ocr,
        has_ice, has_tva, has_date,
        has_numero, has_signature
    )

    if rules["force"] in ("Rejetee", "Suspecte"):
        return {
            "statut":    rules["force"],
            "score":     rules["score"],
            "score_pct": round(rules["score"] * 100),
            "raison":    rules["raison"]
        }

    # 2. ML
    model = load_model()

    X = pd.DataFrame([{
        "montant":       montant,
        "nb_mots":       nb_mots,
        "nb_lignes":     nb_lignes,
        "confiance_ocr": confiance_ocr,
        "has_ice":       has_ice,
        "has_tva":       has_tva,
        "has_date":      has_date,
        "has_numero":    has_numero,
        "has_signature": has_signature,
    }])

    prediction  = model.predict(X)[0]
    probabilite = model.predict_proba(X)[0]
    classes     = model.classes_
    pred_idx    = list(classes).index(prediction)
    score_val   = float(probabilite[pred_idx])

    if prediction == "Rejetee":
        raison = "Facture non conforme — rejetee par ML"
        if rules["raison"]:
            raison = rules["raison"] + " | " + raison

    elif prediction == "Suspecte":
        if has_signature == 0:
            raison = "Signature manquante"
        elif score_val > 0.80:
            raison = "Profil inhabituel detecte par ML"
        elif has_ice == 0:
            raison = "ICE manquant"
        elif montant > 50000:
            raison = "Montant eleve — verification recommandee"
        else:
            raison = "Anomalie ML detectee"
        if rules["raison"]:
            raison = rules["raison"] + " | " + raison

    else:
        raison = "Tous les criteres sont valides"
        if has_signature == 1:
            raison += " — Signature presente"
        if rules["raison"]:
            raison += f" (attention : {rules['raison']})"

    return {
        "statut":    prediction,
        "score":     round(score_val, 4),
        "score_pct": round(score_val * 100),
        "raison":    raison
    }


if __name__ == "__main__":
    train_model()