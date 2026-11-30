
import pandas as pd
from pathlib import Path

# Chemin du dataset
DATA_PATH = Path("data/raw/paysim.csv")

# Vérifier l'existence du fichier
if not DATA_PATH.exists():
    raise FileNotFoundError(f"Dataset introuvable : {DATA_PATH.resolve()}")

print("=" * 60)
print("FINGUARD - PAYSim DATA AUDIT")
print("=" * 60)

# Charger un échantillon de 10 000 lignes
df = pd.read_csv(DATA_PATH, nrows=10000)

# 1. Dimensions
print("\n1. DIMENSIONS DE L'ECHANTILLON")
print(df.shape)

# 2. Colonnes
print("\n2. NOMS DES COLONNES")
print(df.columns.tolist())

# 3. Types de données
print("\n3. TYPES DE DONNEES")
print(df.dtypes)

# 4. Valeurs manquantes
print("\n4. VALEURS MANQUANTES")
print(df.isnull().sum())

# 5. Doublons dans l'échantillon
print("\n5. DOUBLONS")
print(df.duplicated().sum())

# 6. Répartition de la variable cible
if "isFraud" in df.columns:
    print("\n6. REPARTITION DES TRANSACTIONS")
    print(df["isFraud"].value_counts())
    print("\nPourcentages :")
    print(df["isFraud"].value_counts(normalize=True) * 100)

# 7. Aperçu
print("\n7. APERCU DES DONNEES")
print(df.head())

print("\nAudit initial terminé.")
