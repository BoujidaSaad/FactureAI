// src/pages/Dashboard.jsx
import { useState, useEffect } from "react"
import { getHistory, getStats } from "../api/api"

const TODAY = new Date().toLocaleDateString("fr-FR", {
  weekday: "long", day: "numeric",
  month: "long", year: "numeric"
})

function StatBadge({ statut }) {
  const map = {
    Normale:  { bg:"#E1F5EE", color:"#0F6E56", dot:"#1D9E75" },
    Suspecte: { bg:"#FFF3CD", color:"#856404", dot:"#FFC107" },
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
      <span style={{
        width:6, height:6, borderRadius:"50%",
        background:s.dot, flexShrink:0,
      }} />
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
        width:24, height:24, borderRadius:7,
        background: ok ? "#E1F5EE" : "#FCEBEB",
        border:`0.5px solid ${ok ? "#86EFAC" : "#FCA5A5"}`,
        flexShrink:0,
      }}>
      <i className={`ti ${ok ? "ti-stamp" : "ti-stamp-off"}`}
         aria-hidden="true"
         style={{ fontSize:12, color: ok ? "#16A34A" : "#DC2626" }} />
    </span>
  )
}

function FacIco({ statut }) {
  const map = {
    Normale:  { bg:"#E1F5EE", border:"#5DCAA5", icon:"#0F6E56" },
    Suspecte: { bg:"#FFF3CD", border:"#FFC107", icon:"#856404" },
    Rejetee:  { bg:"#FCEBEB", border:"#E24B4A", icon:"#791F1F" },
  }
  const c = map[statut] || map.Normale
  return (
    <div style={{
      width:32, height:38, borderRadius:8,
      background:c.bg, border:`0.5px solid ${c.border}`,
      display:"flex", alignItems:"center",
      justifyContent:"center", flexShrink:0,
    }}>
      <i className="ti ti-file-invoice"
         aria-hidden="true"
         style={{ fontSize:15, color:c.icon }} />
    </div>
  )
}

export default function Dashboard({ onNavigate }) {
  const [stats,   setStats]   = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getHistory()])
      .then(([s, h]) => {
        setStats(s.data)
        setHistory(h.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const recent    = history.slice(0, 5)
  const anomalies = history.filter(f => f.statut !== "Normale").slice(0, 4)

  const totalMad = history.reduce((sum, f) => {
    const n = parseFloat(
      (f.montant||"0").replace(/\s/g,"").replace(",",".")
      .replace("DH","").replace("MAD","")
    )
    return sum + (isNaN(n) ? 0 : n)
  }, 0)

  const tauxNormal = stats?.total
    ? Math.round(stats.normales / stats.total * 100) : 0

  const todayCount = history.filter(f =>
    f.created_at?.startsWith(new Date().toISOString().slice(0,10))
  ).length

  const sansSignature = history.filter(f =>
    f.has_signature === 0 || f.has_signature === false
  ).length
  const tauxSignature = history.length > 0
    ? Math.round((history.length - sansSignature) / history.length * 100)
    : 0

  const kpis = [
    {
      icon:"ti-files",
      grad:"linear-gradient(135deg,#185FA5,#2C7BD1)",
      val: stats?.total || 0,
      lbl:"Total factures",
      sub:`+${todayCount} aujourd'hui`,
    },
    {
      icon:"ti-cash",
      grad:"linear-gradient(135deg,#16A34A,#34D399)",
      val: Math.round(totalMad).toLocaleString("fr-MA") + " DH",
      lbl:"Montant total",
      sub:"toutes devises",
    },
    {
      icon:"ti-shield-check",
      grad:"linear-gradient(135deg,#0EA5E9,#38BDF8)",
      val: tauxNormal + "%",
      lbl:"Taux normal",
      sub:(stats?.normales||0) + " factures OK",
    },
    {
      icon:"ti-stamp",
      grad: sansSignature > 0
        ? "linear-gradient(135deg,#D97706,#FBBF24)"
        : "linear-gradient(135deg,#16A34A,#34D399)",
      val: tauxSignature + "%",
      lbl:"Signature / Cachet",
      sub: sansSignature > 0
        ? `${sansSignature} sans signature`
        : "Toutes signées",
    },
  ]

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center",
      justifyContent:"center", minHeight:400 }}>
      <div style={{ textAlign:"center", color:"#94a3b8" }}>
        <i className="ti ti-loader-2" aria-hidden="true"
           style={{ fontSize:30, display:"block", marginBottom:10 }} />
        Chargement...
      </div>
    </div>
  )

  return (
    <div style={{ background:"#F4F7FB", minHeight:"100%",
      fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>

      {/* ════════════════════════════════ */}
      {/* HERO HEADER — bleu dégradé      */}
      {/* ════════════════════════════════ */}
      <div style={{
        background:"linear-gradient(135deg,#0C447C 0%,#185FA5 55%,#2C7BD1 100%)",
        padding:"28px 32px 70px",
        position:"relative", overflow:"hidden",
      }}>
        {/* Décor cercles */}
        <div style={{
          position:"absolute", top:-60, right:-40,
          width:220, height:220, borderRadius:"50%",
          background:"rgba(255,255,255,0.06)",
        }} />
        <div style={{
          position:"absolute", bottom:-80, right:140,
          width:160, height:160, borderRadius:"50%",
          background:"rgba(255,255,255,0.05)",
        }} />

        <div style={{ position:"relative", zIndex:1,
          display:"flex", alignItems:"center",
          justifyContent:"space-between", marginBottom:6 }}>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.65)",
              textTransform:"uppercase", letterSpacing:"0.12em",
              marginBottom:4, fontWeight:600 }}>
              Tableau de bord
            </div>
            <div style={{ fontSize:26, fontWeight:700, color:"#fff",
              letterSpacing:"-0.01em" }}>
              Bonjour, Saad 👋
            </div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,0.7)",
              marginTop:4 }}>
              Voici un aperçu de l'activité FactureAI aujourd'hui
            </div>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:7,
              background:"rgba(255,255,255,0.12)",
              border:"1px solid rgba(255,255,255,0.18)",
              borderRadius:10, padding:"8px 14px",
              fontSize:12.5, color:"#fff", backdropFilter:"blur(4px)" }}>
              <i className="ti ti-calendar" aria-hidden="true"
                 style={{ fontSize:15 }} />
              {TODAY}
            </div>
            <button onClick={() => onNavigate?.("upload")}
              style={{ display:"flex", alignItems:"center", gap:6,
                background:"#fff", color:"#185FA5", border:"none",
                padding:"9px 18px", borderRadius:10, fontSize:13.5,
                fontWeight:600, cursor:"pointer",
                boxShadow:"0 4px 14px rgba(0,0,0,0.15)" }}>
              <i className="ti ti-plus" aria-hidden="true"
                 style={{ fontSize:15 }} />
              Nouvelle analyse
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════ */}
      {/* KPI CARDS — flottantes sur hero  */}
      {/* ════════════════════════════════ */}
      <div style={{ padding:"0 32px", marginTop:-46,
        position:"relative", zIndex:2 }}>
        <div style={{ display:"grid",
          gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
          {kpis.map((k, i) => (
            <div key={i} style={{ background:"#ffffff", borderRadius:16,
              padding:"18px 20px",
              boxShadow:"0 10px 30px rgba(15,23,42,0.07)",
              border:"1px solid #EEF2F7" }}>
              <div style={{ display:"flex", alignItems:"center",
                justifyContent:"space-between", marginBottom:14 }}>
                <div style={{ width:42, height:42, borderRadius:12,
                  background:k.grad, display:"flex",
                  alignItems:"center", justifyContent:"center",
                  boxShadow:"0 6px 14px rgba(24,95,165,0.25)" }}>
                  <i className={`ti ${k.icon}`} aria-hidden="true"
                     style={{ fontSize:20, color:"#fff" }} />
                </div>
              </div>
              <div style={{ fontSize:24, fontWeight:700,
                color:"#0f172a", lineHeight:1.1, marginBottom:5,
                letterSpacing:"-0.01em" }}>
                {k.val}
              </div>
              <div style={{ fontSize:12.5, color:"#64748b",
                fontWeight:500, marginBottom:6 }}>
                {k.lbl}
              </div>
              <div style={{ fontSize:11.5, color:"#94a3b8",
                display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:5, height:5, borderRadius:"50%",
                  background:"#CBD5E1", display:"inline-block" }} />
                {k.sub}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════ */}
      {/* CONTENU PRINCIPAL                */}
      {/* ════════════════════════════════ */}
      <div style={{ padding:"24px 32px 32px" }}>

        {/* ── Ligne 1 : Table + Alertes ── */}
        <div style={{ display:"grid",
          gridTemplateColumns:"2fr 1fr",
          gap:18, marginBottom:18 }}>

          {/* Factures récentes */}
          <div style={{ background:"#fff", borderRadius:16,
            border:"1px solid #EEF2F7", padding:"22px 24px",
            boxShadow:"0 4px 16px rgba(15,23,42,0.04)" }}>
            <div style={{ display:"flex", alignItems:"center",
              justifyContent:"space-between", marginBottom:18 }}>
              <span style={{ display:"flex", alignItems:"center",
                gap:10, fontSize:15, fontWeight:700, color:"#0f172a" }}>
                <div style={{ width:32, height:32, borderRadius:9,
                  background:"#EFF6FF", display:"flex",
                  alignItems:"center", justifyContent:"center" }}>
                  <i className="ti ti-clock" aria-hidden="true"
                     style={{ fontSize:16, color:"#185FA5" }} />
                </div>
                Factures récentes
              </span>
              <button onClick={() => onNavigate?.("factures")}
                style={{ background:"#F4F7FB",
                  border:"1px solid #E2E8F0", color:"#475569",
                  padding:"6px 14px", borderRadius:8,
                  fontSize:12.5, fontWeight:500, cursor:"pointer",
                  display:"flex", alignItems:"center", gap:5 }}>
                Voir tout
                <i className="ti ti-arrow-right" aria-hidden="true"
                   style={{ fontSize:13 }} />
              </button>
            </div>

            {recent.length === 0 ? (
              <div style={{ textAlign:"center",
                padding:"2.5rem", color:"#94a3b8" }}>
                <i className="ti ti-file-off" aria-hidden="true"
                   style={{ fontSize:32, display:"block",
                     marginBottom:10 }} />
                Aucune facture analysée
              </div>
            ) : (
              <table style={{ width:"100%",
                borderCollapse:"collapse", fontSize:13 }}>
                <thead>
                  <tr>
                    {["Document","Montant","Date","Statut","Sign."].map(h => (
                      <th key={h} style={{ padding:"0 10px 10px",
                        textAlign: h === "Sign." ? "center" : "left",
                        color:"#94a3b8",
                        fontWeight:600, fontSize:11,
                        textTransform:"uppercase",
                        letterSpacing:"0.06em",
                        borderBottom:"1.5px solid #F1F5F9" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map(f => (
                    <tr key={f.id}
                      onClick={() => onNavigate?.("factures")}
                      style={{ cursor:"pointer" }}
                      onMouseEnter={e =>
                        e.currentTarget.style.background="#F8FAFC"}
                      onMouseLeave={e =>
                        e.currentTarget.style.background="transparent"}>
                      <td style={{ padding:"12px 10px",
                        borderBottom:"1px solid #F8FAFC" }}>
                        <div style={{ display:"flex",
                          alignItems:"center", gap:10 }}>
                          <FacIco statut={f.statut} />
                          <div>
                            <div style={{ fontSize:13, fontWeight:600,
                              color:"#0f172a", maxWidth:160,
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
                      <td style={{ padding:"12px 10px",
                        borderBottom:"1px solid #F8FAFC",
                        fontWeight:600, color:"#0f172a" }}>
                        {f.montant !== "Non detecte" ? f.montant : "—"}
                      </td>
                      <td style={{ padding:"12px 10px",
                        borderBottom:"1px solid #F8FAFC",
                        color:"#64748b" }}>
                        {f.date !== "Non detecte" ? f.date : "—"}
                      </td>
                      <td style={{ padding:"12px 10px",
                        borderBottom:"1px solid #F8FAFC" }}>
                        <StatBadge statut={f.statut} />
                      </td>
                      <td style={{ padding:"12px 10px",
                        borderBottom:"1px solid #F8FAFC",
                        textAlign:"center" }}>
                        <SignatureBadge value={f.has_signature} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Alertes */}
          <div style={{ background:"#fff", borderRadius:16,
            border:"1px solid #FDE9C8", padding:"22px 24px",
            boxShadow:"0 4px 16px rgba(217,119,6,0.05)" }}>
            <div style={{ display:"flex", alignItems:"center",
              justifyContent:"space-between", marginBottom:18 }}>
              <span style={{ display:"flex", alignItems:"center",
                gap:10, fontSize:15, fontWeight:700, color:"#0f172a" }}>
                <div style={{ width:32, height:32, borderRadius:9,
                  background:"#FFF7E6", display:"flex",
                  alignItems:"center", justifyContent:"center" }}>
                  <i className="ti ti-bell" aria-hidden="true"
                     style={{ fontSize:16, color:"#D97706" }} />
                </div>
                Alertes
              </span>
              {anomalies.length > 0 && (
                <span style={{ background:"#FEF3C7", color:"#92400E",
                  fontSize:11, fontWeight:700, padding:"4px 10px",
                  borderRadius:99, border:"1px solid #FDE68A" }}>
                  {anomalies.length} nouvelle(s)
                </span>
              )}
            </div>

            {anomalies.length === 0 ? (
              <div style={{ textAlign:"center", padding:"1.5rem 0" }}>
                <div style={{ width:50, height:50, borderRadius:14,
                  background:"#F0FDF4", display:"flex",
                  alignItems:"center", justifyContent:"center",
                  margin:"0 auto 10px" }}>
                  <i className="ti ti-shield-check" aria-hidden="true"
                     style={{ fontSize:24, color:"#16A34A" }} />
                </div>
                <div style={{ fontSize:13, color:"#64748b" }}>
                  Aucune anomalie
                </div>
              </div>
            ) : anomalies.map((f, i) => (
              <div key={f.id} style={{ display:"flex",
                alignItems:"flex-start", gap:10, padding:"10px 0",
                borderBottom: i < anomalies.length-1
                  ? "1px solid #FBEFD9" : "none" }}>
                <div style={{ width:32, height:32, borderRadius:9,
                  background: f.statut==="Suspecte" ? "#FEF3C7" : "#FCEBEB",
                  border:"1px solid",
                  borderColor: f.statut==="Suspecte" ? "#FCD34D" : "#F09595",
                  display:"flex", alignItems:"center",
                  justifyContent:"center", flexShrink:0 }}>
                  <i className="ti ti-alert-triangle" aria-hidden="true"
                     style={{ fontSize:14,
                       color: f.statut==="Suspecte" ? "#D97706" : "#DC2626" }} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ fontSize:13, fontWeight:600,
                      color:"#0f172a", overflow:"hidden",
                      textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                      {f.fournisseur === "Non detecte"
                        ? "Fournisseur inconnu" : f.fournisseur}
                    </div>
                    {(f.has_signature === 0 || f.has_signature === false) && (
                      <span title="Signature/cachet manquant">
                        <i className="ti ti-stamp-off" aria-hidden="true"
                           style={{ fontSize:13, color:"#DC2626", flexShrink:0 }} />
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize:11, color:"#92400E", marginTop:2 }}>
                    {f.montant !== "Non detecte" ? f.montant : "—"} •{" "}
                    {f.date !== "Non detecte" ? f.date : "date inconnue"}
                  </div>
                </div>
                <StatBadge statut={f.statut} />
              </div>
            ))}

            {anomalies.length > 0 && (
              <button onClick={() => onNavigate?.("anomalies")}
                style={{ width:"100%", marginTop:14,
                  background:"linear-gradient(135deg,#D97706,#F59E0B)",
                  border:"none",
                  color:"#fff", padding:"10px", borderRadius:10,
                  fontSize:12.5, cursor:"pointer", fontWeight:600,
                  display:"flex", alignItems:"center",
                  justifyContent:"center", gap:6,
                  boxShadow:"0 4px 12px rgba(217,119,6,0.25)" }}>
                Voir toutes les anomalies
                <i className="ti ti-arrow-right" aria-hidden="true"
                   style={{ fontSize:13 }} />
              </button>
            )}
          </div>
        </div>

        {/* ── Ligne 2 : Statuts + Upload + IA ── */}
        <div style={{ display:"grid",
          gridTemplateColumns:"1fr 1fr", gap:18 }}>

          {/* Répartition statuts */}
          <div style={{ background:"#fff", borderRadius:16,
            border:"1px solid #EEF2F7", padding:"22px 24px",
            boxShadow:"0 4px 16px rgba(15,23,42,0.04)" }}>
            <div style={{ display:"flex", alignItems:"center",
              gap:10, fontSize:15, fontWeight:700,
              color:"#0f172a", marginBottom:18 }}>
              <div style={{ width:32, height:32, borderRadius:9,
                background:"#EFF6FF", display:"flex",
                alignItems:"center", justifyContent:"center" }}>
                <i className="ti ti-chart-pie" aria-hidden="true"
                   style={{ fontSize:16, color:"#185FA5" }} />
              </div>
              Répartition des statuts
            </div>

            {[
              { s:"Normale",  lbl:"Normales",  bar:"#16A34A",
                bg:"#E1F5EE", tc:"#0F6E56", icon:"ti-check" },
              { s:"Suspecte", lbl:"Suspectes", bar:"#D97706",
                bg:"#FEF3C7", tc:"#92400E", icon:"ti-alert-triangle" },
              { s:"Rejetee",  lbl:"Rejetées",  bar:"#DC2626",
                bg:"#FCEBEB", tc:"#7F1D1D", icon:"ti-x" },
            ].map(row => {
              const count = history.filter(f => f.statut === row.s).length
              const pct = stats?.total
                ? Math.round(count/stats.total*100) : 0
              return (
                <div key={row.s} style={{ marginBottom:16 }}>
                  <div style={{ display:"flex",
                    justifyContent:"space-between",
                    alignItems:"center", marginBottom:7 }}>
                    <div style={{ display:"flex",
                      alignItems:"center", gap:9 }}>
                      <div style={{ width:28, height:28,
                        borderRadius:8, background:row.bg,
                        display:"flex", alignItems:"center",
                        justifyContent:"center" }}>
                        <i className={`ti ${row.icon}`} aria-hidden="true"
                           style={{ fontSize:13, color:row.tc }} />
                      </div>
                      <span style={{ fontSize:13, color:"#334155",
                        fontWeight:600 }}>
                        {row.lbl}
                      </span>
                    </div>
                    <div style={{ display:"flex",
                      alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:15, fontWeight:700,
                        color:"#0f172a" }}>
                        {count}
                      </span>
                      <span style={{ fontSize:11, color:"#94a3b8",
                        background:"#F1F5F9", fontWeight:600,
                        padding:"2px 7px", borderRadius:99 }}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div style={{ height:8, background:"#F1F5F9",
                    borderRadius:99, overflow:"hidden" }}>
                    <div style={{ width:`${pct}%`, height:"100%",
                      background:row.bar, borderRadius:99,
                      transition:"width 0.6s ease" }} />
                  </div>
                </div>
              )
            })}

            {/* Signature/cachet */}
            <div style={{ marginTop:6, paddingTop:16,
              borderTop:"1px solid #F1F5F9" }}>
              <div style={{ display:"flex",
                justifyContent:"space-between",
                alignItems:"center", marginBottom:7 }}>
                <div style={{ display:"flex",
                  alignItems:"center", gap:9 }}>
                  <div style={{ width:28, height:28,
                    borderRadius:8,
                    background: sansSignature > 0 ? "#FEF3C7" : "#E1F5EE",
                    display:"flex", alignItems:"center",
                    justifyContent:"center" }}>
                    <i className="ti ti-stamp" aria-hidden="true"
                       style={{ fontSize:13,
                         color: sansSignature > 0 ? "#92400E" : "#0F6E56" }} />
                  </div>
                  <span style={{ fontSize:13, color:"#334155",
                    fontWeight:600 }}>
                    Signature / Cachet
                  </span>
                </div>
                <div style={{ display:"flex",
                  alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:15, fontWeight:700,
                    color:"#0f172a" }}>
                    {history.length - sansSignature}
                  </span>
                  <span style={{ fontSize:11, color:"#94a3b8",
                    background:"#F1F5F9", fontWeight:600,
                    padding:"2px 7px", borderRadius:99 }}>
                    {tauxSignature}%
                  </span>
                </div>
              </div>
              <div style={{ height:8, background:"#F1F5F9",
                borderRadius:99, overflow:"hidden" }}>
                <div style={{ width:`${tauxSignature}%`, height:"100%",
                  background: sansSignature > 0 ? "#D97706" : "#16A34A",
                  borderRadius:99, transition:"width 0.6s ease" }} />
              </div>
              {sansSignature > 0 && (
                <div style={{ fontSize:11.5, color:"#D97706",
                  marginTop:8, display:"flex",
                  alignItems:"center", gap:5, fontWeight:500 }}>
                  <i className="ti ti-alert-triangle" aria-hidden="true"
                     style={{ fontSize:13 }} />
                  {sansSignature} facture(s) sans signature/cachet
                </div>
              )}
            </div>
          </div>

          {/* Colonne droite */}
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

            {/* Upload rapide */}
            <div onClick={() => onNavigate?.("upload")}
              style={{ flex:1, borderRadius:16,
                background:"linear-gradient(135deg,#EFF6FF,#E0EEFF)",
                border:"1.5px dashed #93C5FD", padding:"24px",
                textAlign:"center", cursor:"pointer",
                transition:"transform 0.15s, box-shadow 0.15s",
                display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center" }}
              onMouseEnter={e => {
                e.currentTarget.style.transform="translateY(-2px)"
                e.currentTarget.style.boxShadow="0 8px 24px rgba(24,95,165,0.12)"
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform="translateY(0)"
                e.currentTarget.style.boxShadow="none"
              }}>
              <div style={{ width:52, height:52, borderRadius:14,
                background:"linear-gradient(135deg,#185FA5,#2C7BD1)",
                display:"flex",
                alignItems:"center", justifyContent:"center",
                marginBottom:14,
                boxShadow:"0 6px 16px rgba(24,95,165,0.3)" }}>
                <i className="ti ti-upload" aria-hidden="true"
                   style={{ fontSize:24, color:"white" }} />
              </div>
              <div style={{ fontSize:15, fontWeight:700,
                color:"#1D4ED8", marginBottom:5 }}>
                Analyser une facture
              </div>
              <div style={{ fontSize:12.5, color:"#3B82F6" }}>
                PDF, JPG, PNG — max 10 MB
              </div>
            </div>

            {/* Carte IA */}
            <div style={{ borderRadius:16,
              background:"linear-gradient(135deg,#0C447C,#185FA5)",
              padding:"20px 22px",
              boxShadow:"0 8px 24px rgba(24,95,165,0.25)",
              position:"relative", overflow:"hidden" }}>
              <div style={{
                position:"absolute", top:-30, right:-30,
                width:120, height:120, borderRadius:"50%",
                background:"rgba(255,255,255,0.06)" }} />

              <div style={{ display:"flex", alignItems:"center",
                gap:10, marginBottom:12, position:"relative", zIndex:1 }}>
                <div style={{ width:36, height:36, borderRadius:10,
                  background:"rgba(255,255,255,0.15)", display:"flex",
                  alignItems:"center", justifyContent:"center" }}>
                  <i className="ti ti-cpu" aria-hidden="true"
                     style={{ fontSize:18, color:"#fff" }} />
                </div>
                <div style={{ fontSize:14, fontWeight:700,
                  color:"#fff" }}>
                  Modèle IA actif
                </div>
                <span style={{ marginLeft:"auto",
                  background:"rgba(255,255,255,0.15)", color:"#fff",
                  fontSize:10.5, fontWeight:700,
                  padding:"3px 9px", borderRadius:99,
                  border:"1px solid rgba(255,255,255,0.25)",
                  display:"flex", alignItems:"center", gap:5 }}>
                  <span style={{ width:6, height:6, borderRadius:"50%",
                    background:"#4ADE80", display:"inline-block" }} />
                  Actif
                </span>
              </div>
              <div style={{ fontSize:12.5, color:"rgba(255,255,255,0.75)",
                marginBottom:14, lineHeight:1.5, position:"relative", zIndex:1 }}>
                Random Forest — 200 factures entraînées
              </div>
              <div style={{ display:"flex", gap:10,
                position:"relative", zIndex:1 }}>
                {[
                  { lbl:"Précision", val:"95%" },
                  { lbl:"Vitesse", val:"~20s" },
                ].map((m,i) => (
                  <div key={i} style={{ flex:1,
                    background:"rgba(255,255,255,0.1)",
                    border:"1px solid rgba(255,255,255,0.18)",
                    borderRadius:10, padding:"10px 12px" }}>
                    <div style={{ fontSize:18, fontWeight:700,
                      color:"#fff" }}>
                      {m.val}
                    </div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>
                      {m.lbl}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}