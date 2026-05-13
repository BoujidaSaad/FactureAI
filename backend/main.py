# backend/main.py

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from ocr import extract_text
from nlp import extract_fields, calculate_field_confidences
from ml_model import predict_anomaly

from database import (
    init_db,
    save_facture,
    get_all_factures,
    get_stats,
    delete_facture,
    delete_all_factures
)

import shutil
import uuid
import os

# =========================
# Initialisation FastAPI
# =========================

app = FastAPI(title="FactureAI API")

# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Initialisation DB + dossier uploads
# =========================

init_db()
os.makedirs("data/uploads", exist_ok=True)

# =========================
# Route test
# =========================

@app.get("/")
def root():
    return {"message": "FactureAI API en marche !"}

# =========================
# Analyse facture
# =========================

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):

    # 1. Sauvegarder le fichier
    ext = file.filename.split('.')[-1]
    path = f"data/uploads/{uuid.uuid4()}.{ext}"

    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # 2. OCR
    ocr_result = extract_text(path)

    text = ocr_result["text"]
    confiance = ocr_result["confidence"]

    # 3. NLP
    fields = extract_fields(text)
    conf_fields = calculate_field_confidences(fields)

    # 4. Préparation données ML
    montant_num = 0

    try:
        montant_num = float(
            fields["montant"]
            .replace(",", ".")
            .replace(" ", "")
            .replace("\xa0", "")
        )
    except:
        pass

    nb_mots = len(text.split())
    nb_lignes = text.count('\n') + 1

    has_ice = 0 if fields["ice"] == "Non detecte" else 1
    has_tva = 0 if fields["tva"] == "Non detecte" else 1
    has_date = 0 if fields["date"] == "Non detecte" else 1
    has_num = 0 if fields["numero"] == "Non detecte" else 1

    # 5. Détection anomalie ML
    ml_result = predict_anomaly(
        montant=montant_num,
        nb_mots=nb_mots,
        nb_lignes=nb_lignes,
        confiance_ocr=confiance,
        has_ice=has_ice,
        has_tva=has_tva,
        has_date=has_date,
        has_numero=has_num
    )

    # 6. Sauvegarde DB
    save_facture(
        fields,
        ml_result["statut"],
        ml_result["score"],
        confiance
    )

    # 7. Réponse API
    return {
        "fields": fields,
        "confiances": conf_fields,
        "statut": ml_result["statut"],
        "raison_ml": ml_result["raison"],
        "score_pct": ml_result["score_pct"],
        "ocr_conf": confiance,
        "success": True
    }

# =========================
# Historique
# =========================

@app.get("/history")
def history():
    return get_all_factures()

# =========================
# Statistiques
# =========================

@app.get("/stats")
def stats():
    return get_stats()

# =========================
# Supprimer une facture
# =========================

@app.delete("/factures/{facture_id}")
def supprimer_facture(facture_id: int):

    success = delete_facture(facture_id)

    if success:
        return {
            "message": f"Facture {facture_id} supprimée"
        }

    raise HTTPException(
        status_code=404,
        detail="Facture non trouvée"
    )

# =========================
# Supprimer toutes les factures
# =========================

@app.delete("/factures")
def supprimer_tout():

    count = delete_all_factures()

    return {
        "message": f"{count} factures supprimées"
    }