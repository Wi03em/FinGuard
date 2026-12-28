import os
import socket
from pathlib import Path

import pandas as pd
import psycopg2
from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env")


def _get_connection():
    """Create a PostgreSQL connection using environment variables."""

    return psycopg2.connect(
        host=os.getenv("POSTGRES_HOST", "localhost"),
        port=os.getenv("POSTGRES_PORT", "5432"),
        dbname=os.getenv("POSTGRES_DB", "finguard"),
        user=os.getenv("POSTGRES_USER"),
        password=os.getenv("POSTGRES_PASSWORD"),
        connect_timeout=5,
    )


def _read_sql(query):
    """Execute a SQL query and return its result as a DataFrame."""
    connection = _get_connection()
    try:
        return pd.read_sql_query(query, connection)
    finally:
        connection.close()


def get_dashboard_metrics():
    """Return real KPIs calculated from PostgreSQL."""
    query = """
        SELECT
            COUNT(*) AS total,
            COUNT(fraud_score) AS analyzed,
            COUNT(*) FILTER (
                WHERE is_predicted_fraud IS TRUE
            ) AS predicted_frauds,
            COUNT(*) FILTER (
                WHERE fraud_score IS NULL
            ) AS unscored
        FROM transactions;
    """

    df = _read_sql(query)
    row = df.iloc[0]

    total = int(row["total"])
    analyzed = int(row["analyzed"])
    predicted_frauds = int(row["predicted_frauds"])
    unscored = int(row["unscored"])

    positive_rate = (
        predicted_frauds / analyzed * 100 if analyzed else 0
    )

    return [
        {
            "title": "Transactions reçues",
            "value": f"{total:,}".replace(",", " "),
        },
        {
            "title": "Transactions analysées",
            "value": f"{analyzed:,}".replace(",", " "),
        },
        {
            "title": "Fraudes détectées par l'IA",
            "value": f"{predicted_frauds:,}".replace(",", " "),
        },
        {
            "title": "Taux de prédictions positives",
            "value": f"{positive_rate:.2f}%",
        },
        {
            "title": "Transactions sans score IA",
            "value": f"{unscored:,}".replace(",", " "),
        },
    ]


def get_transactions_chart_data():
    """Return hourly transaction and predicted-fraud counts."""
    query = """
        SELECT
            date_trunc('hour', transaction_timestamp) AS hour,
            COUNT(*) AS transactions,
            COUNT(*) FILTER (
                WHERE is_predicted_fraud IS TRUE
            ) AS frauds
        FROM transactions
        WHERE transaction_timestamp IS NOT NULL
        GROUP BY 1
        ORDER BY 1 DESC
        LIMIT 24;
    """

    df = _read_sql(query)

    if df.empty:
        return pd.DataFrame(
            columns=["time", "transactions", "frauds"]
        )

    df = df.sort_values("hour")
    df["time"] = pd.to_datetime(df["hour"]).dt.strftime(
        "%d/%m %H:%M"
    )

    return df[["time", "transactions", "frauds"]].reset_index(
        drop=True
    )


def get_risk_distribution_data():
    """Return actual model risk scores as percentages."""
    query = """
        SELECT fraud_score * 100 AS risk_score
        FROM transactions
        WHERE fraud_score IS NOT NULL
        ORDER BY transaction_timestamp DESC
        LIMIT 10000;
    """

    return _read_sql(query)



def get_recent_alerts():
    """Return the latest AI-predicted fraud transactions from PostgreSQL."""
    query = """
        SELECT
            CONCAT(
                kafka_topic, '-',
                kafka_partition, '-',
                kafka_offset
            ) AS id,
            TO_CHAR(
                transaction_timestamp,
                'HH24:MI:SS'
            ) AS time,
            amount,
            COALESCE(
                transaction_category,
                'Non spécifié'
            ) AS type,
            ROUND(
                (fraud_score * 100)::numeric,
                2
            ) AS score,
            nameorig AS origin,
            'À examiner' AS status,
            namedest AS destination,
            transaction_timestamp AS transaction_date
        FROM transactions
        WHERE is_predicted_fraud IS TRUE
        ORDER BY transaction_timestamp DESC
        LIMIT 50;
    """

    return _read_sql(query)


def get_component_status():
    """Report component availability without inventing live status."""
    status = {}

    # PostgreSQL: verify an actual database query.
    try:
        connection = _get_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT 1;")
        cursor.fetchone()
        cursor.close()
        connection.close()
        status["PostgreSQL"] = "Connecté"
    except Exception:
        status["PostgreSQL"] = "Déconnecté"

    # Kafka: verify whether its host port accepts a TCP connection.
    try:
        with socket.create_connection(("localhost", 9092), timeout=2):
            status["Kafka"] = "Accessible"
    except OSError:
        status["Kafka"] = "Indisponible"

    # Spark is a processing engine, not necessarily a permanent service.
    status["Spark Streaming"] = "À vérifier"

    # Check whether the model file exists.
    project_root = Path(__file__).resolve().parents[2]
    model_path = project_root / "ai_model" / "finguard_model.joblib"
    status["Modèle IA"] = (
        "Disponible" if model_path.is_file() else "Introuvable"
    )

    # Blockchain integration has not yet been implemented.
    status["Blockchain"] = "Non intégré"

    return status
