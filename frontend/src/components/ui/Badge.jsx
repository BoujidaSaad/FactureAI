// src/components/ui/Badge.jsx
export default function Badge({ statut }) {
  const map = {
    Normale:  "badge-ok",
    Suspecte: "badge-warn",
    Rejetee:  "badge-err"
  }
  return (
    <span className={`badge ${map[statut] || "badge-ok"}`}>
      {statut === "Normale"  && "✅ "}
      {statut === "Suspecte" && "⚠️ "}
      {statut === "Rejetee"  && "❌ "}
      {statut}
    </span>
  )
}