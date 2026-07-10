// src/pages/Anomalies.jsx
import { useState, useEffect } from "react"
import { getHistory } from "../api/api"
import axios from "axios"

const BASE = "http://127.0.0.1:8000"

function StatBadge({ statut }) {
  const map = {
    Suspecte: { bg:"#FAEEDA", color:"#854F0B",
      dot:"#EF9F27" },
    Rejetee:  { bg:"#FCEBEB", color:"#791F1F",
      dot:"#E24B4A" },
  }
  const s = map[statut] || map.Suspecte
  return (
    <span style={{
      background:s.bg, color:s.color,
      fontSize:11, fontWeight:500,
      padding:"3px 9px", borderRadius:99,
      display:"inline-flex", alignItems:"center", gap:4,
    }}>
      <span style={{
        width:6, height:6,
        borderRadius:"50%", background:s.dot,
      }} />
      {statut}
    </span>
  )
}

export default function Anomalies({ onNavigate }) {
  const [anomalies, setAnomalies] = useState([])
  const [selected,  setSelected]  = useState(null)

  useEffect(() => {
    getHistory().then(r =>
      setAnomalies(
        r.data.filter(f => f.statut !== "Normale")
      )
    )
  }, [])

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer ?")) return
    await axios.delete(`${BASE}/factures/${id}`)
    setAnomalies(prev => prev.filter(f => f.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  const getRaisons = (f) => {
    const r = []
    if (f.fournisseur === "Non detecte")
      r.push({ txt:"Fournisseur non identifié",
        icon:"ti-building-off", color:"#EF9F27" })
    if (f.montant === "Non detecte")
      r.push({ txt:"Montant illisible",
        icon:"ti-cash-off", color:"#E24B4A" })
    if (f.date === "Non detecte")
      r.push({ txt:"Date manquante",
        icon:"ti-calendar-off", color:"#EF9F27" })
    if (f.confiance < 60)
      r.push({ txt:`OCR faible (${f.confiance}%)`,
        icon:"ti-eye-off", color:"#E24B4A" })
    const m = parseFloat((f.montant||"0")
      .replace(/\s/g,"").replace(",","."))
    if (m > 80000)
      r.push({ txt:`Montant élevé (${f.montant})`,
        icon:"ti-trending-up", color:"#EF9F27" })
    if (r.length === 0)
      r.push({ txt:"Anomalie détectée par ML",
        icon:"ti-cpu", color:"#EF9F27" })
    return r
  }

  if (anomalies.length === 0) return (
    <div style={{
      background:"#fff", borderRadius:14,
      border:"0.5px solid #e2e8f0",
      padding:"4rem", textAlign:"center",
    }}>
      <div style={{
        width:64, height:64, borderRadius:16,
        background:"#E1F5EE",
        display:"flex", alignItems:"center",
        justifyContent:"center",
        margin:"0 auto 16px",
      }}>
        <i className="ti ti-shield-check"
           aria-hidden="true"
           style={{ fontSize:28, color:"#1D9E75" }} />
      </div>
      <div style={{
        fontSize:16, fontWeight:500,
        color:"#0f172a", marginBottom:6,
      }}>
        Aucune anomalie détectée
      </div>
      <div style={{ fontSize:13, color:"#64748b",
        marginBottom:20 }}>
        Toutes vos factures sont conformes.
      </div>
      <button
        onClick={() => onNavigate?.("upload")}
        style={{
          background:"#185FA5", color:"#B5D4F4",
          border:"none", padding:"10px 20px",
          borderRadius:9, fontSize:13,
          fontWeight:500, cursor:"pointer",
          display:"inline-flex",
          alignItems:"center", gap:7,
        }}>
        <i className="ti ti-upload"
           aria-hidden="true"
           style={{ fontSize:15 }} />
        Analyser une facture
      </button>
    </div>
  )

  return (
    <div>
      {/* ── Alerte bannière ── */}
      <div style={{
        background:"#3b2200",
        border:"0.5px solid #854F0B",
        borderRadius:12,
        padding:"14px 18px",
        marginBottom:16,
        display:"flex", alignItems:"center", gap:12,
      }}>
        <div style={{
          width:36, height:36, borderRadius:9,
          background:"#FAEEDA",
          display:"flex", alignItems:"center",
          justifyContent:"center", flexShrink:0,
        }}>
          <i className="ti ti-alert-triangle"
             aria-hidden="true"
             style={{ fontSize:18, color:"#854F0B" }} />
        </div>
        <div>
          <div style={{
            fontSize:14, fontWeight:500, color:"#FCD34D",
          }}>
            {anomalies.length} anomalie(s) détectée(s)
          </div>
          <div style={{
            fontSize:12, color:"#92400E", marginTop:2,
          }}>
            Vérifiez ces factures avant tout paiement
          </div>
        </div>
        <span style={{
          marginLeft:"auto",
          background:"#FAEEDA", color:"#92400E",
          fontSize:11, fontWeight:500,
          padding:"4px 10px", borderRadius:99,
        }}>
          Action requise
        </span>
      </div>

      {/* ── Liste anomalies ── */}
      <div style={{
        display:"flex", flexDirection:"column", gap:12,
      }}>
        {anomalies.map(f => (
          <div
            key={f.id}
            onClick={() => setSelected(
              selected?.id === f.id ? null : f
            )}
            style={{
              background:"#fff",
              borderRadius:12,
              border:"0.5px solid",
              borderColor: selected?.id === f.id
                ? (f.statut === "Suspecte"
                    ? "#EF9F27" : "#E24B4A")
                : "#e2e8f0",
              cursor:"pointer",
              overflow:"hidden",
              borderLeft:"4px solid",
              borderLeftColor: f.statut === "Suspecte"
                ? "#EF9F27" : "#E24B4A",
              transition:"all 0.1s",
            }}>

            {/* Header card */}
            <div style={{
              padding:"14px 16px",
              display:"flex", alignItems:"center",
              gap:12,
            }}>
              <div style={{
                width:40, height:48, borderRadius:8,
                background: f.statut === "Suspecte"
                  ? "#FAEEDA" : "#FCEBEB",
                border:"0.5px solid",
                borderColor: f.statut === "Suspecte"
                  ? "#EF9F27" : "#E24B4A",
                display:"flex", alignItems:"center",
                justifyContent:"center", flexShrink:0,
              }}>
                <i className="ti ti-file-invoice"
                   aria-hidden="true"
                   style={{
                     fontSize:20,
                     color: f.statut === "Suspecte"
                       ? "#854F0B" : "#791F1F",
                   }} />
              </div>

              <div style={{ flex:1, minWidth:0 }}>
                <div style={{
                  fontSize:14, fontWeight:500,
                  color:"#0f172a",
                  overflow:"hidden",
                  textOverflow:"ellipsis",
                  whiteSpace:"nowrap",
                }}>
                  {f.fournisseur === "Non detecte"
                    ? "Fournisseur inconnu"
                    : f.fournisseur}
                </div>
                <div style={{
                  fontSize:12, color:"#64748b",
                  marginTop:2,
                }}>
                  {f.numero !== "Non detecte"
                    ? f.numero : "N° inconnu"} •{" "}
                  {f.date !== "Non detecte"
                    ? f.date : "date inconnue"}
                </div>
              </div>

              <div style={{
                display:"flex",
                alignItems:"center", gap:8,
              }}>
                <div style={{
                  textAlign:"right",
                }}>
                  <div style={{
                    fontSize:15, fontWeight:500,
                    color: f.statut === "Suspecte"
                      ? "#854F0B" : "#791F1F",
                  }}>
                    {f.montant !== "Non detecte"
                      ? f.montant : "—"}
                  </div>
                  <div style={{
                    fontSize:11, color:"#94a3b8",
                  }}>
                    OCR {f.confiance}%
                  </div>
                </div>
                <StatBadge statut={f.statut} />
                <i className={`ti ${
                  selected?.id === f.id
                    ? "ti-chevron-up"
                    : "ti-chevron-down"
                }`} aria-hidden="true"
                  style={{
                    fontSize:16, color:"#94a3b8",
                  }} />
              </div>
            </div>

            {/* Détail expandable */}
            {selected?.id === f.id && (
              <div style={{
                borderTop:"0.5px solid #f1f5f9",
                padding:"14px 16px",
                background:"#fafafa",
              }}>
                {/* Raisons */}
                <div style={{
                  fontSize:11, fontWeight:500,
                  color:"#94a3b8",
                  textTransform:"uppercase",
                  letterSpacing:"0.07em",
                  marginBottom:10,
                }}>
                  Raisons détectées
                </div>
                <div style={{
                  display:"flex", flexDirection:"column",
                  gap:6, marginBottom:14,
                }}>
                  {getRaisons(f).map((r, i) => (
                    <div key={i} style={{
                      display:"flex", alignItems:"center",
                      gap:8, padding:"7px 10px",
                      borderRadius:8,
                      background: f.statut === "Suspecte"
                        ? "#FAEEDA" : "#FCEBEB",
                      fontSize:12,
                      color: f.statut === "Suspecte"
                        ? "#633806" : "#791F1F",
                    }}>
                      <i className={`ti ${r.icon}`}
                         aria-hidden="true"
                         style={{
                           fontSize:15, flexShrink:0,
                           color:r.color,
                         }} />
                      {r.txt}
                    </div>
                  ))}
                </div>

                {/* Score ML */}
                <div style={{
                  display:"flex", alignItems:"center",
                  gap:10, marginBottom:14,
                  fontSize:12,
                }}>
                  <span style={{ color:"#64748b" }}>
                    Score ML :
                  </span>
                  <div style={{
                    flex:1, height:6,
                    background:"#e9ecef",
                    borderRadius:99, overflow:"hidden",
                  }}>
                    <div style={{
                      width:`${Math.round(
                        (f.score_ml||0)*100
                      )}%`,
                      height:"100%", borderRadius:99,
                      background: f.statut === "Suspecte"
                        ? "#EF9F27" : "#E24B4A",
                    }} />
                  </div>
                  <span style={{
                    fontWeight:500,
                    color: f.statut === "Suspecte"
                      ? "#854F0B" : "#791F1F",
                  }}>
                    {Math.round((f.score_ml||0)*100)}%
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display:"flex", gap:8 }}>
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      supprimer(f.id)
                    }}
                    style={{
                      display:"flex", alignItems:"center",
                      gap:5,
                      background:"transparent",
                      border:"0.5px solid #F09595",
                      color:"#A32D2D",
                      padding:"7px 12px", borderRadius:8,
                      fontSize:12, cursor:"pointer",
                    }}>
                    <i className="ti ti-trash"
                       aria-hidden="true"
                       style={{ fontSize:13 }} />
                    Rejeter définitivement
                  </button>
                  <button
                    onClick={e => e.stopPropagation()}
                    style={{
                      display:"flex", alignItems:"center",
                      gap:5,
                      background:"transparent",
                      border:"0.5px solid #e2e8f0",
                      color:"#64748b",
                      padding:"7px 12px", borderRadius:8,
                      fontSize:12, cursor:"pointer",
                    }}>
                    <i className="ti ti-check"
                       aria-hidden="true"
                       style={{ fontSize:13 }} />
                    Valider malgré tout
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}