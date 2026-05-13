// src/pages/Stats.jsx
import { useState, useEffect } from "react"
import { getStats, getHistory } from "../api/api"

export default function Stats() {
  const [stats,   setStats]   = useState(null)
  const [history, setHistory] = useState([])

  useEffect(() => {
    Promise.all([getStats(), getHistory()])
      .then(([s, h]) => {
        setStats(s.data)
        setHistory(h.data)
      })
  }, [])

  const totalMontant = history.reduce((sum, f) => {
    const n = parseFloat(
      (f.montant || "0").replace(/\s/g, "").replace(",", ".")
    )
    return sum + (isNaN(n) ? 0 : n)
  }, 0)

  return (
    <div>
      <div className="kpis-grid">
        <div className="kpi-card">
          <span className="kpi-label">Total analysées</span>
          <span className="kpi-value">{stats?.total || 0}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Taux anomalie</span>
          <span className="kpi-value warn">
            {stats?.total
              ? Math.round(
                  stats.suspectes / stats.total * 100
                )
              : 0}%
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Montant total</span>
          <span className="kpi-value">
            {Math.round(totalMontant).toLocaleString()} MAD
          </span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Répartition des statuts</div>
        {["Normale", "Suspecte", "Rejetee"].map(s => {
          const count = history.filter(
            f => f.statut === s
          ).length
          const pct = stats?.total
            ? Math.round(count / stats.total * 100) : 0
          const color = s === "Normale"  ? "#1D9E75"
                      : s === "Suspecte" ? "#EF9F27"
                      : "#E24B4A"
          return (
            <div key={s} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex",
                justifyContent: "space-between",
                fontSize: 13, marginBottom: 4 }}>
                <span>{s}</span>
                <span style={{ color: "#6c757d" }}>
                  {count} — {pct}%
                </span>
              </div>
              <div style={{ height: 8, background: "#e9ecef",
                borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`,
                  height: "100%", background: color,
                  borderRadius: 99 }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}