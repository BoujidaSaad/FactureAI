// src/pages/Dashboard.jsx
import { useState, useEffect } from "react"
import { getHistory, getStats } from "../api/api"
import Badge from "../components/ui/Badge"

export default function Dashboard() {
  const [stats,    setStats]    = useState(null)
  const [history,  setHistory]  = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getHistory()])
      .then(([s, h]) => {
        setStats(s.data)
        setHistory(h.data.slice(0, 5))
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <p style={{ color: "#6c757d" }}>Chargement...</p>
  )

  return (
    <div>
      <div className="kpis-grid">
        <div className="kpi-card">
          <span className="kpi-label">📄 Total factures</span>
          <span className="kpi-value">{stats?.total || 0}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">✅ Normales</span>
          <span className="kpi-value up">
            {stats?.normales || 0}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">⚠️ Suspectes</span>
          <span className="kpi-value warn">
            {stats?.suspectes || 0}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">📈 Taux normal</span>
          <span className="kpi-value">
            {stats?.total
              ? Math.round(stats.normales / stats.total * 100)
              : 0}%
          </span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Factures récentes</div>
        {history.length === 0 ? (
          <p style={{ color: "#6c757d", textAlign: "center",
            padding: "2rem" }}>
            Aucune facture analysée pour l'instant.<br />
            Va dans "Analyser" pour commencer !
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fournisseur</th>
                <th>Numéro</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {history.map(f => (
                <tr key={f.id}>
                  <td>{f.fournisseur}</td>
                  <td>{f.numero}</td>
                  <td>{f.montant} MAD</td>
                  <td>{f.date}</td>
                  <td><Badge statut={f.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}