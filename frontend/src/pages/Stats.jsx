// src/pages/Stats.jsx
import { useState, useEffect } from "react"
import { getHistory } from "../api/api"

// ═══════════ CARTE KPI ═══════════
function StatCard({ icon, value, label, sub, color, iconColor }) {
  return (
    <div style={{
      background: "#fff",
      border: "0.5px solid #e2e8f0",
      borderRadius: 12,
      padding: "20px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      minWidth: 0,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 9,
        background: color,
        display: "flex", alignItems: "center",
        justifyContent: "center",
        marginBottom: 14,
      }}>
        <i className={`ti ${icon}`}
           style={{ fontSize: 18, color: iconColor }} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 700,
        color: "#0f172a", marginBottom: 4,
        overflow: "hidden", textOverflow: "ellipsis",
        whiteSpace: "nowrap" }}>
        {value}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600,
        color: "#0f172a", marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 11, color: iconColor, fontWeight: 500 }}>
        {sub}
      </div>
    </div>
  )
}

// ═══════════ MAIN ═══════════
export default function Stats() {
  const [factures, setFactures] = useState([])

  useEffect(() => {
    getHistory().then(r => setFactures(r.data))
  }, [])

  // ═══════════ CALCULS sur LES DONNÉES ═══════════
  const total = factures.length

  // Helper : extraire montant numérique
  const toNum = (m) => parseFloat(
    (m || "0").replace(/\s/g, "").replace(",", ".").replace(/[^\d.]/g, "")
  ) || 0

  // Liste des montants valides
  const montants = factures
    .map(f => toNum(f.montant))
    .filter(m => m > 0)

  // 1. Montant total cumulé
  const montantTotal = montants.reduce((a, b) => a + b, 0)

  // 2. Montant moyen
  const montantMoyen = montants.length > 0
    ? montantTotal / montants.length
    : 0

  // 3. Facture maximale (plus grosse)
  const montantMax = montants.length > 0
    ? Math.max(...montants)
    : 0

  // 4. Nombre de fournisseurs uniques
  const fournisseursUniques = new Set(
    factures
      .filter(f => f.fournisseur && f.fournisseur !== "Non detecte")
      .map(f => f.fournisseur)
  ).size

  // ═══════════ Format DH ═══════════
  const fmtDH = (n) => {
    if (n === 0) return "0 DH"
    if (n >= 1000000) return (n / 1000000).toFixed(1) + " M DH"
    if (n >= 1000) return Math.round(n / 1000) + " K DH"
    return Math.round(n).toLocaleString("fr-FR").replace(/,/g, " ") + " DH"
  }

  const fmtDHfull = (n) =>
    Math.round(n).toLocaleString("fr-FR").replace(/,/g, " ") + " DH"

  // ═══════════ Top fournisseur pour info ═══════════
  const fournisseurCounts = {}
  factures.forEach(f => {
    if (f.fournisseur && f.fournisseur !== "Non detecte") {
      fournisseurCounts[f.fournisseur] =
        (fournisseurCounts[f.fournisseur] || 0) + 1
    }
  })
  const topFournisseur = Object.entries(fournisseurCounts)
    .sort((a, b) => b[1] - a[1])[0]

  // Trouver la facture max pour afficher le fournisseur
  const factureMax = factures.find(f => toNum(f.montant) === montantMax)

  // Répartition par statut (pour barres)
  const normales = factures.filter(f => f.statut === "Normale").length
  const suspectes = factures.filter(f => f.statut === "Suspecte").length
  const rejetees = factures.filter(f => f.statut === "Rejetee").length

  // Top 5 fournisseurs
  const topFournisseurs = Object.entries(fournisseurCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  return (
    <div>
      {/* ═══════════ EN-TÊTE ═══════════ */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{
          fontSize: 20, fontWeight: 700,
          color: "#0f172a", marginBottom: 4,
        }}>
          Statistiques des factures
        </h2>
        <p style={{ fontSize: 13, color: "#64748b" }}>
          Analyse détaillée des données et indicateurs financiers
        </p>
      </div>

      {/* ═══════════ 4 KPI sur LES DONNÉES ═══════════ */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 14,
        marginBottom: 20,
      }}>
        <StatCard
          icon="ti-coin"
          value={fmtDH(montantTotal)}
          label="Montant total cumulé"
          sub={`Sur ${total} facture(s)`}
          color="#EFF6FF"
          iconColor="#185FA5"
        />
        <StatCard
          icon="ti-chart-bar"
          value={fmtDH(montantMoyen)}
          label="Montant moyen"
          sub="Par facture analysée"
          color="#F0FDF4"
          iconColor="#16A34A"
        />
        <StatCard
          icon="ti-trending-up"
          value={fmtDH(montantMax)}
          label="Facture maximale"
          sub={factureMax?.fournisseur?.slice(0, 22) || "—"}
          color="#FFFBEB"
          iconColor="#D97706"
        />
        <StatCard
          icon="ti-building-store"
          value={fournisseursUniques}
          label="Fournisseurs uniques"
          sub={`Top : ${topFournisseur?.[0]?.slice(0, 18) || "—"}`}
          color="#FAF5FF"
          iconColor="#9333EA"
        />
      </div>

      {/* ═══════════ RÉPARTITION PAR STATUT ═══════════ */}
      <div style={{
        background: "#fff",
        border: "0.5px solid #e2e8f0",
        borderRadius: 12,
        padding: 24,
        marginBottom: 20,
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}>
        <div style={{ fontSize: 14, fontWeight: 600,
          color: "#0f172a", marginBottom: 4 }}>
          Répartition par statut
        </div>
        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 18 }}>
          Distribution des {total} factures analysées
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Normales",  count: normales,  color: "#16A34A", bg: "#F0FDF4" },
            { label: "Suspectes", count: suspectes, color: "#D97706", bg: "#FFFBEB" },
            { label: "Rejetées",  count: rejetees,  color: "#DC2626", bg: "#FEF2F2" },
          ].map((row) => {
            const pct = total > 0 ? Math.round((row.count / total) * 100) : 0
            // Calculer le montant cumulé par statut
            const montantStatut = factures
              .filter(f => f.statut === row.label.replace("ées", "ee").replace("es", "e"))
              .reduce((sum, f) => sum + toNum(f.montant), 0)

            return (
              <div key={row.label}>
                <div style={{ display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center", marginBottom: 6 }}>
                  <div style={{ display: "flex",
                    alignItems: "center", gap: 8 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: "50%",
                      background: row.color,
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 600,
                      color: "#0f172a" }}>
                      {row.label}
                    </span>
                    <span style={{ fontSize: 11, color: "#94a3b8" }}>
                      ({row.count} facture{row.count > 1 ? "s" : ""})
                    </span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700,
                    color: row.color }}>
                    {pct}%
                  </span>
                </div>
                <div style={{
                  height: 8, borderRadius: 99,
                  background: row.bg, overflow: "hidden",
                }}>
                  <div style={{
                    width: `${pct}%`, height: "100%",
                    background: row.color, borderRadius: 99,
                    transition: "width 0.5s",
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ═══════════ TOP 5 FOURNISSEURS ═══════════ */}
      <div style={{
        background: "#fff",
        border: "0.5px solid #e2e8f0",
        borderRadius: 12,
        padding: 20,
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex",
          alignItems: "center", justifyContent: "space-between",
          marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600,
              color: "#0f172a" }}>
              Top 5 fournisseurs
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              Classement par nombre de factures traitées
            </div>
          </div>
          <span style={{
            fontSize: 11, color: "#185FA5",
            background: "#EFF6FF",
            padding: "4px 10px", borderRadius: 99,
            border: "0.5px solid #BFDBFE",
            fontWeight: 500,
          }}>
            <i className="ti ti-trophy" style={{ fontSize: 12 }} />
            {" "}Classement
          </span>
        </div>

        {topFournisseurs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem",
            color: "#94a3b8", fontSize: 13 }}>
            Aucune facture analysée
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {topFournisseurs.map(([nom, count], i) => {
              const maxCount = topFournisseurs[0][1]
              const pct = (count / maxCount) * 100
              const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"]

              // Montant cumulé de ce fournisseur
              const montantFournisseur = factures
                .filter(f => f.fournisseur === nom)
                .reduce((sum, f) => sum + toNum(f.montant), 0)

              return (
                <div key={nom} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 12px",
                  background: i === 0 ? "#EFF6FF" : "#F8FAFC",
                  borderRadius: 9,
                  border: "0.5px solid",
                  borderColor: i === 0 ? "#BFDBFE" : "#e2e8f0",
                }}>
                  <div style={{ fontSize: 18, width: 24 }}>
                    {medals[i]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600,
                      color: "#0f172a",
                      overflow: "hidden", textOverflow: "ellipsis",
                      whiteSpace: "nowrap" }}>
                      {nom}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b",
                      marginTop: 2 }}>
                      Total : {fmtDHfull(montantFournisseur)}
                    </div>
                    <div style={{
                      height: 4, borderRadius: 99,
                      background: "#e2e8f0",
                      marginTop: 6, overflow: "hidden",
                    }}>
                      <div style={{
                        width: `${pct}%`, height: "100%",
                        background: i === 0 ? "#185FA5" : "#94a3b8",
                        borderRadius: 99,
                        transition: "width 0.5s",
                      }} />
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 16, fontWeight: 700,
                      color: i === 0 ? "#185FA5" : "#0f172a" }}>
                      {count}
                    </div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>
                      facture{count > 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}