// src/pages/Upload.jsx
import { useState } from "react"
import { analyzeFacture } from "../api/api"
import Badge from "../components/ui/Badge"

export default function Upload() {
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [drag,    setDrag]    = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await analyzeFacture(file)
      setResult(res.data)
    } catch (e) {
      setError("Erreur lors de l'analyse. Vérifie que le backend tourne.")
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    handleFile(e.dataTransfer.files[0])
  }

  if (loading) return (
    <div style={{ textAlign: "center", padding: "4rem" }}>
      <div style={{ fontSize: 40 }}>⏳</div>
      <p style={{ marginTop: 12, color: "#6c757d" }}>
        Analyse en cours... OCR + NLP + ML
      </p>
    </div>
  )

  return (
    <div>
      {!result && (
        <div className={`upload-zone ${drag ? "drag" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() =>
            document.getElementById("fileInput").click()
          }>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📤</div>
          <div style={{ fontSize: 16, fontWeight: 600,
            marginBottom: 8 }}>
            Déposer une facture ici
          </div>
          <div style={{ color: "#6c757d", marginBottom: 16 }}>
            PDF, JPG, PNG — max 10 MB
          </div>
          <button className="btn-primary">
            Choisir un fichier
          </button>
          <input id="fileInput" type="file" hidden
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      )}

      {error && (
        <div style={{ background: "#FCEBEB", color: "#791F1F",
          padding: "12px 16px", borderRadius: 8,
          marginBottom: 16 }}>
          ❌ {error}
        </div>
      )}

      {result && (
        <div>
          <div className="card">
            <div className="card-title">
              <span>Facture analysée</span>
              <Badge statut={result.statut} />
            </div>

            <div className="fields-grid">
              {Object.entries(result.fields).map(([k, v]) => (
                <div className="field-box" key={k}>
                  <div className="field-label">{k}</div>
                  <div className="field-value">{v}</div>
                </div>
              ))}
            </div>

            {result.raison_ml && result.statut !== "Normale" && (
              <div style={{ background: "#FAEEDA",
                border: "1px solid #EF9F27",
                borderRadius: 8, padding: "10px 14px",
                fontSize: 13, color: "#633806",
                marginBottom: 12 }}>
                ⚠️ <strong>Anomalie ML :</strong> {result.raison_ml}
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>
                Confiance OCR : {result.ocr_conf}%
              </div>
              {Object.entries(result.confiances).map(([k, v]) => (
                <div className="conf-row" key={k}>
                  <span className="conf-label">{k}</span>
                  <div className="conf-track">
                    <div className="conf-fill" style={{
                      width: `${v}%`,
                      background: v > 90 ? "#1D9E75"
                                : v > 70 ? "#EF9F27"
                                : "#E24B4A"
                    }} />
                  </div>
                  <span className="conf-pct">{v}%</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-outline"
                onClick={() => setResult(null)}>
                ↩ Analyser une autre
              </button>
              <button className="btn-outline"
                onClick={() =>
                  navigator.clipboard.writeText(
                    JSON.stringify(result.fields, null, 2)
                  )
                }>
                📋 Copier JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}