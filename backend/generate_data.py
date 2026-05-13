# backend/generate_data.py
import pandas as pd
import numpy as np
import random
import os

random.seed(42)
np.random.seed(42)

fournisseurs = [
    ("SARL Atlas Commerce",  12000, 2000),
    ("Maroc Print SARL",      4000,  800),
    ("Tech Solutions MA",    20000, 4000),
    ("DataServ Maroc",       15000, 3000),
    ("Logistics MA",          8000, 1500),
    ("Office Plus Maroc",     3000,  500),
    ("Clean Services",        5000, 1000),
    ("Fournitures Pro",       6000, 1200),
]

rows = []

# 150 factures normales
for i in range(150):
    nom, moy, ec = random.choice(fournisseurs)
    rows.append({
        "fournisseur":  nom,
        "montant":      round(max(500, np.random.normal(moy, ec)), 2),
        "nb_mots":      random.randint(120, 250),
        "nb_lignes":    random.randint(15, 45),
        "confiance_ocr": random.randint(88, 99),
        "has_ice":      random.choice([1, 1, 1, 0]),
        "has_tva":      1,
        "has_date":     1,
        "has_numero":   1,
        "statut":       "Normale"
    })

# 30 factures suspectes
anomalies = [
    ("Fournisseur Inconnu", 95000, 80,  12, 60, 0, 0, 1, 0),
    ("XYZ Import",         120000, 20,   8, 55, 0, 0, 1, 0),
    ("ABC Trading",         88000, 25,  10, 58, 0, 1, 0, 0),
    ("SARL Atlas Commerce", 98000, 200, 40, 92, 1, 1, 1, 1),
    ("Maroc Print SARL",    87000, 180, 35, 89, 1, 1, 1, 1),
]

for i in range(30):
    a = random.choice(anomalies)
    rows.append({
        "fournisseur":   a[0],
        "montant":       a[1] + random.randint(-5000, 5000),
        "nb_mots":       a[2] + random.randint(-10, 10),
        "nb_lignes":     a[3],
        "confiance_ocr": a[4],
        "has_ice":       a[5],
        "has_tva":       a[6],
        "has_date":      a[7],
        "has_numero":    a[8],
        "statut":        "Suspecte"
    })

df = pd.DataFrame(rows)
df = df.sample(frac=1, random_state=42).reset_index(drop=True)

os.makedirs("data", exist_ok=True)
df.to_csv("data/factures_training.csv", index=False)

print(f"CSV créé : {len(df)} factures")
print(df["statut"].value_counts().to_string())
print("\nAperçu :")
print(df.head(5).to_string())