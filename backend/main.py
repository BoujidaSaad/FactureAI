# backend/main.py — VERSION FINALE AVEC SIGNATURE
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from ocr      import extract_text
from nlp      import extract_fields, calculate_field_confidences, detect_signature
from ml_model import predict_anomaly
from database import (
    init_db, save_facture, get_all_factures,
    get_stats, delete_facture, delete_all_factures
)
import shutil, uuid, os, time, re

# ══════════════════════════════════════════
app = FastAPI(title="FactureAI API v2")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
os.makedirs("data/uploads", exist_ok=True)
os.makedirs("models",       exist_ok=True)

# ══════════════════════════════════════════
@app.get("/")
def root():
    return {
        "message": "FactureAI API v2 en marche !",
        "routes":  ["/analyze", "/history", "/stats",
                    "/image/{filename}",
                    "/factures/{id} [DELETE]",
                    "/factures [DELETE]"]
    }

# ══════════════════════════════════════════
@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    t0 = time.time()

    # 1. Valider le format
    ALLOWED = ["pdf", "jpg", "jpeg", "png",
               "bmp", "tiff", "webp"]
    ext = file.filename.split('.')[-1].lower()
    if ext not in ALLOWED:
        raise HTTPException(
            status_code=400,
            detail=f"Format non supporte : .{ext}. "
                   f"Acceptes : {ALLOWED}"
        )

    # 2. Sauvegarder
    filename = f"{uuid.uuid4()}.{ext}"
    path     = f"data/uploads/{filename}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    print(f"[{time.time()-t0:.1f}s] Fichier sauvegarde : {filename}")

    # 3. OCR
    print(f"[{time.time()-t0:.1f}s] OCR en cours...")
    ocr_result = extract_text(path)

    if not ocr_result["success"]:
        raise HTTPException(
            status_code=500,
            detail=f"OCR echoue : {ocr_result.get('error', 'inconnue')}"
        )

    text      = ocr_result["text"]
    confiance = ocr_result["confidence"]
    print(f"[{time.time()-t0:.1f}s] OCR OK — "
          f"{len(text)} chars, conf={confiance}%")

    # 4. NLP
    print(f"[{time.time()-t0:.1f}s] NLP...")
    fields      = extract_fields(text)
    conf_fields = calculate_field_confidences(fields)
    print(f"[{time.time()-t0:.1f}s] NLP OK")

    # 5. Préparer features ML
    montant_num = 0
    try:
        m_clean = fields["montant"]
        m_clean = re.sub(r'[\s\xa0\u202f]', '', m_clean)
        m_clean = m_clean.replace(',', '.').replace(
            'MAD', ''
        ).replace('DH', '')
        m_clean = re.sub(r'[^\d\.]', '', m_clean)
        if m_clean:
            montant_num = float(m_clean)
    except Exception as e:
        print(f"  Montant parse erreur : {e}")

    nb_mots   = len(text.split())
    nb_lignes = text.count('\n') + 1
    has_ice   = 0 if fields.get("ice")    == "Non detecte" else 1
    has_tva   = 0 if fields.get("tva")    == "Non detecte" else 1
    has_date  = 0 if fields.get("date")   == "Non detecte" else 1
    has_num   = 0 if fields.get("numero") == "Non detecte" else 1

    # ── SIGNATURE ← NOUVEAU ──
    has_signature = fields.get("has_signature", 0)

    print(f"  Features : mont={montant_num} mots={nb_mots} "
          f"ice={has_ice} tva={has_tva} "
          f"date={has_date} num={has_num} "
          f"signature={has_signature}")

    # 6. ML
    print(f"[{time.time()-t0:.1f}s] ML...")
    ml_result = predict_anomaly(
        montant       = montant_num,
        nb_mots       = nb_mots,
        nb_lignes     = nb_lignes,
        confiance_ocr = confiance,
        has_ice       = has_ice,
        has_tva       = has_tva,
        has_date      = has_date,
        has_numero    = has_num,
        has_signature = has_signature,  # ← NOUVEAU
    )
    print(f"[{time.time()-t0:.1f}s] ML OK — "
          f"{ml_result['statut']} ({ml_result['score_pct']}%)")

    # 7. Sauvegarder
    facture_id = save_facture(
        fields, ml_result["statut"],
        ml_result["score"], confiance,
        filename
    )

    total = round(time.time() - t0, 2)
    print(f"✅ TOTAL : {total}s — ID={facture_id}")

    # ── Préparer les champs pour le frontend ──
    # Supprimer has_signature des champs affichés
    fields_display = {k: v for k, v in fields.items()
                      if k != "has_signature"}

    # Ajouter info signature dans la raison si manquante
    raison = ml_result["raison"]
    if has_signature == 0 and "signature" not in raison.lower():
        raison = "Signature ou cachet manquant | " + raison

    return {
        "id":            facture_id,
        "fields":        fields_display,
        "confiances":    conf_fields,
        "statut":        ml_result["statut"],
        "raison_ml":     raison,
        "score_pct":     ml_result["score_pct"],
        "ocr_conf":      confiance,
        "image_file":    filename,
        "temps_sec":     total,
        "has_signature": has_signature,   # ← info pour le frontend
        "success":       True
    }

# ══════════════════════════════════════════
@app.get("/history")
def history():
    return get_all_factures()

# ══════════════════════════════════════════
@app.get("/stats")
def stats():
    return get_stats()

# ══════════════════════════════════════════
@app.get("/image/{filename}")
def get_image(filename: str):
    filename = os.path.basename(filename)
    path     = f"data/uploads/{filename}"
    if not os.path.exists(path):
        raise HTTPException(
            status_code=404,
            detail="Image non trouvee"
        )
    ext = filename.split('.')[-1].lower()
    types = {
        "pdf":  "application/pdf",
        "jpg":  "image/jpeg",
        "jpeg": "image/jpeg",
        "png":  "image/png",
        "bmp":  "image/bmp",
        "tiff": "image/tiff",
        "webp": "image/webp",
    }
    return FileResponse(
        path,
        media_type=types.get(ext, "application/octet-stream")
    )

# ══════════════════════════════════════════
@app.delete("/factures/{facture_id}")
def supprimer_facture(facture_id: int):
    if not delete_facture(facture_id):
        raise HTTPException(
            status_code=404,
            detail=f"Facture {facture_id} non trouvee"
        )
    return {"message": f"Facture {facture_id} supprimee ✅"}

# ══════════════════════════════════════════
@app.delete("/factures")
def supprimer_tout():
    count = delete_all_factures()
    return {"message": f"{count} factures supprimees ✅"}