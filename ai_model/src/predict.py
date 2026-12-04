
from pathlib import Path

import joblib
import numpy as np
import pandas as pd


# Chemins du projet
PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODEL_PATH = (
    PROJECT_ROOT
    / "ai_model"
    / "models"
    / "finguard_model.joblib"
)


# Vérifier le modèle
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Modèle introuvable : {MODEL_PATH}"
    )


# Charger le modèle entraîné
artifact = joblib.load(MODEL_PATH)

pipeline = artifact["pipeline"]
threshold = artifact["threshold"]
model_features = artifact["features"]


def add_features(data):
    """Préparer les variables utilisées par le modèle."""

    required_columns = [
        "step",
        "type",
        "amount",
        "oldbalanceOrg",
        "oldbalanceDest"
    ]

    missing = [
        col for col in required_columns
        if col not in data.columns
    ]

    if missing:
        raise ValueError(
            f"Colonnes manquantes : {missing}"
        )

    out = pd.DataFrame(index=data.index)

    out["hour"] = (data["step"] % 24).astype("int8")
    out["type"] = data["type"].astype(str)
    out["amount"] = data["amount"]
    out["oldbalanceOrg"] = data["oldbalanceOrg"]
    out["oldbalanceDest"] = data["oldbalanceDest"]

    out["amountToOrigBalance"] = (
        data["amount"] / (data["oldbalanceOrg"] + 1)
    )

    out["amountToDestBalance"] = (
        data["amount"] / (data["oldbalanceDest"] + 1)
    )

    return out


def predict_transactions(data):
    """
    Détecter les transactions potentiellement frauduleuses.

    data : DataFrame contenant les données des transactions.
    """

    if not isinstance(data, pd.DataFrame):
        raise TypeError("Les données doivent être un DataFrame.")

    features = add_features(data)

    # Respecter exactement les variables du modèle exporté
    X = features[model_features]

    probabilities = pipeline.predict_proba(X)[:, 1]

    predictions = (probabilities >= threshold).astype(int)

    results = data.copy()

    results["fraud_probability"] = probabilities
    results["prediction"] = predictions

    results["status"] = np.where(
        predictions == 1,
        "FRAUDE SUSPECTEE",
        "NORMALE"
    )

    return results
