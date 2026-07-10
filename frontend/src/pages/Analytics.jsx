// src/pages/Analytics.jsx
import { useState, useEffect, useMemo } from "react"
import { getHistory } from "../api/api"

// ═══════════ HELPERS ═══════════
const toNum = (m) => parseFloat(
  (m || "0").replace(/\s/g, "").replace(",", ".").replace(/[^\d.]/g, "")
) || 0

const fmtDH = (n) => {
  if (n === 0) return "0 DH"
  if (n >= 1000000) return (n / 1000000).toFixed(1) + " M DH"
  if (n >= 1000) return Math.round(n / 1000) + " K DH"
  return Math.round(n).toLocaleString("fr-FR").replace(/,/g, " ") + " DH"
}

const fmtDHfull = (n) =>
  Math.round(n).toLocaleString("fr-FR").replace(/,/g, " ") + " DH"

const MOIS_FR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
                  "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"]

// ═══════════ CARTE CONTAINER ═══════════
function Card({ title, subtitle, action, children }) {
  return (
    <div style={{
      background: "#fff",
      border: "0.5px solid #e2e8f0",
      borderRadius: 12,
      padding: 20,
      boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
    }}>
      <div style={{ display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {subtitle}
            </div>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

// ═══════════ GRAPHIQUE 1 : BARRES MENSUELLES ═══════════
function BarChartMonthly({ data, inclureRejetees }) {
  const maxValue = Math.max(...data.map(d => d.total), 1)
  const chartHeight = 220

  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
          <div key={i} style={{
            position: "absolute",
            left: 0, right: 0,
            top: `${(1 - p) * chartHeight}px`,
            height: 1,
            background: "#f1f5f9",
          }} />
        ))}
      </div>

      <div style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        height: chartHeight,
        gap: 6,
        position: "relative",
        zIndex: 1,
      }}>
        {data.map((d, i) => {
          const hauteur = (d.total / maxValue) * chartHeight
          const hNormal = (d.normal / maxValue) * chartHeight
          const hSuspect = (d.suspect / maxValue) * chartHeight
          const hRejet = inclureRejetees ? (d.rejet / maxValue) * chartHeight : 0

          return (
            <div key={i} style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              cursor: "pointer",
              position: "relative",
            }}
              title={`${d.label}\nNormales: ${fmtDH(d.normal)}\nSuspectes: ${fmtDH(d.suspect)}${inclureRejetees ? `\nRejetées: ${fmtDH(d.rejet)}` : ""}\nTotal: ${fmtDH(d.total)}`}>

              {d.total > 0 && (
                <div style={{
                  position: "absolute",
                  top: -22,
                  fontSize: 9,
                  fontWeight: 600,
                  color: "#185FA5",
                  background: "#EFF6FF",
                  padding: "2px 5px",
                  borderRadius: 4,
                  whiteSpace: "nowrap",
                }}>
                  {fmtDH(d.total)}
                </div>
              )}

              <div style={{
                width: "100%",
                maxWidth: 40,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                borderRadius: "6px 6px 0 0",
                overflow: "hidden",
                height: hauteur,
                minHeight: d.total > 0 ? 4 : 0,
                transition: "all 0.3s",
              }}>
                {inclureRejetees && d.rejet > 0 && (
                  <div style={{
                    background: "linear-gradient(180deg, #FCA5A5 0%, #DC2626 100%)",
                    height: hRejet,
                  }} />
                )}
                {d.suspect > 0 && (
                  <div style={{
                    background: "linear-gradient(180deg, #FCD34D 0%, #D97706 100%)",
                    height: hSuspect,
                  }} />
                )}
                {d.normal > 0 && (
                  <div style={{
                    background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
                    height: hNormal,
                  }} />
                )}
              </div>

              <div style={{
                fontSize: 11,
                color: "#64748b",
                fontWeight: 500,
                marginTop: 6,
              }}>
                {d.label}
              </div>
            </div>
          )
        })}
      </div>

      <div style={{
        display: "flex",
        gap: 16,
        justifyContent: "center",
        marginTop: 20,
        paddingTop: 16,
        borderTop: "1px solid #f1f5f9",
        flexWrap: "wrap",
      }}>
        <LegendItem color="#16A34A" label="Normales" />
        <LegendItem color="#D97706" label="Suspectes" />
        {inclureRejetees && <LegendItem color="#DC2626" label="Rejetées" />}
      </div>
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 6,
      fontSize: 12,
      color: "#475569",
      fontWeight: 500,
    }}>
      <div style={{
        width: 12,
        height: 12,
        borderRadius: 3,
        background: color,
      }} />
      {label}
    </div>
  )
}

// ═══════════ GRAPHIQUE 2 : CAMEMBERT ═══════════
function PieChart({ data, total, centerLabel = "Total" }) {
  const radius = 80
  const cx = 110
  const cy = 110

  let cumulAngle = -90

  const slices = data.filter(d => d.value > 0).map(d => {
    const pct = total > 0 ? d.value / total : 0
    const angle = pct * 360
    const startAngle = cumulAngle
    const endAngle = cumulAngle + angle
    cumulAngle = endAngle

    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    const x1 = cx + radius * Math.cos(startRad)
    const y1 = cy + radius * Math.sin(startRad)
    const x2 = cx + radius * Math.cos(endRad)
    const y2 = cy + radius * Math.sin(endRad)

    const largeArc = angle > 180 ? 1 : 0
    const path = `M ${cx},${cy} L ${x1},${y1} A ${radius},${radius} 0 ${largeArc},1 ${x2},${y2} Z`

    const midAngle = (startAngle + endAngle) / 2
    const midRad = (midAngle * Math.PI) / 180
    const labelX = cx + (radius * 0.65) * Math.cos(midRad)
    const labelY = cy + (radius * 0.65) * Math.sin(midRad)

    return { ...d, path, pct, labelX, labelY }
  })

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 24,
      flexWrap: "wrap",
      justifyContent: "center",
    }}>
      <svg width="220" height="220" viewBox="0 0 220 220">
        {slices.length === 0 ? (
          <circle cx={cx} cy={cy} r={radius} fill="#f1f5f9" />
        ) : (
          slices.map((s, i) => (
            <g key={i}>
              <path
                d={s.path}
                fill={s.color}
                stroke="#fff"
                strokeWidth="2"
                style={{
                  transition: "all 0.3s",
                  cursor: "pointer",
                  filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))",
                }}
              />
              {s.pct > 0.05 && (
                <text
                  x={s.labelX}
                  y={s.labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#fff"
                  style={{ pointerEvents: "none" }}
                >
                  {Math.round(s.pct * 100)}%
                </text>
              )}
            </g>
          ))
        )}
        <circle cx={cx} cy={cy} r="38" fill="#fff" />
        <text x={cx} y={cy - 6} textAnchor="middle"
          fontSize="11" fill="#94a3b8" fontWeight="500">
          {centerLabel}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle"
          fontSize="14" fill="#0f172a" fontWeight="700">
          {typeof total === "number" && total > 1000 ? fmtDH(total) : total}
        </text>
      </svg>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 180,
      }}>
        {data.map((s, i) => {
          const pct = total > 0 ? s.value / total : 0
          return (
            <div key={i} style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 10px",
              background: "#F8FAFC",
              borderRadius: 8,
              border: "0.5px solid #e2e8f0",
            }}>
              <div style={{
                width: 14, height: 14,
                borderRadius: 4,
                background: s.color,
                flexShrink: 0,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600,
                  color: "#0f172a",
                  overflow: "hidden", textOverflow: "ellipsis",
                  whiteSpace: "nowrap" }}>
                  {s.label}
                </div>
                <div style={{ fontSize: 10, color: "#64748b" }}>
                  {s.value} {s.unit || ""}
                </div>
              </div>
              <div style={{
                fontSize: 13, fontWeight: 700,
                color: s.color,
              }}>
                {Math.round(pct * 100)}%
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ═══════════ GRAPHIQUE 3 : COURBE D'AIRE ═══════════
function AreaChart({ data, color = "#185FA5", suffix = "" }) {
  const w = 600
  const h = 220
  const padding = { top: 20, right: 20, bottom: 30, left: 50 }
  const innerW = w - padding.left - padding.right
  const innerH = h - padding.top - padding.bottom

  const maxValue = Math.max(...data.map(d => d.count), 1)

  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1 || 1)) * innerW
    const y = padding.top + innerH - (d.count / maxValue) * innerH
    return { x, y, ...d }
  })

  const linePath = points.map((p, i) =>
    `${i === 0 ? "M" : "L"} ${p.x},${p.y}`
  ).join(" ")

  const areaPath = linePath +
    ` L ${points[points.length - 1].x},${padding.top + innerH}` +
    ` L ${points[0].x},${padding.top + innerH} Z`

  // Convertir couleur hex en RGB pour gradient
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)
  const gradId = `gradient-${color.replace("#", "")}`

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}
        style={{ minWidth: 500 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              x2={w - padding.right}
              y1={padding.top + innerH * (1 - p)}
              y2={padding.top + innerH * (1 - p)}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
            <text
              x={padding.left - 8}
              y={padding.top + innerH * (1 - p) + 4}
              textAnchor="end"
              fontSize="10"
              fill="#94a3b8"
            >
              {Math.round(maxValue * p)}{suffix}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradId})`} />

        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#fff"
              stroke={color} strokeWidth="2.5" />
            <circle cx={p.x} cy={p.y} r="2" fill={color} />
            {p.count > 0 && (
              <text x={p.x} y={p.y - 12} textAnchor="middle"
                fontSize="10" fontWeight="600" fill={color}>
                {p.count}{suffix}
              </text>
            )}
            <text x={p.x} y={h - 8} textAnchor="middle"
              fontSize="11" fill="#64748b" fontWeight="500">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

// ═══════════ GRAPHIQUE 4 : SCORE RISQUE FOURNISSEUR ═══════════
function RiskScoreList({ data }) {
  if (data.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "2rem",
        color: "#94a3b8", fontSize: 13 }}>
        Aucune donnée disponible
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {data.map((f, i) => {
        const risk = f.score
        let level, color, bg, icon
        if (risk >= 70) {
          level = "Élevé"; color = "#DC2626"; bg = "#FEF2F2"; icon = "ti-alert-triangle"
        } else if (risk >= 40) {
          level = "Moyen"; color = "#D97706"; bg = "#FFFBEB"; icon = "ti-alert-circle"
        } else {
          level = "Faible"; color = "#16A34A"; bg = "#F0FDF4"; icon = "ti-shield-check"
        }

        return (
          <div key={f.nom} style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 14px",
            background: bg,
            borderRadius: 10,
            border: "0.5px solid",
            borderColor: color + "40",
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 9,
              background: color, color: "#fff",
              display: "flex", alignItems: "center",
              justifyContent: "center",
              fontWeight: 700, fontSize: 13,
              flexShrink: 0,
            }}>
              {i + 1}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, fontWeight: 600,
                color: "#0f172a",
                overflow: "hidden", textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {f.nom}
              </div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                {f.total} facture{f.total > 1 ? "s" : ""} •
                {" "}{f.anomalies} anomalie{f.anomalies > 1 ? "s" : ""}
              </div>
              <div style={{
                height: 5, borderRadius: 99,
                background: "#e2e8f0",
                marginTop: 6, overflow: "hidden",
              }}>
                <div style={{
                  width: `${risk}%`, height: "100%",
                  background: color,
                  borderRadius: 99,
                  transition: "width 0.5s",
                }} />
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                fontSize: 11, fontWeight: 600,
                color: color,
                background: "#fff",
                padding: "3px 8px",
                borderRadius: 99,
                border: `0.5px solid ${color}40`,
              }}>
                <i className={`ti ${icon}`} style={{ fontSize: 12 }} />
                {level}
              </div>
              <div style={{
                fontSize: 18, fontWeight: 700,
                color: color, marginTop: 4,
              }}>
                {risk}%
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ═══════════ MAIN ═══════════
export default function Analytics() {
  const [factures, setFactures] = useState([])
  const [inclureRejetees, setInclureRejetees] = useState(true)

  useEffect(() => {
    getHistory().then(r => setFactures(r.data))
  }, [])

  // ═══════════ DONNÉES MENSUELLES ═══════════
  const donneesMensuelles = useMemo(() => {
    const now = new Date()
    const mois = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      mois.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        label: MOIS_FR[d.getMonth()],
        normal: 0,
        suspect: 0,
        rejet: 0,
        total: 0,
        count: 0,
        anomalies: 0,
      })
    }

    factures.forEach(f => {
      if (!f.date || f.date === "Non detecte") return

      const parts = f.date.split(/[\/\-\.]/)
      if (parts.length !== 3) return

      let d, m, y
      if (parts[0].length === 4) {
        [y, m, d] = parts
      } else {
        [d, m, y] = parts
      }

      const key = `${y}-${String(m).padStart(2, "0")}`
      const moisData = mois.find(mo => mo.key === key)
      if (!moisData) return

      const montant = toNum(f.montant)
      moisData.count++

      if (f.statut === "Normale") moisData.normal += montant
      else if (f.statut === "Suspecte") {
        moisData.suspect += montant
        moisData.anomalies++
      }
      else if (f.statut === "Rejetee") {
        moisData.rejet += montant
        moisData.anomalies++
      }

      moisData.total = moisData.normal + moisData.suspect +
                       (inclureRejetees ? moisData.rejet : 0)
    })

    return mois
  }, [factures, inclureRejetees])

  // ═══════════ CAMEMBERT STATUTS ═══════════
  const donneesCamembert = useMemo(() => {
    const totaux = { Normale: 0, Suspecte: 0, Rejetee: 0 }
    factures.forEach(f => {
      const m = toNum(f.montant)
      if (totaux[f.statut] !== undefined) totaux[f.statut] += m
    })

    return [
      { label: "Normales",  value: totaux.Normale,  color: "#16A34A", unit: "DH" },
      { label: "Suspectes", value: totaux.Suspecte, color: "#D97706", unit: "DH" },
      { label: "Rejetées",  value: totaux.Rejetee,  color: "#DC2626", unit: "DH" },
    ]
  }, [factures])

  const totalGlobal = donneesCamembert.reduce((s, d) => s + d.value, 0)

  // ═══════════ ÉVOLUTION (NB FACTURES) ═══════════
  const donneesEvolution = donneesMensuelles.map(m => ({
    label: m.label,
    count: m.count,
  }))

  // ═══════════ NOUVEAU 1 : ÉVOLUTION TAUX D'ANOMALIE (%) ═══════════
  const donneesTauxAnomalie = donneesMensuelles.map(m => ({
    label: m.label,
    count: m.count > 0
      ? Math.round((m.anomalies / m.count) * 100)
      : 0,
  }))

  // ═══════════ NOUVEAU 2 : CAUSES DES ANOMALIES ═══════════
  const causesAnomalies = useMemo(() => {
    const causes = {
      ice_manquant: 0,
      signature_absente: 0,
      montant_eleve: 0,
      date_manquante: 0,
      fournisseur_inconnu: 0,
      tva_manquante: 0,
    }

    factures.forEach(f => {
      if (f.statut === "Normale") return // Ne compter que anomalies

      if (f.ice === "Non detecte") causes.ice_manquant++
      if (f.has_signature === 0 || f.has_signature === false)
        causes.signature_absente++
      if (toNum(f.montant) > 80000) causes.montant_eleve++
      if (f.date === "Non detecte") causes.date_manquante++
      if (f.fournisseur === "Non detecte") causes.fournisseur_inconnu++
      if (f.tva === "Non detecte") causes.tva_manquante++
    })

    return [
      { label: "ICE manquant",        value: causes.ice_manquant,        color: "#DC2626", unit: "cas" },
      { label: "Signature absente",   value: causes.signature_absente,   color: "#D97706", unit: "cas" },
      { label: "Montant élevé",       value: causes.montant_eleve,       color: "#F59E0B", unit: "cas" },
      { label: "Date manquante",      value: causes.date_manquante,      color: "#9333EA", unit: "cas" },
      { label: "Fournisseur inconnu", value: causes.fournisseur_inconnu, color: "#0EA5E9", unit: "cas" },
      { label: "TVA manquante",       value: causes.tva_manquante,       color: "#64748B", unit: "cas" },
    ].filter(c => c.value > 0)
  }, [factures])

  const totalCauses = causesAnomalies.reduce((s, c) => s + c.value, 0)

  // ═══════════ NOUVEAU 3 : SCORE DE RISQUE PAR FOURNISSEUR ═══════════
  const scoresRisque = useMemo(() => {
    const stats = {}

    factures.forEach(f => {
      if (!f.fournisseur || f.fournisseur === "Non detecte") return

      if (!stats[f.fournisseur]) {
        stats[f.fournisseur] = { total: 0, anomalies: 0, montantTotal: 0 }
      }

      stats[f.fournisseur].total++
      stats[f.fournisseur].montantTotal += toNum(f.montant)

      if (f.statut === "Suspecte" || f.statut === "Rejetee") {
        stats[f.fournisseur].anomalies++
      }
    })

    return Object.entries(stats)
      .map(([nom, s]) => ({
        nom,
        total: s.total,
        anomalies: s.anomalies,
        score: s.total > 0
          ? Math.round((s.anomalies / s.total) * 100)
          : 0,
      }))
      .filter(f => f.total >= 1) // Au moins 1 facture
      .sort((a, b) => b.score - a.score || b.total - a.total)
      .slice(0, 5)
  }, [factures])

  // ═══════════ TOP FOURNISSEURS ═══════════
  const fournisseurCounts = {}
  factures.forEach(f => {
    if (f.fournisseur && f.fournisseur !== "Non detecte") {
      fournisseurCounts[f.fournisseur] =
        (fournisseurCounts[f.fournisseur] || 0) + 1
    }
  })
  const topFournisseurs = Object.entries(fournisseurCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // Calculer le taux d'anomalie moyen
  const tauxAnomalieMoyen = factures.length > 0
    ? Math.round(
        (factures.filter(f => f.statut !== "Normale").length / factures.length) * 100
      )
    : 0

  return (
    <div>
      {/* ═══════════ EN-TÊTE ═══════════ */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700,
          color: "#0f172a", marginBottom: 4 }}>
          Analytics
        </h2>
        <p style={{ fontSize: 13, color: "#64748b" }}>
          Analyse graphique des flux de factures et tendances
        </p>
      </div>

      {/* ═══════════ GRAPHIQUE 1 : BARRES MENSUELLES ═══════════ */}
      <div style={{ marginBottom: 20 }}>
        <Card
          title="Montants par mois (DH)"
          subtitle="Répartition des montants cumulés selon le statut"
          action={
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              padding: "6px 12px",
              background: inclureRejetees ? "#FEF2F2" : "#F8FAFC",
              border: "0.5px solid",
              borderColor: inclureRejetees ? "#FECACA" : "#e2e8f0",
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 500,
              color: inclureRejetees ? "#DC2626" : "#64748b",
              transition: "all 0.15s",
            }}>
              <input
                type="checkbox"
                checked={inclureRejetees}
                onChange={e => setInclureRejetees(e.target.checked)}
                style={{ cursor: "pointer" }}
              />
              <span>Inclure factures rejetées</span>
            </label>
          }>
          <BarChartMonthly
            data={donneesMensuelles}
            inclureRejetees={inclureRejetees}
          />
        </Card>
      </div>

      {/* ═══════════ ROW 2 : CAMEMBERT + COURBE ═══════════ */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 14,
        marginBottom: 20,
      }}>
        <Card
          title="Répartition par statut"
          subtitle="Distribution des montants totaux">
          <PieChart data={donneesCamembert} total={totalGlobal} centerLabel="Total" />
        </Card>

        <Card
          title="Évolution du nombre de factures"
          subtitle="Tendance sur les 6 derniers mois">
          <AreaChart data={donneesEvolution} color="#185FA5" />
        </Card>
      </div>

      {/* ═══════════ NOUVEAU ROW 3 : TAUX ANOMALIE + CAUSES ═══════════ */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 14,
        marginBottom: 20,
      }}>
        <Card
          title="Évolution du taux d'anomalie (%)"
          subtitle={`Taux moyen actuel : ${tauxAnomalieMoyen}%`}>
          <AreaChart data={donneesTauxAnomalie} color="#DC2626" suffix="%" />
        </Card>

        <Card
          title="Causes des anomalies"
          subtitle={`${totalCauses} anomalie${totalCauses > 1 ? "s" : ""} détectée${totalCauses > 1 ? "s" : ""}`}>
          {causesAnomalies.length > 0 ? (
            <PieChart
              data={causesAnomalies}
              total={totalCauses}
              centerLabel="Anomalies"
            />
          ) : (
            <div style={{ textAlign: "center", padding: "3rem",
              color: "#94a3b8", fontSize: 13 }}>
              <i className="ti ti-shield-check"
                style={{ fontSize: 32, display: "block", marginBottom: 10,
                  color: "#16A34A" }} />
              Aucune anomalie détectée
            </div>
          )}
        </Card>
      </div>

      {/* ═══════════ NOUVEAU ROW 4 : SCORE RISQUE FOURNISSEUR ═══════════ */}
      <div style={{ marginBottom: 20 }}>
        <Card
          title="Score de risque par fournisseur"
          subtitle="Classement basé sur le taux d'anomalies par fournisseur"
          action={
            <span style={{
              fontSize: 11, color: "#DC2626",
              background: "#FEF2F2",
              padding: "4px 10px", borderRadius: 99,
              border: "0.5px solid #FECACA",
              fontWeight: 500,
            }}>
              <i className="ti ti-shield-exclamation" style={{ fontSize: 12 }} />
              {" "}Top 5 risques
            </span>
          }>
          <RiskScoreList data={scoresRisque} />
        </Card>
      </div>
    </div>
  )
}