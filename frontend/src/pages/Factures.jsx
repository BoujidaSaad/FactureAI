// src/pages/Factures.jsx
import { useState, useEffect } from "react"
import { getHistory } from "../api/api"
import Badge from "../components/ui/Badge"
import axios from "axios"

const BASE = "http://127.0.0.1:8000"

export default function Factures() {
  const [factures, setFactures] = useState([])
  const [filtre,   setFiltre]   = useState("")

  const charger = () => {
    getHistory().then(r => setFactures(r.data))
  }

  useEffect(() => { charger() }, [])

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette facture ?")) return
    await axios.delete(`${BASE}/factures/${id}`)
    charger() // recharger la liste
  }

  const supprimerTout = async () => {
    if (!window.confirm(
      "Supprimer TOUTES les factures ? Cette action est irréversible !"
    )) return
    await axios.delete(`${BASE}/factures`)
    charger()
  }

  const filtered = factures.filter(f =>
    !filtre || f.statut === filtre
  )

  return (
    <div>
      <div style={{ display: "flex", gap: 8,
        marginBottom: 16, flexWrap: "wrap",
        alignItems: "center" }}>
        {["", "Normale", "Suspecte", "Rejetee"].map(s => (
          <button key={s}
            className={filtre === s
              ? "btn-primary" : "btn-outline"}
            onClick={() => setFiltre(s)}>
            {s || "Tous"}
          </button>
        ))}
        <span style={{ marginLeft: "auto",
          color: "#6c757d", fontSize: 13,
          alignSelf: "center" }}>
          {filtered.length} facture(s)
        </span>
        <button onClick={supprimerTout}
          style={{ background: "transparent",
            border: "1px solid #E24B4A",
            color: "#E24B4A", padding: "6px 12px",
            borderRadius: 8, fontSize: 12,
            cursor: "pointer" }}>
          🗑️ Tout supprimer
        </button>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <p style={{ textAlign: "center",
            padding: "2rem", color: "#6c757d" }}>
            Aucune facture trouvée
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fournisseur</th>
                <th>Numéro</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Confiance</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(f => (
                <tr key={f.id}>
                  <td>{f.fournisseur}</td>
                  <td>{f.numero}</td>
                  <td>{f.montant}</td>
                  <td>{f.date}</td>
                  <td><Badge statut={f.statut} /></td>
                  <td>{f.confiance}%</td>
                  <td>
                    <button
                      onClick={() => supprimer(f.id)}
                      style={{ background: "transparent",
                        border: "1px solid #E24B4A",
                        color: "#E24B4A",
                        padding: "3px 10px",
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: "pointer" }}>
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}