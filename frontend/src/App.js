// src/App.jsx
import { useState } from "react"
import Sidebar   from "./components/layout/Sidebar"
import Topbar    from "./components/layout/Topbar"
import Dashboard from "./pages/Dashboard"
import Upload    from "./pages/Upload"
import Factures  from "./pages/Factures"
import Anomalies from "./pages/Anomalies"
import Analytics from "./pages/Analytics"
import Stats     from "./pages/Stats"

export default function App() {
  const [page, setPage] = useState("dashboard")

  const renderPage = () => {
    switch(page) {
      case "dashboard": return <Dashboard onNavigate={setPage} />
      case "upload":    return <Upload    onNavigate={setPage} />
      case "factures":  return <Factures  onNavigate={setPage} />
      case "anomalies": return <Anomalies onNavigate={setPage} />
      case "analytics": return <Analytics onNavigate={setPage} />
      case "stats":     return <Stats     onNavigate={setPage} />
      default:          return <Dashboard onNavigate={setPage} />
    }
  }

  return (
    <div style={{ display:"flex", height:"100vh",
      overflow:"hidden" }}>
      <Sidebar currentPage={page} onNavigate={setPage} />
      <div style={{ flex:1, display:"flex",
        flexDirection:"column",
        minWidth:0, overflow:"hidden" }}>
        <Topbar title={page} onNavigate={setPage} />
        <div style={{ flex:1, overflow:"auto",
          background:"#f8fafc",
          padding:"1.5rem" }}>
          {renderPage()}
        </div>
      </div>
    </div>
  )
}