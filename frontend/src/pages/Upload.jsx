// src/pages/Upload.jsx
import { useState } from "react"
import { analyzeFacture } from "../api/api"
import { exportFacturePDF } from "../utils/exportPDF"

const STEPS = [
  { id:1, label:"Upload du fichier",       icon:"ti-upload"        },
  { id:2, label:"OCR — Lecture du texte",  icon:"ti-eye"           },
  { id:3, label:"NLP — Extraction champs", icon:"ti-brain"         },
  { id:4, label:"ML — Détection anomalie", icon:"ti-cpu"           },
  { id:5, label:"Sauvegarde résultat",     icon:"ti-device-floppy" },
]

const FIELD_LABELS = {
  fournisseur: "Fournisseur",
  numero:      "Numéro",
  date:        "Date",
  montant:     "Montant",
  tva:         "TVA",
  ice:         "ICE",
  devise:      "Devise",
}

function StatBadge({ statut }) {
  const map = {
    Normale:  { bg:"#E1F5EE", color:"#0F6E56",
      dot:"#1D9E75", icon:"ti-shield-check" },
    Suspecte: { bg:"#FFF3CD", color:"#856404",
      dot:"#D97706", icon:"ti-alert-triangle" },
    Rejetee:  { bg:"#FCEBEB", color:"#791F1F",
      dot:"#E24B4A", icon:"ti-shield-x" },
  }
  const s = map[statut] || map.Normale
  return (
    <span style={{
      background:s.bg, color:s.color,
      fontSize:13, fontWeight:500,
      padding:"6px 14px", borderRadius:99,
      display:"inline-flex", alignItems:"center", gap:7,
      border:`0.5px solid ${s.dot}40`,
    }}>
      <i className={`ti ${s.icon}`} aria-hidden="true"
         style={{ fontSize:15, color:s.dot }} />
      {statut}
    </span>
  )
}

export default function Upload() {
  const [result,      setResult]      = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [error,       setError]       = useState(null)
  const [drag,        setDrag]        = useState(false)
  const [elapsed,     setElapsed]     = useState(0)
  const [copied,      setCopied]      = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    setLoading(true); setError(null)
    setResult(null); setCurrentStep(1)
    const t0    = Date.now()
    const timer = setInterval(() =>
      setElapsed(Math.round((Date.now()-t0)/1000)), 1000)
    setTimeout(() => setCurrentStep(2), 600)
    try {
      const res = await analyzeFacture(file)
      setCurrentStep(3)
      await new Promise(r => setTimeout(r, 600))
      setCurrentStep(4)
      await new Promise(r => setTimeout(r, 400))
      setCurrentStep(5)
      await new Promise(r => setTimeout(r, 300))
      clearInterval(timer)
      setResult(res.data)
    } catch (e) {
      clearInterval(timer)
      setError("Erreur : vérifie que le backend tourne sur :8000")
    } finally {
      setLoading(false); setCurrentStep(0)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(result.fields, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── LOADING ──
  if (loading) return (
    <div style={{ maxWidth:500, margin:"2rem auto" }}>
      <div style={{
        background:"#fff", borderRadius:16,
        border:"0.5px solid #e2e8f0",
        padding:"28px",
        boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
      }}>
        <div style={{
          display:"flex", alignItems:"center", gap:12,
          marginBottom:24, paddingBottom:20,
          borderBottom:"0.5px solid #f1f5f9",
        }}>
          <div style={{
            width:44, height:44, borderRadius:12,
            background:"#EFF6FF",
            display:"flex", alignItems:"center",
            justifyContent:"center",
          }}>
            <i className="ti ti-loader-2" aria-hidden="true"
               style={{ fontSize:22, color:"#185FA5" }} />
          </div>
          <div>
            <div style={{ fontSize:15, fontWeight:500,
              color:"#0f172a", marginBottom:2 }}>
              Analyse en cours...
            </div>
            <div style={{ fontSize:12, color:"#94a3b8" }}>
              {elapsed}s écoulées
            </div>
          </div>
          <div style={{ marginLeft:"auto", fontSize:13,
            fontWeight:600, color:"#185FA5" }}>
            {Math.round((currentStep/5)*100)}%
          </div>
        </div>

        {STEPS.map(s => {
          const done   = currentStep > s.id
          const active = currentStep === s.id
          return (
            <div key={s.id} style={{
              display:"flex", alignItems:"center",
              gap:12, marginBottom:10,
              opacity: done||active ? 1 : 0.3,
              transition:"opacity 0.3s",
            }}>
              <div style={{
                width:36, height:36, borderRadius:10,
                background: done   ? "#E1F5EE"
                          : active ? "#EFF6FF"
                          : "#f8fafc",
                border:"0.5px solid",
                borderColor: done   ? "#86efac"
                           : active ? "#93C5FD"
                           : "#e2e8f0",
                display:"flex", alignItems:"center",
                justifyContent:"center", flexShrink:0,
                transition:"all 0.3s",
              }}>
                {done
                  ? <i className="ti ti-check" aria-hidden="true"
                       style={{ fontSize:16, color:"#16A34A" }} />
                  : <i className={`ti ${s.icon}`} aria-hidden="true"
                       style={{ fontSize:16,
                         color: active ? "#185FA5" : "#94a3b8" }} />
                }
              </div>
              <span style={{
                fontSize:13,
                fontWeight: active ? 500 : 400,
                color: done   ? "#16A34A"
                     : active ? "#185FA5"
                     : "#94a3b8",
              }}>
                {s.label}
                {active && s.id === 2 && " — patientez..."}
              </span>
            </div>
          )
        })}

        <div style={{ marginTop:20 }}>
          <div style={{ height:6, background:"#f1f5f9",
            borderRadius:99, overflow:"hidden" }}>
            <div style={{
              width:`${(currentStep/5)*100}%`,
              height:"100%",
              background:"linear-gradient(90deg,#185FA5,#60A5FA)",
              borderRadius:99, transition:"width 0.5s",
            }} />
          </div>
        </div>

        {currentStep === 2 && (
          <div style={{
            marginTop:16, background:"#EFF6FF",
            border:"0.5px solid #93C5FD",
            borderRadius:10, padding:"11px 14px",
            fontSize:12, color:"#1D4ED8",
            display:"flex", alignItems:"flex-start", gap:8,
          }}>
            <i className="ti ti-bulb" aria-hidden="true"
               style={{ fontSize:15, flexShrink:0, marginTop:1 }} />
            La première analyse prend 30-60 sec.
            Les suivantes seront plus rapides.
          </div>
        )}
      </div>
    </div>
  )

  // ── RÉSULTAT ──
  if (result) {
    // Séparer has_signature des autres champs
    const fields = { ...result.fields }
    const hasSignature = fields.has_signature ?? result.has_signature ?? 0
    delete fields.has_signature
    const sigOk = hasSignature === 1 || hasSignature === true

    return (
      <div style={{ maxWidth:680, margin:"0 auto" }}>
        <div style={{
          background:"#fff", borderRadius:16,
          border:"0.5px solid #e2e8f0",
          overflow:"hidden",
          boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
        }}>
          {/* Header */}
          <div style={{
            background: result.statut === "Normale"  ? "#F0FDF4"
                      : result.statut === "Suspecte" ? "#FFFBEB"
                      : "#FEF2F2",
            borderBottom:"0.5px solid",
            borderBottomColor: result.statut === "Normale"  ? "#BBF7D0"
                             : result.statut === "Suspecte" ? "#FDE68A"
                             : "#FECACA",
            padding:"20px 24px",
            display:"flex", alignItems:"center",
            justifyContent:"space-between",
          }}>
            <div style={{ display:"flex",
              alignItems:"center", gap:12 }}>
              <div style={{
                width:46, height:46, borderRadius:12,
                background: result.statut === "Normale"  ? "#16A34A"
                          : result.statut === "Suspecte" ? "#D97706"
                          : "#DC2626",
                display:"flex", alignItems:"center",
                justifyContent:"center",
              }}>
                <i className={`ti ${
                  result.statut === "Normale"  ? "ti-shield-check"
                  : result.statut === "Suspecte" ? "ti-alert-triangle"
                  : "ti-shield-x"
                }`} aria-hidden="true"
                  style={{ fontSize:22, color:"white" }} />
              </div>
              <div>
                <div style={{ fontSize:16, fontWeight:500,
                  color:"#0f172a" }}>
                  Analyse terminée
                </div>
                <div style={{ fontSize:12, color:"#64748b", marginTop:2 }}>
                  {result.temps_sec}s •
                  Confiance OCR {result.ocr_conf}%
                </div>
              </div>
            </div>
            <StatBadge statut={result.statut} />
          </div>

          <div style={{ padding:"22px 24px" }}>

            {/* Champs extraits */}
            <div style={{ fontSize:11, fontWeight:500,
              color:"#94a3b8", textTransform:"uppercase",
              letterSpacing:"0.07em", marginBottom:12 }}>
              Champs extraits
            </div>
            <div style={{ display:"grid",
              gridTemplateColumns:"1fr 1fr 1fr",
              gap:8, marginBottom:12 }}>
              {Object.entries(fields).map(([k, v]) => (
                <div key={k} style={{
                  background: v === "Non detecte" ? "#f8fafc" : "#F0FDF4",
                  borderRadius:10, border:"0.5px solid",
                  borderColor: v === "Non detecte" ? "#e2e8f0" : "#86efac",
                  padding:"10px 12px",
                }}>
                  <div style={{ fontSize:10, color:"#94a3b8",
                    textTransform:"uppercase",
                    letterSpacing:"0.06em", marginBottom:4 }}>
                    {FIELD_LABELS[k] || k}
                  </div>
                  <div style={{ fontSize:13, fontWeight:500,
                    color: v === "Non detecte" ? "#94a3b8" : "#0f172a",
                    overflow:"hidden", textOverflow:"ellipsis",
                    whiteSpace:"nowrap" }}>
                    {v === "Non detecte" ? "—" : v}
                  </div>
                </div>
              ))}
            </div>

            {/* ── CASE SIGNATURE / CACHET — bien visible ── */}
            <div style={{
              background: sigOk ? "#F0FDF4" : "#FEF2F2",
              borderRadius:12, border:"1px solid",
              borderColor: sigOk ? "#86EFAC" : "#FCA5A5",
              padding:"16px 18px",
              marginBottom:20,
              display:"flex", alignItems:"center", gap:14,
              boxShadow: sigOk
                ? "0 2px 8px rgba(22,163,74,0.08)"
                : "0 2px 8px rgba(220,38,38,0.08)",
            }}>
              <div style={{
                width:48, height:48, borderRadius:12,
                background: sigOk ? "#DCFCE7" : "#FEE2E2",
                border:"1px solid",
                borderColor: sigOk ? "#86EFAC" : "#FCA5A5",
                display:"flex", alignItems:"center",
                justifyContent:"center", flexShrink:0,
              }}>
                <i className={`ti ${sigOk ? "ti-stamp" : "ti-stamp-off"}`}
                   aria-hidden="true"
                   style={{ fontSize:24,
                     color: sigOk ? "#16A34A" : "#DC2626" }} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:11, color:"#94a3b8",
                  textTransform:"uppercase",
                  letterSpacing:"0.07em", marginBottom:4,
                  fontWeight:600 }}>
                  Signature / Cachet
                </div>
                <div style={{
                  fontSize:15, fontWeight:600,
                  color: sigOk ? "#14532D" : "#7F1D1D",
                  display:"flex", alignItems:"center", gap:8,
                  marginBottom:3,
                }}>
                  {sigOk ? "Présent" : "Manquant"}
                  <span style={{
                    fontSize:11, fontWeight:600,
                    color: sigOk ? "#16A34A" : "#DC2626",
                    background: sigOk ? "#DCFCE7" : "#FEE2E2",
                    padding:"3px 9px", borderRadius:99,
                    border:`0.5px solid ${sigOk ? "#86EFAC" : "#FCA5A5"}`,
                    display:"inline-flex", alignItems:"center", gap:4,
                  }}>
                    <i className={`ti ${sigOk ? "ti-check" : "ti-x"}`}
                       style={{ fontSize:11 }} />
                    {sigOk ? "Détecté" : "Non détecté"}
                  </span>
                </div>
                <div style={{
                  fontSize:12.5, color:"#64748b",
                  lineHeight:1.4,
                }}>
                  {sigOk
                    ? "Signature, cachet ou mention de validation détectée sur la facture"
                    : "Aucune signature ou cachet trouvé — vérification recommandée"}
                </div>
              </div>
            </div>

            {/* Analyse ML */}
            <div style={{
              background: result.statut === "Normale" ? "#F0FDF4" : "#FFFBEB",
              border:"0.5px solid",
              borderColor: result.statut === "Normale" ? "#86efac" : "#FDE68A",
              borderRadius:10, padding:"14px 16px",
              marginBottom:20,
              display:"flex", gap:12,
            }}>
              <div style={{
                width:36, height:36, borderRadius:9,
                background: result.statut === "Normale" ? "#DCFCE7" : "#FEF3C7",
                display:"flex", alignItems:"center",
                justifyContent:"center", flexShrink:0,
              }}>
                <i className={`ti ${
                  result.statut === "Normale"
                    ? "ti-shield-check" : "ti-alert-triangle"
                }`} aria-hidden="true"
                  style={{ fontSize:18,
                    color: result.statut === "Normale" ? "#16A34A" : "#D97706" }} />
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:500,
                  color: result.statut === "Normale" ? "#14532D" : "#78350F",
                  marginBottom:4 }}>
                  Analyse ML
                </div>
                <div style={{ fontSize:13, lineHeight:1.6,
                  color: result.statut === "Normale" ? "#166534" : "#92400E" }}>
                  {result.raison_ml}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display:"flex", gap:8,
              paddingTop:16, borderTop:"0.5px solid #f1f5f9",
              flexWrap:"wrap" }}>

              <button onClick={() => setResult(null)}
                style={{ display:"flex", alignItems:"center", gap:6,
                  background:"#f8fafc", border:"0.5px solid #e2e8f0",
                  color:"#475057", padding:"9px 16px",
                  borderRadius:9, fontSize:13, cursor:"pointer",
                  fontWeight:500 }}>
                <i className="ti ti-arrow-left" aria-hidden="true"
                   style={{ fontSize:14 }} />
                Analyser une autre
              </button>

              <button onClick={handleCopy}
                style={{ display:"flex", alignItems:"center", gap:6,
                  background:"#f8fafc", border:"0.5px solid #e2e8f0",
                  color: copied ? "#16A34A" : "#475057",
                  padding:"9px 16px",
                  borderRadius:9, fontSize:13, cursor:"pointer",
                  fontWeight:500 }}>
                <i className={`ti ${copied ? "ti-check" : "ti-copy"}`}
                   aria-hidden="true"
                   style={{ fontSize:14 }} />
                {copied ? "Copié !" : "Copier JSON"}
              </button>

              <button
                onClick={() => exportFacturePDF(result)}
                style={{ display:"flex", alignItems:"center", gap:6,
                  background:"#185FA5", color:"white",
                  border:"none", padding:"9px 16px",
                  borderRadius:9, fontSize:13, cursor:"pointer",
                  fontWeight:500,
                  boxShadow:"0 2px 8px rgba(24,95,165,0.25)",
                  marginLeft:"auto" }}>
                <i className="ti ti-file-download" aria-hidden="true"
                   style={{ fontSize:14 }} />
                Télécharger PDF
              </button>

            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── ZONE UPLOAD ──
  return (
    <div style={{ maxWidth:520, margin:"0 auto" }}>

      {error && (
        <div style={{ background:"#FEF2F2", color:"#7F1D1D",
          padding:"12px 16px", borderRadius:10, marginBottom:16,
          fontSize:13, display:"flex", alignItems:"center", gap:8,
          border:"0.5px solid #FECACA" }}>
          <i className="ti ti-alert-circle" aria-hidden="true"
             style={{ fontSize:16, flexShrink:0 }} />
          {error}
        </div>
      )}

      <div
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => {
          e.preventDefault(); setDrag(false)
          handleFile(e.dataTransfer.files[0])
        }}
        onClick={() => document.getElementById("fileInput").click()}
        style={{
          border:`2px dashed ${drag ? "#185FA5" : "#CBD5E1"}`,
          borderRadius:16, padding:"3.5rem 2rem",
          textAlign:"center", cursor:"pointer",
          background: drag ? "#EFF6FF" : "#ffffff",
          transition:"all 0.15s",
          boxShadow:"0 1px 4px rgba(0,0,0,0.04)",
        }}>

        <div style={{
          width:72, height:72, borderRadius:18,
          background: drag ? "#185FA5" : "#F8FAFC",
          border:"0.5px solid",
          borderColor: drag ? "#185FA5" : "#E2E8F0",
          display:"flex", alignItems:"center",
          justifyContent:"center",
          margin:"0 auto 18px",
          transition:"all 0.15s",
        }}>
          <i className="ti ti-cloud-upload" aria-hidden="true"
             style={{ fontSize:32,
               color: drag ? "white" : "#94a3b8" }} />
        </div>

        <div style={{ fontSize:17, fontWeight:500,
          color:"#0f172a", marginBottom:6 }}>
          Déposer une facture ici
        </div>
        <div style={{ fontSize:13, color:"#64748b", marginBottom:22 }}>
          ou cliquer pour choisir un fichier
        </div>

        <button
          onClick={e => {
            e.stopPropagation()
            document.getElementById("fileInput").click()
          }}
          style={{
            background:"#185FA5", color:"white",
            border:"none", padding:"11px 28px",
            borderRadius:10, fontSize:13, fontWeight:500,
            cursor:"pointer", display:"inline-flex",
            alignItems:"center", gap:8,
            boxShadow:"0 2px 8px rgba(24,95,165,0.25)",
          }}>
          <i className="ti ti-upload" aria-hidden="true"
             style={{ fontSize:15 }} />
          Choisir un fichier
        </button>

        <input id="fileInput" type="file" hidden
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={e => handleFile(e.target.files[0])}
        />
      </div>

      <div style={{ display:"flex", gap:8,
        justifyContent:"center", marginTop:14 }}>
        {[
          { ext:"PDF", icon:"ti-file-type-pdf",
            color:"#DC2626", bg:"#FEF2F2" },
          { ext:"JPG", icon:"ti-photo",
            color:"#D97706", bg:"#FFFBEB" },
          { ext:"PNG", icon:"ti-photo",
            color:"#185FA5", bg:"#EFF6FF" },
          { ext:"Max 10 MB", icon:"ti-info-circle",
            color:"#64748b", bg:"#F8FAFC" },
        ].map(f => (
          <div key={f.ext} style={{
            display:"flex", alignItems:"center", gap:5,
            background:f.bg, border:"0.5px solid #e2e8f0",
            borderRadius:8, padding:"5px 11px",
            fontSize:12, color:"#64748b",
          }}>
            <i className={`ti ${f.icon}`} aria-hidden="true"
               style={{ fontSize:14, color:f.color }} />
            {f.ext}
          </div>
        ))}
      </div>

    </div>
  )
}