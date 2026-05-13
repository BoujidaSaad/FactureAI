// src/components/layout/Topbar.jsx
const TITLES = {
  dashboard: "Dashboard",
  upload:    "Analyser une facture",
  factures:  "Toutes les factures",
  anomalies: "Anomalies détectées",
  stats:     "Statistiques"
}

export default function Topbar({ title }) {
  return (
    <div style={{
      padding: "12px 1.5rem",
      borderBottom: "1px solid #e9ecef",
      background: "#fff",
      display: "flex", alignItems: "center",
      justifyContent: "space-between"
    }}>
      <span style={{ fontSize: 16, fontWeight: 600 }}>
        {TITLES[title] || title}
      </span>
      <span style={{ fontSize: 12, color: "#6c757d" }}>
        FactureAI v1.0
      </span>
    </div>
  )
}