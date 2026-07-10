# generer_3_factures.py
# Script pour générer 3 factures PDF (Normale, Suspecte, Rejetée)
# avec le logo FactureAI intégré
#
# Usage : python generer_3_factures.py
# Prérequis : pip install reportlab

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

# ═══════════════════════════════════════════════════
# 🎨 CHEMIN DU LOGO
# ═══════════════════════════════════════════════════
LOGO_PATH = "../frontend/src/assets/factureai-logo.png"

# Si le chemin relatif ne marche pas, utilise le chemin absolu :
# LOGO_PATH = r"C:\Users\bouji\OneDrive\Bureau\projet-facture\frontend\src\assets\factureai-logo.png"

# ═══════════════════════════════════════════════════
# 🎨 COULEURS
# ═══════════════════════════════════════════════════
BLEU_PRIMARY   = HexColor("#FFD608")
BLEU_LIGHT     = HexColor("#E6F1FB")
GRIS_FONCE     = HexColor("#0F172A")
GRIS_MOYEN     = HexColor("#64748B")
GRIS_CLAIR     = HexColor("#F1F5F9")


# ═══════════════════════════════════════════════════
# 🚀 FONCTION DE GÉNÉRATION
# ═══════════════════════════════════════════════════
def generer_facture(config):
    """Génère une facture PDF avec le logo FactureAI"""

    fichier = config["nom_fichier"]
    c = canvas.Canvas(fichier, pagesize=A4)
    W, H = A4

    # ─── Logo FactureAI en haut à gauche ───
    if os.path.exists(LOGO_PATH):
        try:
            logo = ImageReader(LOGO_PATH)
            c.drawImage(logo, 1.5*cm, H - 4.5*cm,
                        width=3*cm, height=3*cm,
                        preserveAspectRatio=True, mask='auto')
        except Exception as e:
            print(f"⚠️  Erreur chargement logo : {e}")
    else:
        print(f"⚠️  Logo introuvable : {LOGO_PATH}")

    # ─── Titre FACTURE à droite ───
    c.setFillColor(BLEU_PRIMARY)
    c.rect(W/2, H - 3.5*cm, W/2 - 1.5*cm, 2*cm, fill=1, stroke=0)

    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 36)
    c.drawRightString(W - 2*cm, H - 2.5*cm, "FACTURE")

    # ─── Nom du fournisseur ───
    c.setFillColor(GRIS_FONCE)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(5*cm, H - 2.5*cm, config["fournisseur_nom"])

    c.setFillColor(GRIS_MOYEN)
    c.setFont("Helvetica", 9)
    c.drawString(5*cm, H - 3.2*cm, config["fournisseur_adresse"])

    # ─── Info facture ───
    y = H - 5.5*cm
    c.setFillColor(GRIS_FONCE)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(2*cm, y, f"N° : {config['numero']}")

    c.setFont("Helvetica", 10)
    c.setFillColor(GRIS_MOYEN)
    c.drawString(2*cm, y - 0.6*cm, f"Date : {config['date']}")

    c.setFillColor(GRIS_FONCE)
    c.setFont("Helvetica-Bold", 12)
    c.drawRightString(W - 2*cm, y, "CLIENT :")
    c.setFont("Helvetica", 11)
    c.drawRightString(W - 2*cm, y - 0.6*cm, config["client"])

    c.setStrokeColor(BLEU_PRIMARY)
    c.setLineWidth(2)
    c.line(2*cm, y - 1.2*cm, W - 2*cm, y - 1.2*cm)

    # ─── Tableau ───
    y_table = y - 2*cm
    c.setFillColor(GRIS_FONCE)
    c.rect(2*cm, y_table - 0.7*cm, W - 4*cm, 0.7*cm, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(2.3*cm, y_table - 0.5*cm, "DÉSIGNATION")
    c.drawString(11*cm, y_table - 0.5*cm, "QTÉ")
    c.drawString(13*cm, y_table - 0.5*cm, "P.U. HT")
    c.drawRightString(W - 2.3*cm, y_table - 0.5*cm, "TOTAL HT")

    y_line = y_table - 1.3*cm
    sous_total = 0
    for i, (desig, qte, pu) in enumerate(config["lignes"]):
        total_ligne = qte * pu
        sous_total += total_ligne
        if i % 2 == 0:
            c.setFillColor(GRIS_CLAIR)
            c.rect(2*cm, y_line - 0.4*cm, W - 4*cm, 0.7*cm, fill=1, stroke=0)
        c.setFillColor(GRIS_FONCE)
        c.setFont("Helvetica", 10)
        c.drawString(2.3*cm, y_line - 0.2*cm, desig)
        c.drawString(11*cm, y_line - 0.2*cm, str(qte))
        c.drawString(13*cm, y_line - 0.2*cm, f"{pu:,.2f} DH")
        c.drawRightString(W - 2.3*cm, y_line - 0.2*cm, f"{total_ligne:,.2f} DH")
        y_line -= 0.7*cm

    # ─── Totaux ───
    tva_montant = sous_total * config["taux_tva"] / 100
    total_ttc   = sous_total + tva_montant

    y_total = y_line - 0.8*cm
    c.setFillColor(BLEU_LIGHT)
    c.rect(11*cm, y_total - 0.5*cm, W - 13*cm, 0.7*cm, fill=1, stroke=0)
    c.setFillColor(GRIS_FONCE)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(11.3*cm, y_total - 0.3*cm, "Sous-total HT")
    c.setFont("Helvetica", 10)
    c.drawRightString(W - 2.3*cm, y_total - 0.3*cm, f"{sous_total:,.2f} DH")

    y_total -= 0.8*cm
    c.setFillColor(BLEU_LIGHT)
    c.rect(11*cm, y_total - 0.5*cm, W - 13*cm, 0.7*cm, fill=1, stroke=0)
    c.setFillColor(GRIS_FONCE)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(11.3*cm, y_total - 0.3*cm, f"TVA ({config['taux_tva']}%)")
    c.setFont("Helvetica", 10)
    c.drawRightString(W - 2.3*cm, y_total - 0.3*cm, f"{tva_montant:,.2f} DH")

    y_total -= 0.8*cm
    c.setFillColor(BLEU_PRIMARY)
    c.rect(11*cm, y_total - 0.5*cm, W - 13*cm, 0.7*cm, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(11.3*cm, y_total - 0.3*cm, "TOTAL TTC")
    c.drawRightString(W - 2.3*cm, y_total - 0.3*cm, f"{total_ttc:,.2f} DH")

    # ─── Cachet (si activé) ───
    if config.get("cachet_mention"):
        y_cachet = y_total - 3*cm
        c.setStrokeColor(BLEU_PRIMARY)
        c.setLineWidth(1.5)
        c.circle(W - 4.5*cm, y_cachet, 2*cm, fill=0, stroke=1)

        c.setFillColor(BLEU_PRIMARY)
        c.setFont("Helvetica-Bold", 8)
        c.drawCentredString(W - 4.5*cm, y_cachet + 0.8*cm,
                            config["fournisseur_nom"][:25])
        c.setFont("Helvetica", 7)
        c.drawCentredString(W - 4.5*cm, y_cachet + 0.3*cm,
                            f"ICE : {config['fournisseur_ice']}")
        c.drawCentredString(W - 4.5*cm, y_cachet, "Berkane, Maroc")
        c.setFont("Helvetica-Bold", 8)
        c.drawCentredString(W - 4.5*cm, y_cachet - 0.6*cm,
                            config["cachet_mention"])

        c.setFillColor(GRIS_FONCE)
        c.setFont("Helvetica", 10)
        c.drawString(2*cm, y_cachet + 1*cm,
                     f"Signature du {config['directeur']} :")
        c.setFont("Helvetica-Bold", 10)
        c.drawString(2*cm, y_cachet, config["cachet_nom"])

    # ─── Pied de page ───
    c.setFillColor(GRIS_MOYEN)
    c.setFont("Helvetica", 8)
    pied = f"{config['fournisseur_nom']} | ICE : {config['fournisseur_ice']} | {config['fournisseur_adresse']}"
    c.drawCentredString(W / 2, 1.5*cm, pied)

    c.save()
    print(f"\n✅ {fichier}")
    print(f"   Fournisseur : {config['fournisseur_nom']}")
    print(f"   Numéro      : {config['numero']}")
    print(f"   TOTAL TTC   : {total_ttc:,.2f} DH")
    print(f"   Cachet      : {'✅ Présent' if config.get('cachet_mention') else '❌ Manquant'}")


# ═══════════════════════════════════════════════════
# 📄 SCÉNARIO 1 — FACTURE NORMALE ✅
# Total bas (< 30 000 DH) + ICE + Cachet → Normale
# ═══════════════════════════════════════════════════
FACTURE_NORMALE = {
    "fournisseur_nom":     "Decathlon",
    "fournisseur_adresse": "49 Zone Bni Jdid, Berkane 63300",
    "fournisseur_ice":     "002345678000056",
    "numero":              "FAC-2026-0892",
    "date":                "15/03/2026",
    "client":              "COMARKE Agence Digitale",
    "lignes": [
        ("Maintenance technique mensuelle",    1,  8000.00),
        ("Support utilisateurs",               2,  3500.00),
        ("Formation initiale",                 1,  4000.00),
        ("Hébergement web",                    1,  2500.00),
    ],
    "taux_tva":            20,
    "cachet_mention":      "CERTIFIÉ CONFORME",      # ✅ Cachet présent
    "cachet_nom":          "M. Karim BENALI",
    "directeur":           "Directeur Général",
    "nom_fichier":         "NORMALE✅.pdf",
}

# ═══════════════════════════════════════════════════
# ⚠️ SCÉNARIO 2 — FACTURE SUSPECTE
# Pas d'ICE + Pas de cachet → Suspecte
# ═══════════════════════════════════════════════════
FACTURE_SUSPECTE = {
    "fournisseur_nom":     "CARREFOUR EXPORT",
    "fournisseur_adresse": "Casablanca, Maroc",
    "fournisseur_ice":     "",                       # ❌ ICE manquant
    "numero":              "001",
    "date":                "20/03/2026",
    "client":              "COMARKE",
    "lignes": [
        ("Service consulting",      1, 35000.00),
        ("Audit technique",         1, 20000.00),
    ],
    "taux_tva":            20,
    "cachet_mention":      "",                       # ❌ Pas de cachet
    "cachet_nom":          "",
    "directeur":           "",
    "nom_fichier":         "SUSPECTE❌.pdf",
}

# ═══════════════════════════════════════════════════
# ❌ SCÉNARIO 3 — FACTURE REJETÉE
# Montant > 200 000 DH → Rejetée automatiquement
# ═══════════════════════════════════════════════════
FACTURE_REJETEE = {
    "fournisseur_nom":     "TotalEnergies ",
    "fournisseur_adresse": "Adresse inconnue",
    "fournisseur_ice":     "",                       # ❌ ICE manquant
    "numero":              "999",
    "date":                "25/03/2026",
    "client":              "BRAHIM",
    "lignes": [
        ("Mystery service",          1, 150000.00),
        ("Confidential consulting",  1, 60000.00),  # ❌ Total > 200 000 DH
    ],
    "taux_tva":            20,
    "cachet_mention":      "",                       # ❌ Pas de cachet
    "cachet_nom":          "",
    "directeur":           "",
    "nom_fichier":         "REJETER❌.pdf",
}


# ═══════════════════════════════════════════════════
# 🚀 GÉNÉRATION DES 3 FACTURES
# ═══════════════════════════════════════════════════
if __name__ == "__main__":
    print("═" * 55)
    print("  GÉNÉRATION DES 3 FACTURES DE TEST POUR FACTUREAI")
    print("═" * 55)

    generer_facture(FACTURE_NORMALE)
    generer_facture(FACTURE_SUSPECTE)
    generer_facture(FACTURE_REJETEE)

    print("\n" + "═" * 55)
    print("  🎉 3 FACTURES GÉNÉRÉES AVEC SUCCÈS !")
    print("═" * 55)
    print("\nMaintenant tu peux les uploader sur FactureAI :")
    print("  1️⃣  1_facture_NORMALE.pdf   → ~21 600 DH  → Statut Normale ✅")
    print("  2️⃣  2_facture_SUSPECTE.pdf  → ~66 000 DH  → Statut Suspecte ⚠️")
    print("  3️⃣  3_facture_REJETEE.pdf   → 300 000 DH → Statut Rejetée ❌")