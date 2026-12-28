from kafka import KafkaConsumer
import json


consumer = KafkaConsumer(
    "transactions",
    bootstrap_servers="localhost:9092",
    auto_offset_reset="earliest",
    enable_auto_commit=True,
    group_id="finguard-test-consumer",
    value_deserializer=lambda value: json.loads(value.decode("utf-8")),
)

print("FinGuard Consumer listening on transactions...")

try:
    for message in consumer:
        print(f"\nPartition: {message.partition}")
        print(f"Offset: {message.offset}")
        print(json.dumps(message.value, indent=2))
except KeyboardInterrupt:
    print("\nConsumer stopped.")
finally:
    consumer.close()
