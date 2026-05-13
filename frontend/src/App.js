// src/App.jsx
import { useState } from "react"
import Sidebar from "./components/layout/Sidebar"
import Topbar from "./components/layout/Topbar"
import Dashboard from "./pages/Dashboard"
import Upload from "./pages/Upload"
import Factures from "./pages/Factures"
import Anomalies from "./pages/Anomalies"
import Stats from "./pages/Stats"
import "./styles/global.css"

const PAGES = {
  dashboard: <Dashboard />,
  upload: <Upload />,
  factures: <Factures />,
  anomalies: <Anomalies />,
  stats: <Stats />
}

export default function App() {
  const [page, setPage] = useState("dashboard")

  return (
    <div className="app-layout">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <div className="main">
        <Topbar title={page} />
        <div className="content">
          {PAGES[page]}
        </div>
      </div>
    </div>
  )
}