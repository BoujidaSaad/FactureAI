// src/components/layout/Sidebar.jsx
const NAV = [
  { id: "dashboard", label: "Dashboard",     icon: "🏠" },
  { id: "upload",    label: "Analyser",       icon: "📤" },
  { id: "factures",  label: "Factures",       icon: "📄" },
  { id: "anomalies", label: "Anomalies",      icon: "⚠️" },
  { id: "stats",     label: "Statistiques",   icon: "📊" },
]

export default function Sidebar({ currentPage, onNavigate }) {
  return (
    <div style={{
      width: 200, flexShrink: 0,
      borderRight: "1px solid #e9ecef",
      padding: "1rem 0",
      background: "#fff",
      display: "flex", flexDirection: "column"
    }}>
      <div style={{ padding: "0 1rem 1rem",
        borderBottom: "1px solid #e9ecef", marginBottom: 8 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>
          📋 FactureAI
        </div>
        <div style={{ fontSize: 12, color: "#6c757d" }}>
          Analyse intelligente
        </div>
      </div>

      {NAV.map(item => (
        <button key={item.id}
          onClick={() => onNavigate(item.id)}
          style={{
            display: "flex", alignItems: "center",
            gap: 10, padding: "9px 1rem",
            background: currentPage === item.id
              ? "#f0f7ff" : "transparent",
            color: currentPage === item.id
              ? "#185FA5" : "#495057",
            fontWeight: currentPage === item.id ? 600 : 400,
            border: "none", cursor: "pointer",
            fontSize: 13, textAlign: "left", width: "100%",
            borderLeft: currentPage === item.id
              ? "3px solid #185FA5" : "3px solid transparent"
          }}>
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  )
}