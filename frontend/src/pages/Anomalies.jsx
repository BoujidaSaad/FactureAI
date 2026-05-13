// src/pages/Anomalies.jsx
import { useState, useEffect } from "react"
import { getHistory } from "../api/api"
import Badge from "../components/ui/Badge"

export default function Anomalies() {
  const [anomalies, setAnomalies] = useState([])

  useEffect(() => {
    getHistory().then(r =>
      setAnomalies(
        r.data.filter(f => f.statut !== "Normale")
      )
    )
  }, [])

  return (
    <div>
      {anomalies.length === 0 ? (
        <div className="card" style={{ textAlign: "center",
          padding: "3rem" }}>
          <div style={{ fontSize: 40 }}>✅</div>
          <p style={{ marginTop: 12, color: "#6c757d" }}>
            Aucune anomalie détectée !
          </p>
        </div>
      ) : (
        anomalies.map(f => (
          <div className="card" key={f.id}
            style={{ borderColor: "#EF9F27" }}>
            <div className="card-title">
              <span>{f.fournisseur} — {f.numero}</span>
              <Badge statut={f.statut} />
            </div>
            <div className="fields-grid">
              <div className="field-box">
                <div className="field-label">Montant</div>
                <div className="field-value"
                  style={{ color: "#854F0B" }}>
                  {f.montant}
                </div>
              </div>
              <div className="field-box">
                <div className="field-label">Date</div>
                <div className="field-value">{f.date}</div>
              </div>
            </div>
            <div style={{ background: "#FAEEDA",
              borderRadius: 8, padding: "10px 14px",
              fontSize: 13, color: "#633806" }}>
              ⚠️ Score ML : {f.score_ml}
            </div>
          </div>
        ))
      )}
    </div>
  )
}