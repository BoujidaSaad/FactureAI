// src/components/layout/Sidebar.jsx
import React, { useState } from "react"
import { NAV_SECTIONS } from "../../constants/navigation"
import logo from "../../assets/factureai-logo.png"

const BADGE = {
  blue:  { bg: "#E6F1FB", color: "#0C447C" },
  red:   { bg: "#FCEBEB", color: "#791F1F" },
  green: { bg: "#E1F5EE", color: "#085041" },
}

export default function Sidebar({ currentPage, onNavigate }) {
  return (
    <div style={{
      width: 250, flexShrink: 0,
      background: "#ffffff",
      borderRight: "1px solid #EEF2F7",
      display: "flex", flexDirection: "column",
      height: "100vh",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>

      {/* ───────── LOGO HEADER ───────── */}
      <div style={{
        padding: "22px 18px 22px",
        borderBottom: "1px solid #EEF2F7",
        background: "#fff",
        display: "flex", alignItems: "center",
        justifyContent: "center",
        minHeight: 110,
      }}>
        <img
          src={logo}
          alt="FactureAI"
          style={{
            width: "auto",
            height: 140,
            maxWidth: "85%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 2px 8px rgba(24,95,165,0.15))",
          }}
        />
      </div>

      {/* ───────── NAVIGATION ───────── */}
      <div style={{
        flex: 1, padding: "16px 12px",
        overflowY: "auto",
      }}>
        {NAV_SECTIONS.map((section, si) => (
          <div key={section.label} style={{ marginBottom: si === NAV_SECTIONS.length-1 ? 0 : 4 }}>
            {si > 0 && (
              <div style={{
                height: "1px",
                background: "#F1F5F9",
                margin: "14px 6px",
              }} />
            )}

            <div style={{
              fontSize: 10, fontWeight: 700,
              color: "#94a3b8",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              padding: "0 12px",
              marginBottom: 8,
            }}>
              {section.label}
            </div>

            {section.items.map(item => (
              <NavItem
                key={item.id}
                item={item}
                active={currentPage === item.id}
                onClick={() => onNavigate(item.id)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* ───────── USER CARD ───────── */}
      <div style={{
        padding: 14,
        borderTop: "1px solid #EEF2F7",
        background: "#fff",
      }}>
        <div style={{
          display: "flex", alignItems: "center",
          gap: 11, padding: "11px 12px",
          borderRadius: 12,
          background: "#F8FAFC",
          border: "1px solid #EEF2F7",
          transition: "background 0.15s",
          cursor: "pointer",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "#F1F5F9"}
        onMouseLeave={e => e.currentTarget.style.background = "#F8FAFC"}>

          <div style={{
            width: 38, height: 38, borderRadius: "50%",
            background: "linear-gradient(135deg,#185FA5,#2C7BD1)",
            display: "flex", alignItems: "center",
            justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: 13.5,
            flexShrink: 0,
            boxShadow: "0 3px 10px rgba(24,95,165,0.25)",
          }}>
            SB
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 13.5, fontWeight: 600,
              color: "#0f172a",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}>
              Saad
            </div>
            <div style={{
              fontSize: 11, color: "#94a3b8",
              display: "flex", alignItems: "center", gap: 4,
              marginTop: 1,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#22C55E", display: "inline-block",
              }} />
              Stagiaire
            </div>
          </div>

          <button
            aria-label="Paramètres"
            style={{
              background: "none", border: "none",
              cursor: "pointer", padding: 6,
              borderRadius: 8, color: "#94a3b8",
              display: "flex", alignItems: "center",
            }}>
            <i className="ti ti-settings"
               style={{ fontSize: 17 }} />
          </button>
        </div>
      </div>

    </div>
  )
}

function NavItem({ item, active, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: "100%",
        display: "flex", alignItems: "center",
        gap: 11, padding: "10px 12px",
        borderRadius: 10, border: "none",
        cursor: "pointer", fontSize: 13.5,
        textAlign: "left", marginBottom: 3,
        position: "relative",
        background: active
          ? "linear-gradient(135deg,#185FA5,#2C7BD1)"
          : hovered ? "#F4F7FB"
          : "transparent",
        color: active ? "#ffffff"
             : hovered ? "#0f172a"
             : "#64748b",
        fontWeight: active ? 600 : 500,
        transition: "all 0.18s ease",
        boxShadow: active
          ? "0 4px 14px rgba(24,95,165,0.28)"
          : "none",
      }}>

      {/* Indicateur barre à gauche pour actif */}
      {active && (
        <div style={{
          position: "absolute",
          left: -12,
          top: "50%",
          transform: "translateY(-50%)",
          width: 3, height: 22,
          borderRadius: "0 3px 3px 0",
          background: "#185FA5",
        }} />
      )}

      <i className={`ti ${item.icon}`}
         style={{
           fontSize: 17, flexShrink: 0,
           color: active ? "#ffffff"
                : hovered ? "#185FA5"
                : "#94a3b8",
         }} />
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.badge && (
        <span style={{
          fontSize: 10, fontWeight: 700,
          padding: "2px 8px", borderRadius: 999,
          background: active
            ? "rgba(255,255,255,0.22)"
            : (BADGE[item.badge.color]?.bg || "#E6F1FB"),
          color: active
            ? "#ffffff"
            : (BADGE[item.badge.color]?.color || "#0C447C"),
        }}>
          {item.badge.text}
        </span>
      )}
    </button>
  )
}