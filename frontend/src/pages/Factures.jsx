// src/pages/Factures.jsx
import { useState, useEffect } from "react"
import { getHistory } from "../api/api"
import axios from "axios"

const BASE = "http://127.0.0.1:8000"
const PAGE_SIZE = 5

// ═══════════ COMPOSANTS ═══════════
function StatBadge({ statut }) {
  const map = {
    Normale:  { bg:"#E1F5EE", color:"#0F6E56", dot:"#1D9E75" },
    Suspecte: { bg:"#FFF3CD", color:"#856404", dot:"#D97706" },
    Rejetee:  { bg:"#FCEBEB", color:"#791F1F", dot:"#E24B4A" },
  }
  const s = map[statut] || map.Normale
  return (
    <span style={{
      background:s.bg, color:s.color,
      fontSize:11, fontWeight:600,
      padding:"4px 10px", borderRadius:99,
      display:"inline-flex", alignItems:"center", gap:5,
    }}>
      <span style={{ width:6, height:6,
        borderRadius:"50%", background:s.dot }} />
      {statut}
    </span>
  )
}

function SignatureBadge({ value }) {
  const ok = value === 1 || value === true
  return (
    <span title={ok ? "Signature/cachet présent" : "Signature/cachet manquant"}
      style={{
        display:"inline-flex", alignItems:"center",
        justifyContent:"center",
        width:24, height:24, borderRadius:6,
        background: ok ? "#E1F5EE" : "#FCEBEB",
        border:`0.5px solid ${ok ? "#86EFAC" : "#FCA5A5"}`,
        flexShrink:0,
      }}>
      <i className={`ti ${ok ? "ti-stamp" : "ti-stamp-off"}`}
         aria-hidden="true"
         style={{ fontSize:13, color: ok ? "#16A34A" : "#DC2626" }} />
    </span>
  )
}

function FacIco({ statut }) {
  const map = {
    Normale:  { bg:"#E1F5EE", border:"#5DCAA5", icon:"#0F6E56" },
    Suspecte: { bg:"#FFF3CD", border:"#D97706", icon:"#856404" },
    Rejetee:  { bg:"#FCEBEB", border:"#E24B4A", icon:"#791F1F" },
  }
  const c = map[statut] || map.Normale
  return (
    <div style={{
      width:34, height:40, borderRadius:7,
      background:c.bg, border:`0.5px solid ${c.border}`,
      display:"flex", alignItems:"center",
      justifyContent:"center", flexShrink:0,
    }}>
      <i className="ti ti-file-invoice" aria-hidden="true"
         style={{ fontSize:17, color:c.icon }} />
    </div>
  )
}

// ── Aperçu Facture (PDF/Image) ──
function FactureViewer({ filename }) {
  if (!filename) {
    return (
      <div style={{
        background:"#F8FAFC",
        border:"1px dashed #CBD5E1",
        borderRadius:12,
        padding:"5rem 1rem",
        textAlign:"center",
        color:"#94a3b8",
        height:"100%",
        display:"flex",
        flexDirection:"column",
        alignItems:"center",
        justifyContent:"center",
      }}>
        <i className="ti ti-file-off" aria-hidden="true"
           style={{ fontSize:40, marginBottom:12 }} />
        <div style={{ fontSize:14, fontWeight:500 }}>
          Document non disponible
        </div>
      </div>
    )
  }

  const url = `${BASE}/image/${filename}`
  const ext = filename.split('.').pop().toLowerCase()
  const isPdf = ext === "pdf"

  return (
    <div style={{
      background:"#fff",
      borderRadius:12,
      border:"1px solid #e2e8f0",
      overflow:"hidden",
      boxShadow:"0 2px 8px rgba(15,23,42,0.05)",
      height:"100%",
      display:"flex",
      flexDirection:"column",
    }}>
      {/* Toolbar */}
      <div style={{
        background:"#F8FAFC",
        borderBottom:"1px solid #e2e8f0",
        padding:"12px 16px",
        display:"flex", alignItems:"center",
        justifyContent:"space-between",
        flexShrink:0,
      }}>
        <div style={{
          display:"flex", alignItems:"center", gap:8,
          fontSize:13, color:"#0f172a", fontWeight:600,
        }}>
          <div style={{
            width:28, height:28, borderRadius:7,
            background: isPdf ? "#FEE2E2" : "#DBEAFE",
            display:"flex", alignItems:"center",
            justifyContent:"center",
          }}>
            <i className={`ti ${isPdf ? "ti-file-type-pdf" : "ti-photo"}`}
               style={{ fontSize:15,
                 color: isPdf ? "#DC2626" : "#185FA5" }} />
          </div>
          <span>Document original</span>
          <span style={{
            fontSize:11, color:"#94a3b8", fontWeight:500,
            background:"#F1F5F9", padding:"2px 8px",
            borderRadius:99, marginLeft:4,
          }}>
            {ext.toUpperCase()}
          </span>
        </div>

        <a href={url} target="_blank" rel="noopener noreferrer"
          style={{
            display:"flex", alignItems:"center", gap:5,
            fontSize:12, color:"#185FA5",
            textDecoration:"none", fontWeight:600,
            padding:"6px 12px",
            background:"#EFF6FF",
            borderRadius:7,
            border:"0.5px solid #BFDBFE",
            transition:"all 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#DBEAFE"}
          onMouseLeave={e => e.currentTarget.style.background = "#EFF6FF"}>
          <i className="ti ti-external-link"
             style={{ fontSize:13 }} />
          Plein écran
        </a>
      </div>

      {/* Contenu */}
      <div style={{ flex:1, background:"#F1F5F9", overflow:"hidden" }}>
        {isPdf ? (
          <iframe
            src={`${url}#toolbar=0&navpanes=0&view=FitH`}
            title="Facture PDF"
            style={{
              width:"100%",
              height:"100%",
              minHeight:700,
              border:"none",
              display:"block",
              background:"#fff",
            }}
          />
        ) : (
          <div style={{
            width:"100%",
            height:"100%",
            minHeight:700,
            overflow:"auto",
            padding:16,
            display:"flex",
            justifyContent:"center",
          }}>
            <img src={url} alt="Facture"
              style={{
                maxWidth:"100%",
                height:"auto",
                display:"block",
                borderRadius:8,
                boxShadow:"0 4px 12px rgba(0,0,0,0.08)",
              }} />
          </div>
        )}
      </div>
    </div>
  )
}

const FILTRES = [
  { val:"",         label:"Toutes",    icon:"ti-files"           },
  { val:"Normale",  label:"Normales",  icon:"ti-shield-check"    },
  { val:"Suspecte", label:"Suspectes", icon:"ti-alert-triangle"  },
  { val:"Rejetee",  label:"Rejetées",  icon:"ti-x"               },
]

// ═══════════ MAIN ═══════════
export default function Factures() {
  const [factures, setFactures] = useState([])
  const [filtre,   setFiltre]   = useState("")
  const [selected, setSelected] = useState(null)
  const [search,   setSearch]   = useState("")
  const [visible,  setVisible]  = useState(PAGE_SIZE)

  const charger = () =>
    getHistory().then(r => setFactures(r.data))

  useEffect(() => { charger() }, [])
  useEffect(() => { setVisible(PAGE_SIZE) }, [filtre, search])

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette facture ?")) return
    await axios.delete(`${BASE}/factures/${id}`)
    if (selected?.id === id) setSelected(null)
    charger()
  }

  const supprimerTout = async () => {
    if (!window.confirm("Supprimer TOUTES les factures ?")) return
    await axios.delete(`${BASE}/factures`)
    setSelected(null); charger()
  }

  const filtered = factures.filter(f => {
    const matchFiltre = !filtre || f.statut === filtre
    const matchSearch = !search ||
      f.fournisseur?.toLowerCase().includes(search.toLowerCase()) ||
      f.numero?.toLowerCase().includes(search.toLowerCase())
    return matchFiltre && matchSearch
  })

  const displayed = filtered.slice(0, visible)
  const hasMore   = visible < filtered.length
  const remaining = filtered.length - visible

  const getCriteria = (f) => [
    { label:"Fournisseur identifié", ok: f.fournisseur !== "Non detecte" },
    { label:"Numéro de facture",     ok: f.numero      !== "Non detecte" },
    { label:"Date présente",         ok: f.date        !== "Non detecte" },
    { label:"Montant détecté",       ok: f.montant     !== "Non detecte" },
    { label:"ICE présent",           ok: f.ice         !== "Non detecte" },
    { label:"Signature/Cachet",      ok: f.has_signature === 1 || f.has_signature === true },
  ]

  const getRaison = (f) => {
    if (f.statut === "Normale")
      return "Tous les champs détectés. Aucune anomalie trouvée par le modèle ML."
    const p = []
    if (f.fournisseur === "Non detecte") p.push("Fournisseur non identifié")
    if (f.montant     === "Non detecte") p.push("Montant illisible")
    if (f.date        === "Non detecte") p.push("Date manquante")
    if (f.ice         === "Non detecte") p.push("ICE manquant")
    if (f.has_signature === 0 || f.has_signature === false)
      p.push("Signature/cachet absent")
    const m = parseFloat((f.montant||"0").replace(/\s/g,"").replace(",","."))
    if (m > 80000) p.push(`Montant élevé (${f.montant})`)
    if (p.length === 0) p.push("Anomalie ML détectée")
    return p.join(" • ")
  }

  return (
    <div>
      {/* ═══════════ HEADER : Filtres + Search ═══════════ */}
      <div style={{ display:"flex", gap:8,
        marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
        {FILTRES.map(b => (
          <button key={b.val}
            onClick={() => { setFiltre(b.val); setSelected(null) }}
            style={{
              display:"flex", alignItems:"center", gap:6,
              padding:"7px 14px", borderRadius:9,
              border:"0.5px solid",
              borderColor: filtre===b.val ? "#185FA5" : "#e2e8f0",
              background:  filtre===b.val ? "#185FA5" : "#ffffff",
              color:       filtre===b.val ? "white"   : "#64748b",
              cursor:"pointer", fontSize:13,
              fontWeight: filtre===b.val ? 500 : 400,
            }}>
            <i className={`ti ${b.icon}`} aria-hidden="true"
               style={{ fontSize:14 }} />
            {b.label}
          </button>
        ))}

        <div style={{ display:"flex", alignItems:"center", gap:6,
          background:"#fff", border:"0.5px solid #e2e8f0",
          borderRadius:9, padding:"6px 12px", marginLeft:"auto" }}>
          <i className="ti ti-search" aria-hidden="true"
             style={{ fontSize:14, color:"#94a3b8" }} />
          <input type="text" placeholder="Rechercher..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ border:"none", background:"transparent",
              fontSize:13, color:"#0f172a",
              outline:"none", width:150 }} />
        </div>

        <span style={{ fontSize:12, color:"#94a3b8",
          background:"#f1f5f9", padding:"5px 10px",
          borderRadius:99 }}>
          {displayed.length} / {filtered.length}
        </span>

        <button onClick={supprimerTout} style={{
          display:"flex", alignItems:"center", gap:5,
          background:"transparent", border:"0.5px solid #FECACA",
          color:"#DC2626", padding:"7px 12px",
          borderRadius:9, fontSize:12, cursor:"pointer" }}>
          <i className="ti ti-trash" aria-hidden="true"
             style={{ fontSize:14 }} />
          Tout supprimer
        </button>
      </div>

      {/* ═══════════ LISTE COMPACTE (toujours visible) ═══════════ */}
      <div style={{ background:"#fff", borderRadius:12,
        border:"0.5px solid #e2e8f0",
        overflow:"hidden", marginBottom: selected ? 20 : 16,
        boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
        <table style={{ width:"100%",
          borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f8fafc" }}>
              {["Document","Montant","Date","Sign.","Statut",""].map(h => (
                <th key={h} style={{ padding:"10px 14px",
                  textAlign: h === "Sign." ? "center" : "left",
                  color:"#94a3b8",
                  fontWeight:600, fontSize:11,
                  textTransform:"uppercase",
                  letterSpacing:"0.05em",
                  borderBottom:"0.5px solid #e2e8f0" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign:"center",
                  padding:"3rem", color:"#94a3b8" }}>
                  <i className="ti ti-file-off" aria-hidden="true"
                     style={{ fontSize:32, display:"block",
                       marginBottom:10 }} />
                  Aucune facture trouvée
                </td>
              </tr>
            )}
            {displayed.map(f => (
              <tr key={f.id}
                onClick={() => setSelected(
                  selected?.id === f.id ? null : f
                )}
                style={{
                  cursor:"pointer",
                  background: selected?.id === f.id
                    ? "#EFF6FF" : "transparent",
                  borderLeft: selected?.id === f.id
                    ? "3px solid #185FA5"
                    : "3px solid transparent",
                  transition:"all 0.15s",
                }}
                onMouseEnter={e => {
                  if (selected?.id !== f.id)
                    e.currentTarget.style.background="#f8fafc"
                }}
                onMouseLeave={e => {
                  if (selected?.id !== f.id)
                    e.currentTarget.style.background="transparent"
                }}>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9" }}>
                  <div style={{ display:"flex",
                    alignItems:"center", gap:10 }}>
                    <FacIco statut={f.statut} />
                    <div>
                      <div style={{ fontWeight:600, color:"#0f172a",
                        fontSize:13, maxWidth:240,
                        overflow:"hidden", textOverflow:"ellipsis",
                        whiteSpace:"nowrap" }}>
                        {f.fournisseur === "Non detecte"
                          ? "Fournisseur inconnu" : f.fournisseur}
                      </div>
                      <div style={{ fontSize:11, color:"#94a3b8" }}>
                        {f.numero !== "Non detecte" ? f.numero : "—"}
                      </div>
                    </div>
                  </div>
                </td>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9",
                  fontWeight:600, color:"#0f172a" }}>
                  {f.montant !== "Non detecte" ? f.montant : "—"}
                </td>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9",
                  color:"#64748b" }}>
                  {f.date !== "Non detecte" ? f.date : "—"}
                </td>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9",
                  textAlign:"center" }}>
                  <SignatureBadge value={f.has_signature} />
                </td>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9" }}>
                  <StatBadge statut={f.statut} />
                </td>

                <td style={{ padding:"12px 14px",
                  borderBottom:"0.5px solid #f1f5f9" }}>
                  <button
                    onClick={e => { e.stopPropagation(); supprimer(f.id) }}
                    style={{ background:"transparent",
                      border:"0.5px solid #FECACA",
                      color:"#DC2626", padding:"4px 8px",
                      borderRadius:6, fontSize:12, cursor:"pointer" }}>
                    <i className="ti ti-trash" aria-hidden="true"
                       style={{ fontSize:13 }} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Voir plus / Réduire */}
      {hasMore && (
        <div style={{ textAlign:"center", marginBottom: selected ? 20 : 0 }}>
          <button
            onClick={() => setVisible(v => v + PAGE_SIZE)}
            style={{
              display:"inline-flex", alignItems:"center", gap:8,
              background:"#ffffff",
              border:"1px solid #BFDBFE",
              color:"#185FA5",
              padding:"10px 22px",
              borderRadius:10,
              fontSize:13, fontWeight:600,
              cursor:"pointer",
              boxShadow:"0 1px 3px rgba(24,95,165,0.08)",
            }}>
            <i className="ti ti-chevron-down"
               style={{ fontSize:15 }} />
            Voir plus
            <span style={{
              background:"#EFF6FF", color:"#185FA5",
              fontSize:11, fontWeight:700,
              padding:"2px 8px", borderRadius:99,
              border:"0.5px solid #BFDBFE",
            }}>
              +{Math.min(PAGE_SIZE, remaining)}
            </span>
          </button>
          <div style={{ fontSize:11, color:"#94a3b8", marginTop:6 }}>
            {remaining} facture(s) restante(s)
          </div>
        </div>
      )}
      {!hasMore && visible > PAGE_SIZE && (
        <div style={{ textAlign:"center", marginBottom: selected ? 20 : 0 }}>
          <button onClick={() => setVisible(PAGE_SIZE)}
            style={{
              display:"inline-flex", alignItems:"center", gap:6,
              background:"#ffffff",
              border:"0.5px solid #e2e8f0",
              color:"#64748b",
              padding:"8px 16px",
              borderRadius:9,
              fontSize:12, fontWeight:500,
              cursor:"pointer",
            }}>
            <i className="ti ti-chevron-up" style={{ fontSize:14 }} />
            Réduire
          </button>
        </div>
      )}

      {/* ═══════════ DÉTAILS (s'ouvre EN BAS) ═══════════ */}
      {selected && (
        <div style={{
          background:"linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)",
          borderRadius:16,
          padding:20,
          border:"1px solid #BFDBFE",
        }}>
          {/* Header séparateur */}
          <div style={{
            display:"flex", alignItems:"center",
            justifyContent:"space-between",
            marginBottom:16,
          }}>
            <div style={{ display:"flex",
              alignItems:"center", gap:12 }}>
              <div style={{
                width:42, height:48, borderRadius:9,
                background: selected.statut === "Normale"  ? "#DCFCE7"
                          : selected.statut === "Suspecte" ? "#FEF3C7"
                          : "#FCEBEB",
                border:"0.5px solid",
                borderColor: selected.statut === "Normale"  ? "#86efac"
                           : selected.statut === "Suspecte" ? "#FDE68A"
                           : "#FECACA",
                display:"flex", alignItems:"center",
                justifyContent:"center",
              }}>
                <i className="ti ti-file-invoice"
                   style={{ fontSize:20,
                     color: selected.statut === "Normale"  ? "#16A34A"
                          : selected.statut === "Suspecte" ? "#D97706"
                          : "#DC2626" }} />
              </div>
              <div>
                <div style={{ fontSize:17, fontWeight:700, color:"#0f172a" }}>
                  {selected.fournisseur === "Non detecte"
                    ? "Fournisseur inconnu" : selected.fournisseur}
                </div>
                <div style={{ fontSize:12, color:"#64748b", marginTop:3,
                  display:"flex", alignItems:"center", gap:8 }}>
                  <span>N° {selected.numero !== "Non detecte" ? selected.numero : "—"}</span>
                  <span style={{ color:"#cbd5e1" }}>•</span>
                  <span>{selected.date !== "Non detecte" ? selected.date : "date inconnue"}</span>
                  <span style={{ color:"#cbd5e1" }}>•</span>
                  <StatBadge statut={selected.statut} />
                </div>
              </div>
            </div>

            <button onClick={() => setSelected(null)}
              style={{
                display:"flex", alignItems:"center", gap:5,
                background:"#fff",
                border:"0.5px solid #e2e8f0",
                color:"#64748b", padding:"8px 14px",
                borderRadius:9, fontSize:12, cursor:"pointer",
                fontWeight:500,
                boxShadow:"0 1px 3px rgba(0,0,0,0.04)",
              }}>
              <i className="ti ti-x" style={{ fontSize:14 }} />
              Fermer
            </button>
          </div>

          {/* ── Grid : Facture (gauche grande) + Détails (droite) ── */}
          <div style={{ display:"grid",
            gridTemplateColumns:"3fr 2fr",
            gap:16,
            alignItems:"stretch",
          }}>

            {/* ─── COLONNE GAUCHE : APERÇU FACTURE ─── */}
            <FactureViewer filename={selected.image_file} />

            {/* ─── COLONNE DROITE : DÉTAILS ─── */}
            <div style={{
              background:"#fff",
              borderRadius:12,
              border:"1px solid #e2e8f0",
              overflow:"hidden",
              boxShadow:"0 2px 8px rgba(15,23,42,0.05)",
              display:"flex", flexDirection:"column",
            }}>
              <div style={{
                padding:"14px 18px",
                borderBottom:"1px solid #f1f5f9",
                background:"#FAFBFC",
              }}>
                <div style={{
                  fontSize:13, fontWeight:700,
                  color:"#0f172a",
                  display:"flex", alignItems:"center", gap:8,
                }}>
                  <i className="ti ti-list-details"
                     style={{ fontSize:16, color:"#185FA5" }} />
                  Détails de l'analyse
                </div>
              </div>

              <div style={{ padding:18, overflow:"auto", flex:1 }}>
                {/* Champs en grille 2 colonnes */}
                <div style={{ fontSize:10, fontWeight:700,
                  color:"#94a3b8", textTransform:"uppercase",
                  letterSpacing:"0.07em", marginBottom:10 }}>
                  Champs extraits
                </div>
                <div style={{ display:"grid",
                  gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:18 }}>
                  {[
                    ["Fournisseur", selected.fournisseur],
                    ["Numéro",      selected.numero],
                    ["Date",        selected.date],
                    ["Montant",     selected.montant],
                    ["TVA",         selected.tva],
                    ["ICE",         selected.ice],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      background: v === "Non detecte" ? "#f8fafc" : "#F0FDF4",
                      borderRadius:8, border:"0.5px solid",
                      borderColor: v === "Non detecte" ? "#e2e8f0" : "#86efac",
                      padding:"10px 12px",
                    }}>
                      <div style={{ fontSize:9, color:"#94a3b8",
                        textTransform:"uppercase", fontWeight:700,
                        letterSpacing:"0.07em", marginBottom:4 }}>
                        {k}
                      </div>
                      <div style={{ fontSize:12, fontWeight:600,
                        color: v === "Non detecte" ? "#94a3b8" : "#0f172a",
                        overflow:"hidden", textOverflow:"ellipsis",
                        whiteSpace:"nowrap" }}>
                        {v === "Non detecte" ? "—" : v}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Carte Signature */}
                {(() => {
                  const sigOk = selected.has_signature === 1 || selected.has_signature === true
                  return (
                    <div style={{
                      background: sigOk ? "#F0FDF4" : "#FEF2F2",
                      borderRadius:10, border:"0.5px solid",
                      borderColor: sigOk ? "#86EFAC" : "#FCA5A5",
                      padding:"12px 14px", marginBottom:16,
                      display:"flex", alignItems:"center", gap:12,
                    }}>
                      <div style={{
                        width:38, height:38, borderRadius:9,
                        background: sigOk ? "#DCFCE7" : "#FEE2E2",
                        display:"flex", alignItems:"center",
                        justifyContent:"center", flexShrink:0,
                      }}>
                        <i className={`ti ${sigOk ? "ti-stamp" : "ti-stamp-off"}`}
                           style={{ fontSize:17,
                             color: sigOk ? "#16A34A" : "#DC2626" }} />
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:10, color:"#94a3b8",
                          textTransform:"uppercase",
                          letterSpacing:"0.07em",
                          fontWeight:700, marginBottom:2 }}>
                          Signature / Cachet
                        </div>
                        <div style={{ fontSize:13, fontWeight:700,
                          color: sigOk ? "#14532D" : "#7F1D1D" }}>
                          {sigOk ? "Présent ✓" : "Manquant ✗"}
                        </div>
                      </div>
                    </div>
                  )
                })()}

                {/* Analyse ML */}
                <div style={{ fontSize:10, fontWeight:700,
                  color:"#94a3b8", textTransform:"uppercase",
                  letterSpacing:"0.07em", marginBottom:8 }}>
                  Analyse Machine Learning
                </div>
                <div style={{
                  background: selected.statut === "Normale" ? "#F0FDF4" : "#FFFBEB",
                  border:"0.5px solid",
                  borderColor: selected.statut === "Normale" ? "#86efac" : "#FDE68A",
                  borderRadius:9, padding:"12px 14px",
                  marginBottom:16, display:"flex", gap:10,
                }}>
                  <i className={`ti ${
                    selected.statut === "Normale"
                      ? "ti-shield-check" : "ti-alert-triangle"
                  }`}
                    style={{ fontSize:17, flexShrink:0, marginTop:1,
                      color: selected.statut === "Normale"
                        ? "#16A34A" : "#D97706" }} />
                  <div style={{ fontSize:12, lineHeight:1.55,
                    color: selected.statut === "Normale"
                      ? "#166534" : "#92400E" }}>
                    {getRaison(selected)}
                  </div>
                </div>

                {/* Critères */}
                <div style={{ fontSize:10, fontWeight:700,
                  color:"#94a3b8", textTransform:"uppercase",
                  letterSpacing:"0.07em", marginBottom:8 }}>
                  Critères de vérification
                </div>
                <div style={{ display:"grid",
                  gridTemplateColumns:"1fr 1fr",
                  gap:5, marginBottom:16 }}>
                  {getCriteria(selected).map((c, i) => (
                    <div key={i} style={{
                      display:"flex", alignItems:"center",
                      gap:7, padding:"7px 9px", borderRadius:7,
                      background: c.ok ? "#F0FDF4" : "#FEF2F2",
                      fontSize:11,
                      color: c.ok ? "#166534" : "#7F1D1D",
                    }}>
                      <div style={{ width:18, height:18,
                        borderRadius:5,
                        background: c.ok ? "#16A34A" : "#DC2626",
                        display:"flex", alignItems:"center",
                        justifyContent:"center", flexShrink:0 }}>
                        <i className={`ti ${c.ok ? "ti-check" : "ti-x"}`}
                           style={{ fontSize:10, color:"white" }} />
                      </div>
                      <span style={{ flex:1, fontWeight:500 }}>
                        {c.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display:"flex", gap:8,
                  paddingTop:14, borderTop:"1px solid #f1f5f9" }}>
                  <button onClick={() => supprimer(selected.id)}
                    style={{ display:"flex", alignItems:"center", gap:6,
                      background:"#FEF2F2",
                      border:"0.5px solid #FECACA",
                      color:"#DC2626", padding:"9px 14px",
                      borderRadius:8, fontSize:12, cursor:"pointer",
                      fontWeight:600, flex:1, justifyContent:"center" }}>
                    <i className="ti ti-trash" style={{ fontSize:13 }} />
                    Supprimer
                  </button>
                  <button onClick={() => navigator.clipboard.writeText(
                    JSON.stringify(selected, null, 2)
                  )} style={{ display:"flex", alignItems:"center", gap:6,
                    background:"#F8FAFC",
                    border:"0.5px solid #e2e8f0",
                    color:"#475569", padding:"9px 14px",
                    borderRadius:8, fontSize:12, cursor:"pointer",
                    fontWeight:600, flex:1, justifyContent:"center" }}>
                    <i className="ti ti-copy" style={{ fontSize:13 }} />
                    Copier JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}