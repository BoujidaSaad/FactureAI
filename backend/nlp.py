# backend/nlp.py — version améliorée
import re

def extract_fields(text: str) -> dict:
    text_clean = ' '.join(text.split())  # nettoyer espaces

    # --- Montant TTC ---
    montant = None
    patterns_montant = [
        r'(?:total\s*ttc|montant\s*ttc|net\s*[àa]\s*payer|total\s*general)'
        r'\s*[:\-]?\s*([\d\s\xa0]+[.,]\d{2})',
        r'(?:ttc|total)\s*[:\-]?\s*([\d\s\xa0]+[.,]\d{2})',
        r'([\d]{2,}[\s\xa0][\d]{3}[.,]\d{2})',
        r'([\d]+[.,]\d{2})\s*(?:MAD|DH|dh|mad)',
    ]
    for p in patterns_montant:
        m = re.search(p, text_clean, re.IGNORECASE)
        if m:
            montant = m.group(1).strip()
            break

    # --- Date ---
    date = None
    patterns_date = [
        r'\b(\d{2}[\/\-\.]\d{2}[\/\-\.]\d{4})\b',
        r'\b(\d{4}[\/\-\.]\d{2}[\/\-\.]\d{2})\b',
        r'\b(\d{1,2}\s+(?:janvier|février|mars|avril|mai|juin|'
        r'juillet|août|septembre|octobre|novembre|décembre)'
        r'\s+\d{4})\b',
    ]
    for p in patterns_date:
        m = re.search(p, text_clean, re.IGNORECASE)
        if m:
            date = m.group(1)
            break

    # --- Numéro de facture ---
    numero = None
    patterns_num = [
        r'(?:N°|No\.?|Num[eé]ro|Ref\.?|FAC|INV|FACT|Facture\s*N)'
        r'[\s\-\:\.]*([A-Z0-9][A-Z0-9\-\/]{2,20})',
        r'(?:فاتورة|رقم)\s*[:\-]?\s*([A-Z0-9\-\/]+)',
    ]
    for p in patterns_num:
        m = re.search(p, text_clean, re.IGNORECASE)
        if m:
            numero = m.group(1).strip()
            break

    # --- Fournisseur ---
    fournisseur = None
    patterns_fourn = [
        r'((?:SARL|SA\b|SAS|EURL|GIE|SNC)\s+[A-ZÀ-Ÿa-z\s&\-]{3,40})',
        r'(?:Raison\s+sociale|Emetteur|Vendeur|Fournisseur)\s*'
        r'[:\-]?\s*([A-ZÀ-Ÿa-z][A-ZÀ-Ÿa-z\s&\-]{2,40})',
        r'^([A-Z][A-Z\s&]{5,35})(?:\n|\r)',
    ]
    for p in patterns_fourn:
        m = re.search(p, text_clean, re.IGNORECASE | re.MULTILINE)
        if m:
            fournisseur = m.group(1).strip()[:50]
            break
    # Fallback — premier mot majuscule long
    if not fournisseur:
        m = re.search(r'\b([A-Z][A-Z\s]{4,30})\b', text_clean)
        if m:
            fournisseur = m.group(1).strip()

    # --- ICE ---
    ice = None
    m = re.search(r'ICE\s*[:\-]?\s*(\d{15})', text_clean, re.IGNORECASE)
    if m:
        ice = m.group(1)

    # --- TVA ---
    tva = None
    patterns_tva = [
        r'(?:TVA|taxe\s*sur)\s*[\(\d%\s]*[:\-]?\s*([\d\s]+[.,]\d{2})',
        r'(?:TVA)\s*20\s*%?\s*[:\-]?\s*([\d\s]+[.,]\d{2})',
    ]
    for p in patterns_tva:
        m = re.search(p, text_clean, re.IGNORECASE)
        if m:
            tva = m.group(1).strip()
            break

    return {
        "fournisseur": fournisseur or "Non detecte",
        "numero":      numero      or "Non detecte",
        "date":        date        or "Non detecte",
        "montant":     montant     or "Non detecte",
        "tva":         tva         or "Non detecte",
        "ice":         ice         or "Non detecte",
    }

def calculate_field_confidences(fields: dict) -> dict:
    scores = {
        "fournisseur": 0, "numero": 0,
        "date": 0, "montant": 0,
        "tva": 0, "ice": 0
    }
    for key, value in fields.items():
        if value != "Non detecte" and len(str(value)) > 2:
            if key == "montant" and re.search(r'\d', value):
                scores[key] = 95
            elif key == "date" and re.search(r'\d{2}', value):
                scores[key] = 97
            elif key == "ice" and len(value) == 15:
                scores[key] = 99
            elif key == "numero":
                scores[key] = 90
            else:
                scores[key] = 85
    return scores