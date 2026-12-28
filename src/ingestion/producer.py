import argparse
import json
import time

import pandas as pd
from kafka import KafkaProducer


BOOTSTRAP_SERVERS = "localhost:9092"
TOPIC = "transactions"

COLUMNS = [
    "step",
    "type",
    "amount",
    "nameOrig",
    "oldbalanceOrg",
    "newbalanceOrig",
    "nameDest",
    "oldbalanceDest",
    "newbalanceDest",
    "isFraud",
    "isFlaggedFraud",
]


def json_serializer(data):
    return json.dumps(data, allow_nan=False).encode("utf-8")


def create_producer():
    return KafkaProducer(
        bootstrap_servers=BOOTSTRAP_SERVERS,
        key_serializer=lambda key: key.encode("utf-8"),
        value_serializer=json_serializer,
        acks="all",
        retries=5,
    )


def main():
    parser = argparse.ArgumentParser(description="FinGuard PaySim Kafka Producer")

    parser.add_argument(
        "--file",
        default="data/raw/paysim.csv",
        help="Path to PaySim CSV",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=1000,
        help="Maximum transactions to send (0 = unlimited)",
    )
    parser.add_argument(
        "--start-index",
        type=int,
        default=0,
        help="Number of initial transactions to skip",
    )
    parser.add_argument(
        "--delay",
        type=float,
        default=0.01,
        help="Delay in seconds between transactions",
    )
    parser.add_argument(
        "--chunksize",
        type=int,
        default=10000,
        help="CSV chunk size",
    )

    args = parser.parse_args()

    producer = create_producer()
    sent = 0
    skipped = 0
    start_time = time.time()

    print(f"FinGuard Producer started | Topic: {TOPIC}")

    try:
        dtypes = {
            "step": "int16",
            "type": "str",
            "amount": "float32",
            "nameOrig": "str",
            "oldbalanceOrg": "float32",
            "newbalanceOrig": "float32",
            "nameDest": "str",
            "oldbalanceDest": "float32",
            "newbalanceDest": "float32",
            "isFraud": "int8",
            "isFlaggedFraud": "int8",
        }

        for chunk in pd.read_csv(
            args.file,
            chunksize=args.chunksize,
            usecols=COLUMNS,
            dtype=dtypes,
        ):
            for transaction in chunk.to_dict(orient="records"):

                if skipped < args.start_index:
                    skipped += 1
                    continue

                transaction = {
                    key: (
                        None
                        if pd.isna(value)
                        else value.item()
                        if hasattr(value, "item")
                        else value
                    )
                    for key, value in transaction.items()
                }

                key = str(transaction["nameOrig"])

                producer.send(
                    TOPIC,
                    key=key,
                    value=transaction,
                )

                sent += 1

                if sent % 500 == 0:
                    producer.flush()
                    elapsed = time.time() - start_time
                    rate = sent / elapsed if elapsed > 0 else 0
                    print(
                        f"Sent: {sent} | "
                        f"Rate: {rate:.2f} transactions/sec"
                    )

                if args.delay > 0:
                    time.sleep(args.delay)

                if args.limit > 0 and sent >= args.limit:
                    break

            if args.limit > 0 and sent >= args.limit:
                break

        producer.flush()

    finally:
        producer.close()

    elapsed = time.time() - start_time
    rate = sent / elapsed if elapsed > 0 else 0

    print("\n--- FinGuard Producer Report ---")
    print(f"Transactions sent: {sent}")
    print(f"Duration: {elapsed:.2f} seconds")
    print(f"Throughput: {rate:.2f} transactions/sec")


if __name__ == "__main__":
    main()
