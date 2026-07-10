import re

_PARASITES = ['FACTURE','INVOICE','BILL','RECEIPT','DATE','TOTAL','PAGE',
    'CLIENT','ADRESSE','ADDRESS','TEL','EMAIL','ICE','RC','IF',
    'DESCRIPTION','QTE','PRIX','MONTANT','AMOUNT','QUANTITY','SOUS',
    'PAIEMENT','PAYMENT','VIREMENT','BANCAIRE','MERCI','THANK',
    'ECHEANCE','DUE','LIVRAISON','DELIVERY','COMMANDE','ORDER',
    'DEVIS','QUOTE','NUMERO','NUMBER','REF','ATTENTION','ATTN',
    'DESIGNATION','DESIG','MODE','REGLEMENT']

_DEVISES = r'(?:MAD|DH|dh|mad|EUR|eur|USD|usd|GBP|gbp|CHF|chf|CAD|cad|AED|aed|SAR|sar|TND|tnd|DZD|dzd|EGP|egp|XOF|xof|CFA|cfa|FCFA|fcfa)'
_DEV_SYM = r'(?:' + _DEVISES + r'|[€\$£])'
_NUM     = r'((?:\d{1,3}(?:[\s\xa0\u202f,]\d{3})+|\d{4,}|\d{1,3})[,\.]\d{2})'

TAUX = {
    'EUR':10.8,'$':9.8,'USD':9.8,'GBP':12.5,'CHF':11.0,'CAD':7.2,
    'AED':2.7,'SAR':2.6,'TND':3.2,'DZD':0.073,'EGP':0.20,
    'XOF':0.016,'CFA':0.016,'FCFA':0.016,'MAD':1.0,'DH':1.0,
}

def _nettoyer(val):
    for mot in _PARASITES:
        val = re.sub(r'\b'+mot+r'\b', '', val, flags=re.IGNORECASE)
    return re.sub(r'\s+', ' ', val).strip(' -:,.')

def _to_float(val):
    """Supporte formats : américain 45,000.00 / européen 45.000,00 / simple 45000,00"""
    try:
        c = re.sub(r'[\s\xa0\u202f]', '', val)

        # ── Format américain : 45,000.00 ou 78,360.00 ──
        if re.search(r'^\d{1,3}(?:,\d{3})+\.\d{2}$', c):
            c = c.replace(',', '')   # 45000.00

        # ── Format européen : 45.000,00 ──
        elif re.search(r'\d\.\d{3}', c):
            c = c.replace('.', '').replace(',', '.')

        # ── Format simple : 45000,00 ou 45000.00 ──
        else:
            c = c.replace(',', '.')

        c = re.sub(r'[^\d\.]', '', c)
        f = float(c)
        return f if f > 0 else None
    except:
        return None

def _convert(val, dev):
    n = _to_float(val)
    if n is None: return val
    d = dev.strip().upper().replace('€','EUR').replace('$','USD').replace('£','GBP')
    t = TAUX.get(d, 1.0)
    mad = n * t
    s = f"{mad:,.2f}".replace(',','X').replace('.',',').replace('X','.')
    parts = s.split(',')
    int_part = parts[0].replace('.', '\u202f')
    return f"{int_part},{parts[1]} DH"

def detect_signature(text: str) -> int:
    """
    Détecte vraie signature/cachet visuel.
    
    UNIQUEMENT les mots-clés de VRAI cachet/signature comptent :
    - cachet, tampon, sceau, stamp
    - certifié conforme, bon pour accord
    - SARL/SA + ICE ensemble (signature de cachet rond)
    - signature: M. Nom (avec vrai nom après)
    
    "Directeur Général" + "Fait à..." dans le pied de page
    ne comptent PAS comme signature visuelle.
    """
    text_lower = text.lower()

    # ── INDICATEURS FORTS — vraie signature/cachet visuel ──
    indicateurs_forts = [
        r'\bcachet\b', r'\btampon\b', r'\bsceau\b',
        r'\bstamp\b', r'\bseal\b',
        r'certifi[ée]\s+conforme',
        r'bon\s+pour\s+accord',
        r'lu\s+et\s+approuv[ée]',
        r'paraph[ée]',
        r'sign[ée]\s+(?:par|le)',
        # "signature: M. NOM" avec nom complet (3+ caractères)
        r'signature\s*:\s*(?:m\.?|mme\.?|mlle\.?|dr\.?)\s*[a-zà-ÿ]{2,}',
    ]
    for mot in indicateurs_forts:
        if re.search(mot, text_lower):
            return 1

    # ── Cas SPÉCIAL : "SARL XXX" + "ICE :" proches = cachet rond ──
    # Exemple : "SARL ATLAS COMMERCE\nCERTIFIÉ CONFORME\nICE : 00234..."
    sarl_ice = re.search(
        r'(?:sarl|sa\b|sas|eurl)\s+[a-zà-ÿ\s]{3,40}.{0,50}ice\s*:',
        text_lower, re.DOTALL)
    if sarl_ice:
        return 1

    return 0

def extract_fields(text):
    tc = ' '.join(text.split())
    # Pré-nettoyage : corriger les espaces parasites dans les dates "0 1/03/2026" → "01/03/2026"
    tc = re.sub(r'(\d)\s+(\d)([\-\/\.])', r'\1\2\3', tc)
    tc = re.sub(r'([\-\/\.])(\d)\s+(\d)', r'\1\2\3', tc)
    t  = text

    # Devise principale — utiliser word boundary pour éviter "EUR" dans "Directeur"
    dm = re.search(r'\b' + _DEVISES + r'\b|[€\$£]', tc)
    dev_main = dm.group(0) if dm else 'DH'
    # Si on a détecté DH/MAD en premier, c'est forcément DH (priorité Maroc)
    if re.search(r'\b(?:DH|MAD|dh|mad)\b', tc):
        dev_main = 'DH'

    # ── FOURNISSEUR ──
    fournisseur = None
    patterns_f = [
        # Nom avant FACTURE — priorité 1 (en-tête Canva normal)
        r'([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s&\-\.]{3,40}?)\s+FACTURE\b',
        # Nom APRÈS FACTURE — priorité 1bis (Canva inversé : OCR lit la boîte FACTURE avant le nom)
        # Exemple : "FACTURE BRAHIM BOUJIDA Adresse..." → extrait juste "BRAHIM BOUJIDA"
        # Strict : mots de 3+ majuscules, exclut FAC/INV/CMD/etc.
        r'\bFACTURE\s+((?!FAC|INV|CMD|REF|BL|BC|FACT|TVA|HT|TTC|ICE|RC|IF|N\b)[A-ZÀ-Ÿ]{3,}(?:\s+(?!FAC|INV|CMD|REF|BL|BC|FACT|TVA|HT|TTC|ICE|RC|IF|N\b|Adresse|adresse)[A-ZÀ-Ÿ]{3,}){0,3})\b',
        # Forme juridique
        r'\b((?:SARL|SA\b|SAS|EURL|GIE|SNC|LLC|LTD|INC|CORP)\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s&\-\.]{2,45})',
        # Émetteur sans pipe — évite pied de page "comarke | ICE"
        r'(?:emetteur|fournisseur|vendeur|from)\s*[:\-]?\s*([^\n\r,|]{3,55})',
        r'(?:raison\s+sociale|societe|entreprise)\s*[:\-]\s*([^\n\r,|]{3,55})',
        r'^\s*([A-Z][a-zA-ZÀ-ÿ]{2,20})\s*$',
        r'^\s*([A-ZÀ-Ÿ][A-Za-zÀ-ÿ\s&\-\.]{4,55}?)\s*(?:\n|\r|$)',
    ]
    for p in patterns_f:
        m = re.search(p, t, re.IGNORECASE|re.MULTILINE)
        if m:
            val = _nettoyer(m.group(1))
            # Supprimer domaine email au début (ex: atlascommerce.ma SAABOU)
            val = re.sub(r'^\S+\.\w{2,3}\s+', '', val).strip()
            # Supprimer tout après pipe
            val = re.sub(r'\s*\|.*$', '', val).strip()
            # Supprimer les doublons consécutifs ("COFFE SHOOP COFFE SHOP" → "COFFE SHOOP")
            words = val.split()
            seen = set()
            cleaned_words = []
            for w in words:
                wl = w.lower().strip('.,;:')
                if wl not in seen:
                    seen.add(wl)
                    cleaned_words.append(w)
            val = ' '.join(cleaned_words)
            if (len(val) > 2
                and val.upper() not in _PARASITES
                and 'ICE' not in val.upper()
                and 'contact' not in val.lower()
                and '@' not in val):
                fournisseur = val[:60]
                break

    # ── NUMERO ──
    numero = None
    patterns_n = [
        r'(?:facture|invoice|factura)\s+(?:n[o°]?|#)\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/\.]{0,25})',
        r'n[o°]\.?\s*(?:facture|invoice)?\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/\.]{0,25})',
        r'\b((?:FAC|INV|FACT|FC|BL|BC|REF|CMD|BILL|DS|MP|MPM|TC)[\-\/]?[\w\-\/\.]{2,22})\b',
        r'(?:numero|number|ref(?:erence)?|no\.?)\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/\.]{0,25})',
        # ← Format "N : 12345678" (Canva)
        r'\bN\s*[:\-]\s*([A-Z0-9][A-Z0-9\-\/\.]{0,25})',
    ]
    for p in patterns_n:
        m = re.search(p, tc, re.IGNORECASE)
        if m:
            val = m.group(1).strip()
            # Éviter "FACTURE" seul comme numéro
            if len(val) > 0 and val.upper() != "FACTURE":
                numero = val
                break

    # ── DATE ──
    date = None
    patterns_d = [
        r'(?:date|datum|fecha|التاريخ)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{2}[\/\-\.]\d{4})',
        r'(?:date)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{2}[\/\-\.]\d{2})\b',
        r'\b(\d{2}[\/\-\.]\d{2}[\/\-\.]\d{4})\b',
        r'\b(\d{2}[\/\-\.]\d{2}[\/\-\.]\d{2})\b',
        r'\b(\d{4}[\/\-\.]\d{2}[\/\-\.]\d{2})\b',
        r'\b(\d{1,2}\s+(?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)\s+\d{2,4})\b',
    ]
    for p in patterns_d:
        m = re.search(p, tc, re.IGNORECASE)
        if m: date = m.group(1); break

    # ── MONTANT ──
    # Pattern étendu pour format américain avec virgule groupement
    _NUM_EXT = r'((?:\d{1,3}(?:[\s\xa0\u202f,]\d{3})+|\d{4,}|\d{1,3})[,\.]\d{2})'
    montant = None
    patterns_m = [
        (r'TOTAL\s+TTC\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'[Tt]otal\s+[Tt][Tt][Cc]\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'[Nn]et\s+.{0,5}[Pp]ayer\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'TOTAL\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'[Tt]otal\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'(?:amount\s+due|total\s+amount|grand\s+total)\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?', 1, 2),
        (r'('+_DEV_SYM+r')\s*'+_NUM_EXT, 2, 1),
        (_NUM_EXT+r'\s*('+_DEV_SYM+r')', 1, 2),
    ]
    for item in patterns_m:
        p, g1, g2 = item
        m = re.search(p, tc, re.IGNORECASE)
        if m:
            try:
                val = m.group(g1).strip()
                num = _to_float(val)
                if num and num > 0:
                    dev = dev_main
                    try:
                        d2 = m.group(g2)
                        if d2: dev = d2.strip()
                    except: pass
                    montant = _convert(val, dev)
                    break
            except: continue

    # ── TVA ──
    # Fix Canva : "TVA (20%) 65,300.00 DH 13,060.00 DH"
    # → prendre le plus petit des deux nombres (le vrai montant TVA)
    tva = None
    for p in [
        r'TVA\s*\(?\d+\s*%\)?\s*[:\-]?\s*'+_NUM_EXT+r'\s*(?:'+_DEV_SYM+r')?\s*('+_NUM_EXT+r')?',
        r'T\.?V\.?A\.?\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?',
        r'(?:tax(?:e)?|VAT|GST)\s*(?:\(?\d+\s*%\)?)?\s*[:\-]?\s*'+_NUM_EXT+r'\s*('+_DEV_SYM+r')?',
        # ── TVA seule suivie d'un montant (Canva simple) ──
        # Exemple : "TVA   200.00 DH" ou "TVA 200,00 DH"
        r'\bTVA\b\s+('+_NUM_EXT+r')\s*'+_DEV_SYM,
    ]:
        m = re.search(p, tc, re.IGNORECASE)
        if m:
            try:
                val1 = m.group(1).strip()
                num1 = _to_float(val1)
                # Chercher deuxième nombre (cas Canva : sous-total répété)
                try:
                    val2 = m.group(2)
                    num2 = _to_float(val2) if val2 else None
                except:
                    num2 = None
                # Prendre le plus petit (= vrai montant TVA)
                if num1 and num2 and num2 < num1:
                    tva = _convert(val2, dev_main)
                elif num1 and num1 > 0:
                    tva = _convert(val1, dev_main)
                if tva:
                    break
            except: continue

    # ── Fallback TVA : calcul Sous-total → TVA → Total ──
    # Si le texte contient "Sous-total HT X" et "TOTAL TTC Y", alors TVA = Y - X
    if not tva:
        m_st = re.search(r'sous[\-\s]?total\s*(?:HT)?\s*[:\-]?\s*('+_NUM_EXT+r')\s*'+_DEV_SYM, tc, re.IGNORECASE)
        m_tt = re.search(r'total\s*TTC\s*[:\-]?\s*('+_NUM_EXT+r')\s*'+_DEV_SYM, tc, re.IGNORECASE)
        if m_st and m_tt:
            try:
                st = _to_float(m_st.group(1))
                tt = _to_float(m_tt.group(1))
                diff = tt - st
                if diff > 0 and diff < tt:
                    # Format DH : "200,00 DH"
                    formatted = f"{diff:,.2f}".replace(",", " ").replace(".", ",")
                    tva = f"{formatted} {dev_main}"
            except:
                pass

    # ── Fallback TVA Canva : "Sous-total HT TOTAL TTC X Y" ──
    # Quand les labels se suivent avant les nombres
    # _NUM_EXT contient DEJA un groupe de capture, donc pas besoin d'en ajouter
    if not tva:
        m = re.search(
            r'sous[\-\s]?total\s*(?:HT)?\s+total\s*TTC\s+'+_NUM_EXT+r'\s*'+_DEV_SYM+r'\s+'+_NUM_EXT+r'\s*'+_DEV_SYM,
            tc, re.IGNORECASE
        )
        if m:
            try:
                num1 = _to_float(m.group(1))  # Sous-total HT
                num2 = _to_float(m.group(2))  # TVA (plus petit)
                # Le plus petit des deux = TVA
                num_tva = min(num1, num2) if num1 and num2 else None
                if num_tva and num_tva > 0:
                    formatted = f"{num_tva:,.2f}".replace(",", " ").replace(".", ",")
                    tva = f"{formatted} {dev_main}"
            except:
                pass

    # ── Fallback Canva 3 labels + 3 nombres : "Sous-total HT TVA(20%) TOTAL X Y Z" ──
    # Format : "Sous-total HT TVA (20%) TOTAL 169 516,67 DH 33 903,33 DH 203 420,00 DH"
    # → X = Sous-total, Y = TVA, Z = TOTAL TTC
    m_canva3 = re.search(
        r'sous[\-\s]?total\s*(?:HT)?\s+TVA\s*(?:\(?\s*\d+\s*%?\s*\)?)?\s+TOTAL\s*(?:TTC)?\s+'
        +_NUM_EXT+r'\s*'+_DEV_SYM+r'\s+'
        +_NUM_EXT+r'\s*'+_DEV_SYM+r'\s+'
        +_NUM_EXT+r'\s*'+_DEV_SYM,
        tc, re.IGNORECASE
    )
    if m_canva3:
        try:
            n_st  = _to_float(m_canva3.group(1))  # Sous-total HT
            n_tva = _to_float(m_canva3.group(2))  # TVA
            n_tot = _to_float(m_canva3.group(3))  # TOTAL TTC
            # Fix TVA si pas déjà trouvée
            if not tva and n_tva and n_tva > 0:
                formatted = f"{n_tva:,.2f}".replace(",", " ").replace(".", ",")
                tva = f"{formatted} {dev_main}"
            # Fix montant : prendre le TOTAL TTC (le plus grand des trois)
            if n_tot and n_tot > 0:
                formatted = f"{n_tot:,.2f}".replace(",", " ").replace(".", ",")
                montant = f"{formatted} {dev_main}"
        except:
            pass

    # ── ICE ──
    ice = None
    for p in [r'ICE\s*[:\-]?\s*(\d{15})', r'ICE(\d{15})']:
        m = re.search(p, tc, re.IGNORECASE)
        if m:
            v = re.sub(r'[\s\.]', '', m.group(1))
            if len(v) == 15 and v.isdigit():
                ice = v
                break

    # ── DEVISE ──
    devise = None
    # Utiliser word boundary pour éviter "EUR" dans "Directeur"
    m = re.search(r'\b' + _DEVISES + r'\b|[€\$£]', tc)
    if m:
        labels = {
            'EUR':'EUR (€)', 'USD':'USD ($)', 'GBP':'GBP (£)',
            'MAD':'MAD (DH)', 'DH':'MAD (DH)', 'AED':'AED', 'SAR':'SAR'
        }
        d = m.group(0).upper()
        # Si DH/MAD apparaît, c'est forcément DH (priorité Maroc)
        if re.search(r'\b(?:DH|MAD|dh|mad)\b', tc):
            d = 'DH'
        devise = labels.get(d, d)

    # ── SIGNATURE ──
    has_signature = detect_signature(text)

    return {
        "fournisseur":   fournisseur   or "Non detecte",
        "numero":        numero        or "Non detecte",
        "date":          date          or "Non detecte",
        "montant":       montant       or "Non detecte",
        "tva":           tva           or "Non detecte",
        "ice":           ice           or "Non detecte",
        "devise":        devise        or "Non detecte",
        "has_signature": has_signature,
    }

def calculate_field_confidences(fields):
    scores = {}
    for k, v in fields.items():
        if k == "has_signature":
            scores[k] = 100 if v == 1 else 0
        elif v == "Non detecte":
            scores[k] = 0
        elif k=="ice" and len(str(v))==15 and str(v).isdigit():
            scores[k] = 99
        elif k=="date" and re.search(r'\d{1,2}[\/\-\.]\d{2}', str(v)):
            scores[k] = 97
        elif k=="montant" and re.search(r'\d+[,\.]\d{2}', str(v)):
            scores[k] = 95
        elif k=="tva" and re.search(r'\d+[,\.]\d{2}', str(v)):
            scores[k] = 92
        elif k=="numero" and len(str(v)) > 0:
            scores[k] = 90
        elif k=="fournisseur" and len(str(v)) > 4:
            scores[k] = 85
        else:
            scores[k] = 70
    return scores

# ── TESTS ──
tests = [
    ("MAROC normale + signature",
     "SARL ATLAS COMMERCE ICE : 002345678000056 N° Facture : FAC-2024-0892 "
     "Date : 09/05/2024 TOTAL TTC : 14 142,00 MAD TVA (20%) : 2 357,00 MAD "
     "Directeur Général : M. Karim BENALI Certifié conforme"),

    ("FORMAT AMÉRICAIN (Canva)",
     "comarke ICE : 002345678000056 FAC-2024-001 09/05/2024 "
     "TOTAL TTC 78,360.00 DH TVA (20%) 13,060.00 DH "
     "Directeur Général Fait à Casablanca le 09/05/2024"),

    ("MAROC fraude sans signature",
     "XYZ IMPORT EXPORT N° : 001 Date : 01/01/2024 "
     "TOTAL TTC : 120 000,00 MAD TVA : 20 000,00 MAD"),

    ("GRANDE VALEUR américaine",
     "NEXUS DIGITAL SOLUTIONS SARL ICE : 001543267000089 "
     "FAC-2026-0412 12/05/2026 "
     "TOTAL TTC 91,200.00 DH TVA (20%) 15,200.00 DH "
     "Directeur Général M. Karim BENALI"),
]

total_ok = 0; total_ch = 0
for nom, texte in tests:
    r = extract_fields(texte)
    champs = [k for k in r if k not in ("devise","has_signature")]
    ok = sum(1 for k in champs if r[k] != "Non detecte")
    total_ok += ok; total_ch += len(champs)
    sig = "✅ OUI" if r["has_signature"] == 1 else "❌ NON"
    print(f"\n{'='*55}")
    print(f"TEST: {nom}  ({ok}/{len(champs)} champs)")
    print(f"  Signature : {sig}")
    for k, v in r.items():
        if k not in ("devise","has_signature"):
            print(f"  {'OK' if v!='Non detecte' else 'XX'} {k:15} = {v}")

print(f"\n{'='*55}")
print(f"SCORE GLOBAL: {total_ok}/{total_ch} = {round(total_ok/total_ch*100)}%")