# 🧾 FactureAI

Application web d'analyse intelligente de factures basée sur l'OCR, le NLP et le Machine Learning.

![Python](https://img.shields.io/badge/Python-3.11-blue)
![React](https://img.shields.io/badge/React-18-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Description

FactureAI est une solution complète qui automatise l'analyse des factures d'entreprise. Elle extrait, valide et classe les factures en 3 catégories : **Normale**, **Suspecte** ou **Rejetée**.

## 🚀 Fonctionnalités

- 📄 **OCR Hybride** : Extraction du texte de PDF et images (PyMuPDF + EasyOCR)
- 🔍 **NLP** : Extraction de 6 champs clés (fournisseur, numéro, date, montant, TVA, ICE)
- 🤖 **Machine Learning** : Classification par Random Forest (95% de précision)
- 📊 **Dashboard** : Visualisation en temps réel des factures traitées
- 📈 **Analytics** : Graphiques et indicateurs financiers avancés
- 🔒 **Local** : 100% des données restent sur le serveur

## 🛠️ Stack Technique

| Composant | Technologie |
|-----------|-------------|
| Backend | FastAPI + Python 3.11 |
| Frontend | React.js + Vite |
| Base de données | SQLite |
| OCR | PyMuPDF, EasyOCR |
| NLP | Regex sur mesure |
| ML | scikit-learn (Random Forest) |

## 📦 Installation

### Prérequis
- Python 3.11+
- Node.js 18+
- npm ou yarn

### Backend

\`\`\`bash
cd backend
pip install -r requirements.txt
python main.py
\`\`\`

Le backend démarre sur `http://localhost:8000`

### Frontend

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

Le frontend démarre sur `http://localhost:5173`

## 📊 Résultats

- ✅ **95%** de précision globale
- ⚡ **< 2 secondes** par facture
- 📚 **200** factures d'entraînement
- 🎯 **98%** de précision OCR

## 👤 Auteur

**BOUJIDA Saad**
- Bachelor ADID — EST Oujda
- Stage : COMARKE Berkane
- Année : 2025-2026

## 📄 Licence

Ce projet a été développé dans le cadre d'un stage de fin d'études.

---

⭐ Si ce projet vous plaît, n'hésitez pas à laisser une étoile !