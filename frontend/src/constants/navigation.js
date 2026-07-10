// src/constants/navigation.js

export const PAGE_SUBS = {
  dashboard:  "Vue d'ensemble de vos factures",
  upload:     "Uploader et analyser une facture",
  factures:   "Historique de toutes les factures",
  anomalies:  "Factures suspectes et rejetées",
  analytics:  "Graphiques et indicateurs avancés",
  stats:      "Répartition et tendances",
}

export const NAV_SECTIONS = [
  {
    label: "Principal",
    items: [
      { id: "dashboard", label: "Dashboard",   icon: "ti-home"            },
      { id: "upload",    label: "Analyser",     icon: "ti-upload"          },
      { id: "factures",  label: "Factures",     icon: "ti-files",
        badge: { text: "124", color: "blue" }                              },
    ]
  },
  {
    label: "Analyse",
    items: [
      { id: "anomalies", label: "Anomalies",   icon: "ti-alert-triangle",
        badge: { text: "3", color: "red" }                                 },
      { id: "analytics", label: "Analytics",  icon: "ti-chart-bar"        },
      { id: "stats",     label: "Statistiques", icon: "ti-chart-pie"      },
    ]
  }
]