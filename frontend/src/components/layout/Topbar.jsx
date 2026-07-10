// src/components/layout/Topbar.jsx
import { useState, useEffect } from "react"
import { PAGE_SUBS } from "../../constants/navigation"
import { getHistory } from "../../api/api"

const PAGE_TITLES = {
  dashboard:  "Dashboard",
  upload:     "Analyser",
  factures:   "Factures",
  anomalies:  "Anomalies",
  analytics:  "Analytics",
  stats:      "Statistiques",
}

const PAGE_ICONS = {
  dashboard:  "ti-layout-dashboard",
  upload:     "ti-cloud-upload",
  factures:   "ti-files",
  anomalies:  "ti-alert-triangle",
  analytics:  "ti-chart-bar",
  stats:      "ti-chart-pie",
}

export default function Topbar({ title, onNavigate }) {
  const [searchFocus,  setSearchFocus]  = useState(false)
  const [searchValue,  setSearchValue]  = useState("")
  const [showNotifs,   setShowNotifs]   = useState(false)
  const [showResults,  setShowResults]  = useState(false)
  const [allFactures,  setAllFactures]  = useState([])

  // Charger toutes les factures pour la recherche
  useEffect(() => {
    getHistory().then(r => setAllFactures(r.data || []))
      .catch(() => setAllFactures([]))
  }, [])

  // Filtrer les factures selon la recherche
  const results = searchValue.length >= 2
    ? allFactures.filter(f => {
        const q = searchValue.toLowerCase()
        return (
          (f.fournisseur && f.fournisseur.toLowerCase().includes(q)) ||
          (f.numero      && f.numero.toLowerCase().includes(q))      ||
          (f.montant     && f.montant.toLowerCase().includes(q))
        )
      }).slice(0, 5)
    : []

  // Anomalies pour les notifications
  const anomalies = allFactures.filter(f => f.statut !== "Normale").slice(0, 3)

  const titreAffiche = PAGE_TITLES[title] ||
    (title.charAt(0).toUpperCase() + title.slice(1))

  return (
    <div style={{
      padding:"14px 28px",
      borderBottom:"1px solid #EEF2F7",
      background:"#ffffff",
      display:"flex", alignItems:"center",
      justifyContent:"space-between", gap:14,
      minHeight: 64,
      position: "sticky", top: 0, zIndex: 100,
    }}>

      {/* ── Titre + breadcrumb ── */}
      <div style={{ minWidth:0, display:"flex",
        alignItems:"center", gap:14 }}>

        <div style={{
          width: 42, height: 42,
          borderRadius: 11,
          background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)",
          display: "flex", alignItems: "center",
          justifyContent: "center",
          border: "1px solid #E0E7FF",
          boxShadow: "0 2px 8px rgba(24,95,165,0.08)",
        }}>
          <i className={`ti ${PAGE_ICONS[title] || "ti-circle"}`}
             style={{ fontSize: 20, color: "#185FA5" }} />
        </div>

        <div>
          {/* Breadcrumb */}
          <div style={{
            fontSize: 11, color: "#94a3b8",
            fontWeight: 600,
            display: "flex", alignItems: "center", gap: 5,
            marginBottom: 3,
          }}>
            <span>FactureAI</span>
            <i className="ti ti-chevron-right"
               style={{ fontSize: 11, color: "#cbd5e1" }} />
            <span style={{ color: "#185FA5" }}>
              {titreAffiche}
            </span>
          </div>
          {/* Titre principal — GROS et BIEN VISIBLE */}
          <div style={{
            fontSize: 20, fontWeight: 700,
            color: "#0f172a",
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
          }}>
            {titreAffiche}
          </div>
        </div>
      </div>

      {/* ── Actions ── */}
      <div style={{
        display:"flex", alignItems:"center",
        gap:10, flexShrink:0,
      }}>

        {/* Search avec résultats */}
        <div style={{ position: "relative" }}>
          <div style={{
            display:"flex", alignItems:"center", gap:8,
            background: searchFocus ? "#fff" : "#F8FAFC",
            border: searchFocus
              ? "1px solid #93C5FD"
              : "1px solid #EEF2F7",
            borderRadius:10, padding:"8px 13px",
            transition:"all 0.2s ease",
            boxShadow: searchFocus
              ? "0 0 0 3px rgba(59,130,246,0.1)"
              : "none",
            width: searchFocus ? 320 : 240,
          }}>
            <i className="ti ti-search" aria-hidden="true"
               style={{
                 fontSize:15,
                 color: searchFocus ? "#185FA5" : "#94a3b8",
                 transition: "color 0.2s",
               }} />
            <input
              type="text"
              value={searchValue}
              placeholder="Rechercher facture, fournisseur..."
              onChange={(e) => {
                setSearchValue(e.target.value)
                setShowResults(e.target.value.length >= 2)
              }}
              onFocus={() => {
                setSearchFocus(true)
                if (searchValue.length >= 2) setShowResults(true)
              }}
              onBlur={() => {
                setSearchFocus(false)
                setTimeout(() => setShowResults(false), 150)
              }}
              style={{
                border:"none", background:"transparent",
                fontSize:13, color:"#0f172a",
                outline:"none", flex: 1, minWidth: 0,
                fontFamily:"inherit",
              }}
            />
            {searchValue && (
              <button
                onClick={() => {
                  setSearchValue("")
                  setShowResults(false)
                }}
                style={{
                  background:"none", border:"none",
                  cursor:"pointer", padding:0,
                  color:"#94a3b8",
                  display:"flex", alignItems:"center",
                }}>
                <i className="ti ti-x" style={{ fontSize: 14 }} />
              </button>
            )}
            {!searchValue && !searchFocus && (
              <kbd style={{
                fontSize: 10, color: "#94a3b8",
                background: "#fff",
                border: "1px solid #E2E8F0",
                padding: "2px 6px",
                borderRadius: 5,
                fontFamily: "inherit",
                fontWeight: 600,
                flexShrink: 0,
              }}>
                ⌘K
              </kbd>
            )}
          </div>

          {/* Dropdown résultats de recherche */}
          {showResults && (
            <div style={{
              position:"absolute", top:"calc(100% + 6px)", right:0,
              width: 320,
              background:"#fff",
              border:"1px solid #EEF2F7",
              borderRadius:12,
              boxShadow:"0 12px 32px rgba(15,23,42,0.12)",
              zIndex:100, overflow:"hidden",
            }}>
              {results.length === 0 ? (
                <div style={{
                  padding:"24px 16px", textAlign:"center",
                  color:"#94a3b8", fontSize: 13,
                }}>
                  <i className="ti ti-search-off"
                     style={{ fontSize: 24, display:"block",
                       marginBottom: 8 }} />
                  Aucun résultat pour "{searchValue}"
                </div>
              ) : (
                <>
                  <div style={{
                    padding:"10px 14px",
                    borderBottom:"1px solid #F1F5F9",
                    fontSize: 11, fontWeight: 700,
                    color: "#94a3b8",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}>
                    {results.length} résultat(s)
                  </div>
                  {results.map((f, i) => (
                    <div key={f.id}
                      onMouseDown={() => {
                        setSearchValue("")
                        setShowResults(false)
                        onNavigate?.("factures")
                      }}
                      style={{
                        padding:"10px 14px",
                        borderBottom: i < results.length-1
                          ? "1px solid #F8FAFC" : "none",
                        display:"flex", alignItems:"center",
                        gap: 10, cursor:"pointer",
                        transition:"background 0.15s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: f.statut === "Normale" ? "#E1F5EE"
                          : f.statut === "Suspecte" ? "#FFF3CD" : "#FCEBEB",
                        display: "flex", alignItems: "center",
                        justifyContent: "center", flexShrink: 0,
                      }}>
                        <i className="ti ti-file-invoice"
                           style={{
                             fontSize: 14,
                             color: f.statut === "Normale" ? "#0F6E56"
                               : f.statut === "Suspecte" ? "#856404" : "#791F1F",
                           }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 12.5, fontWeight: 600,
                          color: "#0f172a",
                          overflow:"hidden",
                          textOverflow:"ellipsis",
                          whiteSpace:"nowrap",
                        }}>
                          {f.fournisseur === "Non detecte"
                            ? "Fournisseur inconnu" : f.fournisseur}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b",
                          marginTop: 1 }}>
                          {f.numero !== "Non detecte" ? f.numero : "—"}
                          {" • "}
                          {f.montant !== "Non detecte" ? f.montant : "—"}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Séparateur */}
        <div style={{
          width: 1, height: 24,
          background: "#EEF2F7",
          margin: "0 2px",
        }} />

        {/* Notif avec dropdown */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            aria-label="Notifications"
            style={{
              position:"relative",
              background: showNotifs ? "#EFF6FF" : "#F8FAFC",
              border:"1px solid",
              borderColor: showNotifs ? "#93C5FD" : "#EEF2F7",
              cursor:"pointer",
              padding:9, borderRadius:10,
              color: showNotifs ? "#185FA5" : "#64748b",
              display:"flex", alignItems:"center",
              transition:"all 0.15s",
            }}>
            <svg width="18" height="18" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round"
                 strokeLinejoin="round"
                 style={{ display:"block" }}>
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            {anomalies.length > 0 && (
              <span style={{
                position:"absolute", top:5, right:5,
                minWidth: 16, height: 16,
                borderRadius: 99,
                background:"linear-gradient(135deg,#EF4444,#DC2626)",
                border:"2px solid #ffffff",
                display: "flex", alignItems: "center",
                justifyContent: "center",
                fontSize: 9, fontWeight: 700,
                color: "#fff",
                padding: "0 4px",
                boxShadow: "0 2px 6px rgba(220,38,38,0.4)",
              }}>
                {anomalies.length}
              </span>
            )}
          </button>

          {showNotifs && (
            <>
              <div onClick={() => setShowNotifs(false)}
                style={{
                  position:"fixed", inset:0, zIndex:99,
                }} />
              <div style={{
                position:"absolute", top:"calc(100% + 8px)", right:0,
                width: 340,
                background:"#fff",
                border:"1px solid #EEF2F7",
                borderRadius:12,
                boxShadow:"0 12px 32px rgba(15,23,42,0.12)",
                zIndex:100, overflow:"hidden",
              }}>
                <div style={{
                  padding:"14px 16px",
                  borderBottom:"1px solid #F1F5F9",
                  display:"flex", alignItems:"center",
                  justifyContent:"space-between",
                }}>
                  <span style={{ fontSize:14, fontWeight:700, color:"#0f172a" }}>
                    Notifications
                  </span>
                  {anomalies.length > 0 && (
                    <span style={{
                      fontSize:10, fontWeight:700,
                      color:"#DC2626", background:"#FEF2F2",
                      padding:"2px 8px", borderRadius:99,
                    }}>
                      {anomalies.length} nouvelle(s)
                    </span>
                  )}
                </div>

                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {anomalies.length === 0 ? (
                    <div style={{
                      padding:"32px 16px", textAlign:"center",
                    }}>
                      <i className="ti ti-bell-off"
                         style={{ fontSize: 28, color:"#cbd5e1",
                           display:"block", marginBottom: 8 }} />
                      <div style={{ fontSize: 13, color: "#94a3b8" }}>
                        Aucune nouvelle notification
                      </div>
                    </div>
                  ) : anomalies.map((f, i) => (
                    <div key={f.id}
                      onClick={() => {
                        setShowNotifs(false)
                        onNavigate?.("anomalies")
                      }}
                      style={{
                        padding:"12px 16px",
                        borderBottom: i < anomalies.length-1
                          ? "1px solid #F1F5F9" : "none",
                        display:"flex", gap:11,
                        cursor:"pointer",
                        transition:"background 0.15s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <div style={{
                        width:36, height:36, borderRadius:10,
                        background: f.statut === "Suspecte" ? "#FEF3C7" : "#FEE2E2",
                        display:"flex", alignItems:"center",
                        justifyContent:"center", flexShrink:0,
                      }}>
                        <i className="ti ti-alert-triangle"
                           style={{
                             fontSize:16,
                             color: f.statut === "Suspecte" ? "#D97706" : "#DC2626",
                           }} />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:12.5, fontWeight:600,
                          color:"#0f172a", marginBottom:2 }}>
                          Facture {f.statut.toLowerCase()} détectée
                        </div>
                        <div style={{ fontSize:11.5, color:"#64748b",
                          marginBottom:3,
                          overflow:"hidden", textOverflow:"ellipsis",
                          whiteSpace:"nowrap" }}>
                          {f.fournisseur === "Non detecte"
                            ? "Fournisseur inconnu" : f.fournisseur}
                          {" — "}
                          {f.montant !== "Non detecte" ? f.montant : "—"}
                        </div>
                        <div style={{ fontSize:10.5, color:"#94a3b8" }}>
                          {f.date !== "Non detecte" ? f.date : "Date inconnue"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {anomalies.length > 0 && (
                  <div style={{
                    padding:"10px 16px",
                    borderTop:"1px solid #F1F5F9",
                    background:"#F8FAFC",
                  }}>
                    <button
                      onClick={() => {
                        setShowNotifs(false)
                        onNavigate?.("anomalies")
                      }}
                      style={{
                        width:"100%", background:"none",
                        border:"none", cursor:"pointer",
                        fontSize:12, fontWeight:600,
                        color:"#185FA5",
                        display:"flex", alignItems:"center",
                        justifyContent:"center", gap:5,
                      }}>
                      Voir toutes les anomalies
                      <i className="ti ti-arrow-right"
                         style={{ fontSize:13 }} />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Bouton Nouvelle */}
        <button
          onClick={() => onNavigate?.("upload")}
          style={{
            display:"flex", alignItems:"center", gap:7,
            background:"linear-gradient(135deg,#185FA5,#2C7BD1)",
            color:"#fff",
            border:"none", padding:"10px 18px",
            borderRadius:10, fontSize:13,
            fontWeight:600, cursor:"pointer",
            boxShadow:"0 4px 14px rgba(24,95,165,0.35)",
            transition:"all 0.2s ease",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = "translateY(-1px)"
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(24,95,165,0.45)"
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = "translateY(0)"
            e.currentTarget.style.boxShadow = "0 4px 14px rgba(24,95,165,0.35)"
          }}>
          <i className="ti ti-sparkles" aria-hidden="true"
             style={{ fontSize:15 }} />
          Nouvelle analyse
        </button>
      </div>
    </div>
  )
}