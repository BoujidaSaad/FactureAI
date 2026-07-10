// src/utils/exportPDF.js
import jsPDF from "jspdf"
import comarkeLogo from "./comarke.png"

export function exportFacturePDF(result) {
  const doc = new jsPDF()

  // ── Couleurs (R, G, B séparés) ──
  const BLEU        = { r:24,  g:95,  b:165 }
  const BLEU_DARK   = { r:12,  g:68,  b:124 }
  const BLEU_CLAIR  = { r:230, g:241, b:251 }
  const NOIR        = { r:15,  g:23,  b:42  }
  const GRIS        = { r:100, g:116, b:139 }
  const GRIS_FOND   = { r:248, g:250, b:252 }
  const BLANC       = { r:255, g:255, b:255 }
  const VERT        = { r:22,  g:163, b:74  }
  const VERT_FOND   = { r:240, g:253, b:244 }
  const ORANGE      = { r:217, g:119, b:6   }
  const ORANGE_FOND = { r:255, g:251, b:235 }
  const ROUGE       = { r:220, g:38,  b:38  }
  const ROUGE_FOND  = { r:254, g:242, b:242 }

  const statColor = result.statut === "Normale"  ? VERT
                  : result.statut === "Suspecte" ? ORANGE
                  : ROUGE

  const statBg    = result.statut === "Normale"  ? VERT_FOND
                  : result.statut === "Suspecte" ? ORANGE_FOND
                  : ROUGE_FOND

  const fournisseur = result.fields?.fournisseur !== "Non detecte"
    ? result.fields?.fournisseur : "Fournisseur inconnu"

  // ── Helpers ──
  const fill   = (c) => doc.setFillColor(c.r, c.g, c.b)
  const stroke = (c) => doc.setDrawColor(c.r, c.g, c.b)
  const color  = (c) => doc.setTextColor(c.r, c.g, c.b)

  // ════════════════════════
  // EN-TÊTE
  // ════════════════════════
  fill(BLEU)
  doc.rect(0, 0, 210, 32, "F")

  doc.addImage(comarkeLogo, "PNG", 14, 6, 38, 16)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(15)
  color(BLANC)
  doc.text("FactureAI", 105, 13, { align: "center" })

  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.setTextColor(181, 212, 244)
  doc.text("Analyse automatique de factures", 105, 19, { align: "center" })

  doc.setTextColor(181, 212, 244)
  doc.text(
    new Date().toLocaleDateString("fr-FR", {
      day: "2-digit", month: "long", year: "numeric"
    }),
    196, 13, { align: "right" }
  )

  // Badge statut
  fill(statColor)
  doc.roundedRect(150, 22, 46, 7, 2, 2, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  color(BLANC)
  doc.text(
    result.statut === "Normale"  ? "Normale"
  : result.statut === "Suspecte" ? "Suspecte"
  : "Rejetee",
    173, 27.5, { align: "center" }
  )

  // ════════════════════════
  // SOUS EN-TÊTE
  // ════════════════════════
  fill(GRIS_FOND)
  doc.rect(0, 32, 210, 14, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  color(BLEU_DARK)
  doc.text("Rapport d'analyse de facture", 14, 41)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  color(GRIS)
  doc.text(fournisseur, 196, 41, { align: "right" })

  stroke(BLEU)
  doc.setLineWidth(0.8)
  doc.line(14, 47, 196, 47)

  // ════════════════════════
  // CHAMPS EXTRAITS
  // ════════════════════════
  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  color(BLEU)
  doc.text("INFORMATIONS EXTRAITES", 14, 56)

  stroke(BLEU_CLAIR)
  doc.setLineWidth(0.3)
  doc.line(14, 58, 196, 58)

  const fields = [
    { label: "Fournisseur", value: result.fields?.fournisseur },
    { label: "Numero",      value: result.fields?.numero      },
    { label: "Date",        value: result.fields?.date        },
    { label: "Montant TTC", value: result.fields?.montant     },
    { label: "TVA",         value: result.fields?.tva         },
    { label: "ICE",         value: result.fields?.ice         },
  ]

  let y = 65
  fields.forEach(({ label, value }, i) => {
    const val      = (!value || value === "Non detecte") ? "—" : value
    const detected = val !== "—"

    if (i % 2 === 0) {
      fill(GRIS_FOND)
      doc.rect(14, y - 5, 182, 10, "F")
    }

    // Point indicateur
    if (detected) {
      fill(VERT)
    } else {
      doc.setFillColor(209, 213, 219)
    }
    doc.circle(18, y - 0.5, 1.5, "F")

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    color(GRIS)
    doc.text(label, 23, y)

    doc.setFont("helvetica", "normal")
    if (detected) color(NOIR)
    else color(GRIS)
    doc.text(val, 85, y)

    y += 12
  })

  // ════════════════════════
  // ANALYSE ML
  // ════════════════════════
  y += 4
  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  color(BLEU)
  doc.text("ANALYSE PAR INTELLIGENCE ARTIFICIELLE", 14, y)

  stroke(BLEU_CLAIR)
  doc.setLineWidth(0.3)
  doc.line(14, y + 2, 196, y + 2)

  y += 8

  fill(statBg)
  doc.roundedRect(14, y - 4, 182, 26, 3, 3, "F")
  fill(statColor)
  doc.rect(14, y - 4, 3, 26, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  color(statColor)
  doc.text("Decision : " + result.statut, 22, y + 3)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  color(NOIR)
  const raison = result.raison_ml || "Analyse effectuee par le modele Random Forest"
  const lines = doc.splitTextToSize(raison, 168)
  doc.text(lines, 22, y + 10)

  y += 36

  // ════════════════════════
  // INFOS MODÈLE
  // ════════════════════════
  fill(BLEU_CLAIR)
  doc.roundedRect(14, y, 88, 20, 3, 3, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  color(BLEU_DARK)
  doc.text("Modele ML", 58, y + 7, { align: "center" })
  doc.setFont("helvetica", "normal")
  color(GRIS)
  doc.text("Random Forest — 180 factures", 58, y + 13, { align: "center" })

  fill(VERT_FOND)
  doc.roundedRect(108, y, 88, 20, 3, 3, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  color(VERT)
  doc.text("Precision", 152, y + 7, { align: "center" })
  doc.setFont("helvetica", "normal")
  color(GRIS)
  doc.text("95% sur les donnees de test", 152, y + 13, { align: "center" })

  // ════════════════════════
  // PIED DE PAGE
  // ════════════════════════
  fill(BLEU)
  doc.rect(0, 272, 210, 25, "F")

  doc.addImage(comarkeLogo, "PNG", 14, 276, 28, 12)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  color(BLANC)
  doc.text("FactureAI", 105, 280, { align: "center" })

  doc.setFont("helvetica", "normal")
  doc.setFontSize(7.5)
  doc.setTextColor(181, 212, 244)
  doc.text(
    "Systeme intelligent d'analyse de factures — OCR, NLP & Machine Learning",
    105, 286, { align: "center" }
  )
  doc.text("comarke.ma", 105, 292, { align: "center" })

  // ════════════════════════
  // SAUVEGARDE
  // ════════════════════════
  const nom = fournisseur.replace(/\s+/g, "_").slice(0, 20)
  const date = new Date().toISOString().slice(0, 10)
  doc.save(`FactureAI_${nom}_${date}.pdf`)
}