import os
import json
from pathlib import Path
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import execute_values
import joblib
import pandas as pd
import numpy as np
from kafka import KafkaProducer
from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col,
    from_json,
    current_timestamp,
    when,
)
from pyspark.sql.types import (
    StructType,
    StructField,
    StringType,
    IntegerType,
    DoubleType,
)
PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env")

# --------------------------------------------------
# 1. PaySim transaction schema
# --------------------------------------------------

transaction_schema = StructType([
    StructField("step", IntegerType(), True),
    StructField("type", StringType(), True),
    StructField("amount", DoubleType(), True),
    StructField("nameOrig", StringType(), True),
    StructField("oldbalanceOrg", DoubleType(), True),
    StructField("newbalanceOrig", DoubleType(), True),
    StructField("nameDest", StringType(), True),
    StructField("oldbalanceDest", DoubleType(), True),
    StructField("newbalanceDest", DoubleType(), True),
    StructField("isFraud", IntegerType(), True),
    StructField("isFlaggedFraud", IntegerType(), True),
])


# --------------------------------------------------
# 2. PostgreSQL configuration
# --------------------------------------------------

DB_CONFIG = {
    "host": os.getenv("POSTGRES_HOST", "localhost"),
    "port": int(os.getenv("POSTGRES_PORT", "5432")),
    "dbname": os.getenv("POSTGRES_DB", "finguard"),
    "user": os.getenv("POSTGRES_USER"),
    "password": os.getenv("POSTGRES_PASSWORD"),
    "connect_timeout": 5,
}
# Kafka producer dedicated to fraud alerts
alert_producer = KafkaProducer(
    bootstrap_servers=["localhost:9092"]
)
TABLE_NAME = "transactions"
# --------------------------------------------------
# AI model configuration
# --------------------------------------------------

MODEL_PATH = "ai_model/finguard_model.joblib"

model_artifact = joblib.load(MODEL_PATH)

fraud_pipeline = model_artifact["pipeline"]
FRAUD_THRESHOLD = model_artifact["threshold"]
MODEL_FEATURES = model_artifact["features"]

print("Fraud detection model loaded successfully.")
print(f"Fraud threshold: {FRAUD_THRESHOLD}")


INSERT_QUERY = f"""
    INSERT INTO {TABLE_NAME} (
        kafka_topic,
        kafka_partition,
        kafka_offset,
        step,
        type,
        amount,
        nameOrig,
        oldbalanceOrg,
        newbalanceOrig,
        nameDest,
        oldbalanceDest,
        newbalanceDest,
        isFraud,
        isFlaggedFraud,
        transaction_timestamp,
        transaction_category,
        fraud_score,
        is_predicted_fraud,
        model_threshold
    )
    VALUES %s
    ON CONFLICT (
        kafka_topic,
        kafka_partition,
        kafka_offset
    ) DO NOTHING
"""



# --------------------------------------------------
# 3. Spark session
# --------------------------------------------------

spark = (
    SparkSession.builder
    .master("local[2]")
    .appName("FinGuard-Streaming-Processor")
    .config("spark.driver.host", "127.0.0.1")
    .config("spark.driver.bindAddress", "127.0.0.1")
    .config("spark.ui.enabled", "false")
    .config("spark.sql.shuffle.partitions", "2")
    .config(
        "spark.jars.packages",
        "org.apache.spark:spark-sql-kafka-0-10_2.13:4.0.1"
    )
    .getOrCreate()
)
spark.sparkContext.setLogLevel("WARN")


# --------------------------------------------------
# 4. Read transactions from Kafka
# --------------------------------------------------

kafka_stream = (
    spark.readStream
    .format("kafka")
    .option("kafka.bootstrap.servers", "localhost:9092")
    .option("subscribe", "transactions")
    .option("startingOffsets", "latest")
    .load()
)


# --------------------------------------------------
# 5. Parse JSON and preserve Kafka metadata
# --------------------------------------------------

transactions = (
    kafka_stream
    .select(
        col("topic").alias("kafka_topic"),
        col("partition").alias("kafka_partition"),
        col("offset").alias("kafka_offset"),
        from_json(
            col("value").cast("string"),
            transaction_schema
        ).alias("data")
    )
    .select(
        "kafka_topic",
        "kafka_partition",
        "kafka_offset",
        "data.*"
    )
)


# --------------------------------------------------
# 6. Validate and enrich transactions
# --------------------------------------------------

processed_transactions = (
    transactions
    .filter(
        col("step").isNotNull()
        & col("type").isNotNull()
        & col("amount").isNotNull()
        & col("nameOrig").isNotNull()
        & col("nameDest").isNotNull()
        & (col("amount") >= 0)
    )
    .withColumn(
        "transaction_timestamp",
        current_timestamp()
    )
    .withColumn(
        "transaction_category",
        when(col("type") == "TRANSFER", "TRANSFER")
        .when(col("type") == "CASH_OUT", "CASH_OUT")
        .when(col("type") == "PAYMENT", "PAYMENT")
        .when(col("type") == "CASH_IN", "CASH_IN")
        .when(col("type") == "DEBIT", "DEBIT")
        .otherwise("OTHER")
    )
)


# --------------------------------------------------
# 7. Write each micro-batch to PostgreSQL
# --------------------------------------------------

# --------------------------------------------------
# 7. AI fraud prediction
# --------------------------------------------------

def predict_fraud(batch_df):
    rows = batch_df.collect()

    if not rows:
        return []

    # Convert Spark rows to a Pandas DataFrame
    data = pd.DataFrame([row.asDict() for row in rows])

    # Prepare model features with the expected dtypes
    model_data = pd.DataFrame({
        "hour": (data["step"] % 24).astype("int8"),
        "type": data["type"].astype("object"),
        "amount": data["amount"].astype("float32"),
        "oldbalanceOrg": data["oldbalanceOrg"].astype("float32"),
        "oldbalanceDest": data["oldbalanceDest"].astype("float32"),
        "amountToOrigBalance": (
            data["amount"].astype("float32")
            / (data["oldbalanceOrg"].astype("float32") + np.float32(1.0))
        ).astype("float32"),
        "amountToDestBalance": (
            data["amount"].astype("float32")
            / (data["oldbalanceDest"].astype("float32") + np.float32(1.0))
        ).astype("float32"),
    })

    # Preserve the exact feature order expected by the model
    model_data = model_data[MODEL_FEATURES]

    # Predict fraud probabilities
    fraud_scores = fraud_pipeline.predict_proba(model_data)[:, 1]

    # Apply the model's saved threshold
    predictions = fraud_scores >= FRAUD_THRESHOLD

    # Add prediction results to the original data
    data["fraud_score"] = fraud_scores
    data["is_predicted_fraud"] = predictions
    data["model_threshold"] = FRAUD_THRESHOLD

    return data.to_dict(orient="records")



def write_to_postgres(batch_df, batch_id):
    rows = predict_fraud(batch_df)

    if not rows:
        print(f"Batch {batch_id}: no transactions to insert.")
        return

    connection = None
    cursor = None

    try:
        connection = psycopg2.connect(**DB_CONFIG)
        cursor = connection.cursor()

        batch = []

        for row in rows:
            batch.append((
                row["kafka_topic"],
                row["kafka_partition"],
                row["kafka_offset"],
                row["step"],
                row["type"],
                row["amount"],
                row["nameOrig"],
                row["oldbalanceOrg"],
                row["newbalanceOrig"],
                row["nameDest"],
                row["oldbalanceDest"],
                row["newbalanceDest"],
                row["isFraud"],
                row["isFlaggedFraud"],
                row["transaction_timestamp"],
                row["transaction_category"],
                row["fraud_score"],
                bool(row["is_predicted_fraud"]),
                row["model_threshold"],
            ))

            if len(batch) >= 500:
                execute_values(cursor, INSERT_QUERY, batch)
                batch.clear()

        if batch:
            execute_values(cursor, INSERT_QUERY, batch)

        connection.commit()

        print(
            f"Batch {batch_id}: "
            f"{len(rows)} transactions processed for PostgreSQL."
        )

        # Publish fraud alerts directly using kafka-python
        fraud_rows = [
            row for row in rows
            if bool(row["is_predicted_fraud"])
        ]

        if fraud_rows:
            for row in fraud_rows:
                alert = {
                    "alert_id": (
                        f'{row["kafka_topic"]}-'
                        f'{row["kafka_partition"]}-'
                        f'{row["kafka_offset"]}'
                    ),
                    "step": int(row["step"]),
                    "transaction_type": row["type"],
                    "amount": float(row["amount"]),
                    "origin_account": row["nameOrig"],
                    "destination_account": row["nameDest"],
                    "fraud_score": float(row["fraud_score"]),
                    "model_threshold": float(row["model_threshold"]),
                    "status": "SUSPICIOUS",
                }

                alert_producer.send(
                    "fraud-alerts",
                    key=alert["alert_id"].encode("utf-8"),
                    value=json.dumps(alert).encode("utf-8")
                )

            alert_producer.flush()

            print(
                f"Batch {batch_id}: "
                f"{len(fraud_rows)} fraud alerts published to Kafka."
            )

        else:
            print(f"Batch {batch_id}: no fraud alerts generated.")

    except Exception as error:
        if connection:
            connection.rollback()

        print(f"PostgreSQL/Kafka processing error: {error}")
        raise

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# --------------------------------------------------
# 8. Start Spark Structured Streaming
# --------------------------------------------------

query = (
    processed_transactions
    .writeStream
    .outputMode("append")
    .foreachBatch(write_to_postgres)
    .option(
    "checkpointLocation",
    "C:/FinGuard/checkpoints/transactions_recovery_20261216"
    )
    .trigger(processingTime="5 seconds")
    .start()
)

print("FinGuard streaming processor started successfully.")
print("Listening for transactions on Kafka topic: transactions")

try:
    query.awaitTermination()

except KeyboardInterrupt:
    print("Stopping FinGuard streaming processor...")
    query.stop()

finally:
    query.stop()
    alert_producer.close()
    spark.stop()
    print("Spark session stopped.")
